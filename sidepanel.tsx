import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent
} from "react"
import {
  AlertCircle,
  Bot,
  Brain,
  Check,
  Command,
  Copy,
  FileText,
  Globe,
  KeyRound,
  Loader2,
  Paperclip,
  RotateCw,
  Send,
  Settings,
  TextCursor,
  User,
  Wrench,
  X
} from "lucide-react"
import JSZip from "jszip"
import { marked } from "marked"
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions"

import { Button } from "@/components/ui/button"
import {
  AgentStepLimitError,
  runAgentLoop,
  type AgentEvent
} from "@/lib/agent/loop"
import { createMcpActions } from "@/lib/agent/mcp-actions"
import { createLlmClient } from "@/lib/llm/client"
import {
  PROVIDERS,
  validateProviderConfig,
  type ProviderConfig
} from "@/lib/llm/providers"
import { McpManager } from "@/lib/mcp/manager"
import {
  buildUserPrompt,
  type PromptUserMessage
} from "@/lib/prompt"
import {
  createDefaultLlmSettings,
  loadAppSettings,
  subscribeSettings,
  type AppSettings
} from "@/lib/settings"
import { createDefaultMcpSettings } from "@/lib/mcp/servers"

import "globals.css"

marked.setOptions({
  gfm: true,
  breaks: true
})

const MAX_UPLOAD_DOC_BYTES = 2 * 1024 * 1024
const MAX_UPLOAD_DOC_CHARS = 120_000
const MAX_SELECTED_TEXT_CHARS = 8_000
const SUPPORTED_UPLOAD_DOC_EXTENSIONS = [".txt", ".md", ".doc", ".docx"] as const
const SUPPORTED_UPLOAD_DOC_ACCEPT = SUPPORTED_UPLOAD_DOC_EXTENSIONS.join(",")

interface PageContext {
  content: string
  title: string
  favicon: string
  url: string
}

interface SelectedTextContext {
  content: string
  title?: string
  url?: string
  truncated?: boolean
}

interface UploadedDocument {
  name: string
  content: string
  truncated?: boolean
}

interface PromptContext {
  page?: { content: string; title: string; url: string }
  uploadedDoc?: { name: string; content: string; truncated?: boolean }
  selectedText?: {
    content: string
    title?: string
    url?: string
    truncated?: boolean
  }
}

interface StepInfo {
  key: string
  name: string
  serverName?: string
  toolName?: string
  status: "running" | "done" | "error"
  error?: string
}

type Notice =
  | { kind: "settings"; message: string }
  | { kind: "error"; message: string }

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  reasoningStatus?: "thinking" | "done"
  steps?: StepInfo[]
  notice?: Notice
  pageContext?: { title: string; favicon: string; url: string }
  uploadedDoc?: { name: string }
  selectedText?: { content: string }
  promptContext?: PromptContext
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function getFileExtension(fileName: string) {
  const match = fileName.toLowerCase().match(/\.[^.]+$/)
  return match ? match[0] : ""
}

function normalizeSelectedText(content: string) {
  const normalized = content.replace(/\s+/g, " ").trim()
  if (!normalized) return { content: "", truncated: false }
  if (normalized.length > MAX_SELECTED_TEXT_CHARS) {
    return {
      content: `${normalized.slice(0, MAX_SELECTED_TEXT_CHARS)}...[truncated]`,
      truncated: true
    }
  }
  return { content: normalized, truncated: false }
}

function getProviderConfig(settings: AppSettings): ProviderConfig {
  return (
    settings.llm.providers[settings.llm.provider] || {
      apiKey: "",
      model: ""
    }
  )
}

function getProviderConfigErrors(settings: AppSettings) {
  return validateProviderConfig(
    settings.llm.provider,
    getProviderConfig(settings)
  )
}

function toPromptUserMessage(message: Message): PromptUserMessage {
  const context = message.promptContext
  return {
    content: message.content,
    ...(context?.page ? { pageContext: context.page } : {}),
    ...(context?.uploadedDoc ? { uploadedDoc: context.uploadedDoc } : {}),
    ...(context?.selectedText ? { selectedText: context.selectedText } : {})
  }
}

function buildApiHistory(messages: Message[]): ChatCompletionMessageParam[] {
  const result: ChatCompletionMessageParam[] = []
  for (const message of messages) {
    if (message.notice) continue
    if (message.role === "assistant") {
      if (message.content.trim()) {
        result.push({ role: "assistant", content: message.content })
      }
      continue
    }
    result.push({
      role: "user",
      content: buildUserPrompt(toPromptUserMessage(message))
    })
  }
  return result
}

function RenderedMarkdown({ content }: { content: string }) {
  const html = useMemo(() => {
    try {
      return marked.parse(content) as string
    } catch {
      return ""
    }
  }, [content])

  if (!html) {
    return <div className="whitespace-pre-wrap">{content}</div>
  }

  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }, [text])

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
      title="Copy">
      {copied ? (
        <Check className="h-3 w-3 text-emerald-500" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </button>
  )
}

function stepLabel(step: StepInfo) {
  if (step.name === "invalid-action") return "Invalid action request"
  const target = step.toolName || step.name
  return step.serverName ? `${step.serverName} · ${target}` : target
}

function StepChips({ steps }: { steps: StepInfo[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {steps.map((step) => {
        const label = stepLabel(step)
        const statusIcon =
          step.status === "running" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : step.status === "error" ? (
            <AlertCircle className="h-3 w-3 text-red-500" />
          ) : (
            <Check className="h-3 w-3 text-emerald-500" />
          )
        const statusText =
          step.status === "running"
            ? `Running ${label}…`
            : step.status === "error"
              ? `Failed ${label}`
              : `Completed ${label}`
        return (
          <span
            key={step.key}
            title={step.error ? step.error.slice(0, 500) : undefined}
            className={`inline-flex max-w-full items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs ${
              step.status === "error"
                ? "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400"
                : "bg-muted text-muted-foreground"
            }`}>
            {statusIcon}
            <Wrench className="h-3 w-3 shrink-0" />
            <span className="truncate">{statusText}</span>
          </span>
        )
      })}
    </div>
  )
}

function NoticeCard({ notice }: { notice: Notice }) {
  if (notice.kind === "settings") {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm dark:border-amber-800 dark:bg-amber-950">
        <div className="flex items-center gap-2 font-medium text-amber-800 dark:text-amber-200">
          <KeyRound className="h-4 w-4" />
          LLM Settings Required
        </div>
        <p className="text-amber-700 dark:text-amber-300">{notice.message}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => chrome.runtime.openOptionsPage()}
          className="w-fit border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-200 dark:hover:bg-amber-900">
          <Settings className="h-3.5 w-3.5" />
          Open Settings
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 break-words">
        <div className="font-medium">Request failed</div>
        <div className="mt-0.5 whitespace-pre-wrap">{notice.message}</div>
      </div>
    </div>
  )
}

function MessageBubble({
  message,
  isStreaming,
  loadingStatus
}: {
  message: Message
  isStreaming?: boolean
  loadingStatus?: string | null
}) {
  const isUser = message.role === "user"
  const hasContent = message.content.length > 0
  const hasSteps = Boolean(message.steps && message.steps.length > 0)

  return (
    <div className={`group mb-3 flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex min-w-0 max-w-[calc(100%-2.5rem)] gap-2 ${
          isUser ? "flex-row-reverse" : "flex-row"
        }`}>
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}>
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          {message.reasoningStatus && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              {message.reasoningStatus === "thinking" ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Check className="h-3 w-3 text-emerald-500" />
              )}
              <Brain className="h-3 w-3" />
              {message.reasoningStatus === "thinking"
                ? "Thinking…"
                : "Thought complete"}
            </span>
          )}

          {!isUser && hasSteps && <StepChips steps={message.steps!} />}

          {isUser && message.pageContext && (
            <div className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
              {message.pageContext.favicon ? (
                <img
                  src={message.pageContext.favicon}
                  alt=""
                  className="h-3.5 w-3.5 rounded-sm"
                />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              <span
                className="max-w-[180px] truncate"
                title={message.pageContext.title}>
                {message.pageContext.title}
              </span>
            </div>
          )}
          {isUser && message.uploadedDoc && (
            <div className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
              <FileText className="h-3.5 w-3.5" />
              <span
                className="max-w-[180px] truncate"
                title={message.uploadedDoc.name}>
                {message.uploadedDoc.name}
              </span>
            </div>
          )}
          {isUser && message.selectedText && (
            <div className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
              <TextCursor className="h-3.5 w-3.5" />
              <span
                className="max-w-[180px] truncate"
                title={message.selectedText.content}>
                {message.selectedText.content}
              </span>
            </div>
          )}

          {(hasContent || (!isUser && isStreaming && !message.notice)) && (
            <div
              className={`overflow-hidden rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                isUser
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}>
              {isUser ? (
                <div className="whitespace-pre-wrap break-words">
                  {message.content}
                </div>
              ) : hasContent ? (
                <div className="markdown-body min-w-0 break-words overflow-hidden">
                  <RenderedMarkdown content={message.content} />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin opacity-60" />
                  <span>{loadingStatus || "Working…"}</span>
                </div>
              )}
            </div>
          )}

          {!isUser && message.notice && <NoticeCard notice={message.notice} />}

          {!isUser && hasContent && !isStreaming && (
            <CopyButton text={message.content} />
          )}
        </div>
      </div>
    </div>
  )
}

function SidePanelChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [selectedTextContext, setSelectedTextContext] =
    useState<SelectedTextContext | null>(null)
  const [uploadedDoc, setUploadedDoc] = useState<UploadedDocument | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null)
  const [mcpWarning, setMcpWarning] = useState<string | null>(null)
  const [pageContext, setPageContext] = useState<PageContext | null>(null)
  const [isReadingPage, setIsReadingPage] = useState(false)
  const [isReadingDoc, setIsReadingDoc] = useState(false)
  const [appSettings, setAppSettings] = useState<AppSettings>({
    llm: createDefaultLlmSettings(),
    mcp: createDefaultMcpSettings()
  })
  const [settingsLoaded, setSettingsLoaded] = useState(false)
  const [settingsLoadError, setSettingsLoadError] = useState<string | null>(null)

  const mcpManagerRef = useRef<McpManager | null>(null)
  if (!mcpManagerRef.current) mcpManagerRef.current = new McpManager()

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const activeRequestIdRef = useRef(0)

  useEffect(() => {
    let cancelled = false

    loadAppSettings()
      .then((settings) => {
        if (cancelled) return
        setAppSettings(settings)
        setSettingsLoaded(true)
        mcpManagerRef.current?.setServers(settings.mcp.servers)
      })
      .catch((error) => {
        if (cancelled) return
        setSettingsLoadError(
          error instanceof Error ? error.message : "Failed to load settings."
        )
        setSettingsLoaded(true)
      })

    const unsubscribe = subscribeSettings((settings) => {
      setAppSettings(settings)
      setSettingsLoaded(true)
      setSettingsLoadError(null)
      mcpManagerRef.current?.setServers(settings.mcp.servers)
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    return () => {
      activeRequestIdRef.current += 1
      abortControllerRef.current?.abort()
      void mcpManagerRef.current?.closeAll()
    }
  }, [])

  useEffect(() => {
    const listener = (
      message: unknown,
      _sender: chrome.runtime.MessageSender,
      _sendResponse: (response?: unknown) => void
    ) => {
      if (!message || typeof message !== "object") return
      const payload = message as {
        type?: string
        text?: string
        title?: string
        url?: string
      }
      if (payload.type !== "SIDEPANEL_SELECTED_TEXT") return
      if (typeof payload.text !== "string") return

      const normalized = normalizeSelectedText(payload.text)
      if (!normalized.content) return

      setSelectedTextContext({
        content: normalized.content,
        title: payload.title,
        url: payload.url,
        truncated: normalized.truncated
      })
    }

    chrome.runtime.onMessage.addListener(listener)
    return () => chrome.runtime.onMessage.removeListener(listener)
  }, [])

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const readCurrentPage = useCallback(async () => {
    if (isReadingPage) return
    setIsReadingPage(true)
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.id || !tab.url) return

      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const clone = document.body.cloneNode(true) as HTMLElement
          clone
            .querySelectorAll("script, style, link[rel='stylesheet'], noscript")
            .forEach((element) => element.remove())
          return clone.innerText.replace(/\n{3,}/g, "\n\n").trim()
        }
      })

      const text = results?.[0]?.result
      if (text) {
        setPageContext({
          content: text,
          title: tab.title || tab.url,
          favicon: tab.favIconUrl || "",
          url: tab.url
        })
      }
    } catch (error) {
      console.error("Failed to read page:", error)
    } finally {
      setIsReadingPage(false)
    }
  }, [isReadingPage])

  const readUploadedDocument = useCallback(async (file: File) => {
    if (file.size > MAX_UPLOAD_DOC_BYTES) {
      throw new Error(
        `File too large. Maximum size is ${MAX_UPLOAD_DOC_BYTES / 1024 / 1024}MB.`
      )
    }

    const ext = getFileExtension(file.name)
    if (
      !SUPPORTED_UPLOAD_DOC_EXTENSIONS.includes(
        ext as (typeof SUPPORTED_UPLOAD_DOC_EXTENSIONS)[number]
      )
    ) {
      throw new Error("Unsupported file type. Please upload txt, md, doc, or docx.")
    }

    let content = ""

    if (ext === ".txt" || ext === ".md") {
      content = await file.text()
    } else if (ext === ".docx") {
      const buffer = await file.arrayBuffer()
      const zip = await JSZip.loadAsync(buffer)
      const documentXmlFile = zip.file("word/document.xml")
      if (!documentXmlFile) {
        throw new Error("This DOCX file cannot be parsed.")
      }

      const documentXml = await documentXmlFile.async("text")
      const xmlDoc = new DOMParser().parseFromString(
        documentXml,
        "application/xml"
      )
      if (xmlDoc.querySelector("parsererror")) {
        throw new Error("Failed to parse DOCX content.")
      }

      const paragraphs = Array.from(xmlDoc.getElementsByTagName("w:p"))
        .map((paragraph) =>
          Array.from(paragraph.getElementsByTagName("w:t"))
            .map((node) => node.textContent || "")
            .join("")
        )
        .filter(Boolean)
      content = paragraphs.join("\n")
    } else {
      const buffer = await file.arrayBuffer()
      content = new TextDecoder("windows-1252")
        .decode(buffer)
        .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, " ")
    }

    const normalized = content
      .replace(/\u0000/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
    if (!normalized) {
      throw new Error("No readable text was found in this document.")
    }

    if (normalized.length > MAX_UPLOAD_DOC_CHARS) {
      return {
        content: `${normalized.slice(0, MAX_UPLOAD_DOC_CHARS)}\n\n...[truncated]`,
        truncated: true
      }
    }

    return { content: normalized, truncated: false }
  }, [])

  const handleDocUpload = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ""
      if (!file || isLoading || isReadingDoc) return

      setIsReadingDoc(true)
      try {
        const document = await readUploadedDocument(file)
        setUploadedDoc({
          name: file.name,
          content: document.content,
          truncated: document.truncated
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to read document."
        console.error("Failed to read uploaded document:", error)
        window.alert(message)
      } finally {
        setIsReadingDoc(false)
      }
    },
    [isLoading, isReadingDoc, readUploadedDocument]
  )

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || isLoading || !settingsLoaded) return

    const promptContext: PromptContext = {
      ...(pageContext
        ? {
            page: {
              content: pageContext.content,
              title: pageContext.title,
              url: pageContext.url
            }
          }
        : {}),
      ...(uploadedDoc
        ? {
            uploadedDoc: {
              name: uploadedDoc.name,
              content: uploadedDoc.content,
              truncated: uploadedDoc.truncated
            }
          }
        : {}),
      ...(selectedTextContext
        ? {
            selectedText: {
              content: selectedTextContext.content,
              title: selectedTextContext.title,
              url: selectedTextContext.url,
              truncated: selectedTextContext.truncated
            }
          }
        : {})
    }

    const userMessage: Message = {
      id: createId(),
      role: "user",
      content: text,
      ...(pageContext
        ? {
            pageContext: {
              title: pageContext.title,
              favicon: pageContext.favicon,
              url: pageContext.url
            }
          }
        : {}),
      ...(uploadedDoc ? { uploadedDoc: { name: uploadedDoc.name } } : {}),
      ...(selectedTextContext
        ? { selectedText: { content: selectedTextContext.content } }
        : {}),
      ...(Object.keys(promptContext).length > 0 ? { promptContext } : {})
    }
    const updatedMessages = [...messages, userMessage]

    setMessages(updatedMessages)
    setInput("")
    setPageContext(null)
    setUploadedDoc(null)
    setSelectedTextContext(null)

    const configErrors = getProviderConfigErrors(appSettings)
    if (configErrors.length > 0) {
      setMessages([
        ...updatedMessages,
        {
          id: createId(),
          role: "assistant",
          content: "",
          notice: {
            kind: "settings",
            message: `Configure ${PROVIDERS[appSettings.llm.provider].label} before sending a message. ${configErrors.join(" ")}`
          }
        }
      ])
      return
    }

    const providerId = appSettings.llm.provider
    const providerConfig = getProviderConfig(appSettings)
    const assistantId = createId()
    const requestId = activeRequestIdRef.current + 1
    activeRequestIdRef.current = requestId
    const controller = new AbortController()
    abortControllerRef.current = controller

    setIsLoading(true)
    setLoadingStatus("Connecting MCP servers…")
    setMcpWarning(null)
    setMessages([
      ...updatedMessages,
      { id: assistantId, role: "assistant", content: "", steps: [] }
    ])

    const patchAssistant = (updater: (message: Message) => Message) => {
      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantId ? updater(message) : message
        )
      )
    }

    let fullContent = ""
    let stepCounter = 0
    const updateStep = (
      event: Extract<AgentEvent, { type: "action_end" | "action_error" }>,
      status: "done" | "error"
    ) => {
      patchAssistant((message) => {
        const steps = [...(message.steps || [])]
        for (let index = steps.length - 1; index >= 0; index -= 1) {
          if (steps[index].name === event.name && steps[index].status === "running") {
            steps[index] = {
              ...steps[index],
              status,
              ...(status === "error" && "message" in event
                ? { error: event.message.slice(0, 500) }
                : {})
            }
            return { ...message, steps }
          }
        }

        if (status === "error") {
          stepCounter += 1
          steps.push({
            key: `${assistantId}-${stepCounter}`,
            name: event.name,
            serverName: "serverName" in event ? event.serverName : undefined,
            toolName: "toolName" in event ? event.toolName : undefined,
            status,
            error: "message" in event ? event.message.slice(0, 500) : undefined
          })
        }
        return { ...message, steps }
      })
    }

    try {
      const manager = mcpManagerRef.current
      if (!manager) throw new Error("MCP manager is unavailable.")
      manager.setServers(appSettings.mcp.servers)

      const discovery = await manager.discoverEnabled({
        signal: controller.signal
      })
      if (controller.signal.aborted || activeRequestIdRef.current !== requestId) {
        return
      }

      if (discovery.failures.length > 0) {
        setMcpWarning(
          `Unavailable MCP servers: ${discovery.failures
            .map((failure) => failure.serverName)
            .join(", ")}. Check Settings for details.`
        )
      }

      const actions = createMcpActions(discovery.servers)
      setLoadingStatus(null)

      const client = createLlmClient(providerId, providerConfig)
      const apiMessages = buildApiHistory(updatedMessages)

      for await (const event of runAgentLoop({
        client,
        model: providerConfig.model.trim(),
        messages: apiMessages,
        actions,
        signal: controller.signal
      })) {
        if (controller.signal.aborted || activeRequestIdRef.current !== requestId) {
          return
        }

        switch (event.type) {
          case "reasoning_start":
            patchAssistant((message) => ({
              ...message,
              reasoningStatus: "thinking"
            }))
            break
          case "reasoning_end":
            patchAssistant((message) => ({
              ...message,
              reasoningStatus: "done"
            }))
            break
          case "text_delta":
            fullContent += event.delta
            setLoadingStatus(null)
            patchAssistant((message) => ({
              ...message,
              content: message.content + event.delta
            }))
            break
          case "action_start":
            stepCounter += 1
            setLoadingStatus(null)
            patchAssistant((message) => ({
              ...message,
              steps: [
                ...(message.steps || []),
                {
                  key: `${assistantId}-${stepCounter}`,
                  name: event.name,
                  serverName: event.serverName,
                  toolName: event.toolName,
                  status: "running"
                }
              ]
            }))
            break
          case "action_end":
            updateStep(event, "done")
            break
          case "action_error":
            updateStep(event, "error")
            break
        }
      }

      if (controller.signal.aborted || activeRequestIdRef.current !== requestId) {
        return
      }

      if (!fullContent.trim()) {
        patchAssistant((message) => ({
          ...message,
          notice: {
            kind: "error",
            message: "Sorry, I received an empty response. Please try again."
          }
        }))
      }
    } catch (error) {
      if (
        controller.signal.aborted ||
        activeRequestIdRef.current !== requestId
      ) {
        return
      }
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }

      const message =
        error instanceof AgentStepLimitError
          ? error.message
          : error instanceof Error
            ? error.message
            : "An unknown error occurred"
      patchAssistant((current) => ({
        ...current,
        notice: { kind: "error", message }
      }))
    } finally {
      if (activeRequestIdRef.current === requestId) {
        abortControllerRef.current = null
        setIsLoading(false)
        setLoadingStatus(null)
        requestAnimationFrame(() => inputRef.current?.focus())
      }
    }
  }, [
    input,
    isLoading,
    settingsLoaded,
    messages,
    appSettings,
    pageContext,
    uploadedDoc,
    selectedTextContext
  ])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault()
        sendMessage()
      }
    },
    [sendMessage]
  )

  const clearChat = useCallback(() => {
    activeRequestIdRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setIsLoading(false)
    setLoadingStatus(null)
    setMcpWarning(null)
    setMessages([])
    setInput("")
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [])

  const provider = PROVIDERS[appSettings.llm.provider]
  const providerConfig = getProviderConfig(appSettings)
  const configErrors = getProviderConfigErrors(appSettings)
  const modelLabel = providerConfig.model || "Not configured"

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Bot className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold">Sidepanel Agent</h1>
            <p
              className="max-w-[180px] truncate text-xs text-muted-foreground"
              title={`${provider.label} · ${providerConfig.model || "Not configured"}`}>
              {provider.label} · {modelLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              chrome.tabs.create({ url: "chrome://extensions/shortcuts" })
            }
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Keyboard Shortcuts">
            <Command className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => chrome.runtime.openOptionsPage()}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Settings">
            <Settings className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={clearChat}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            title="Clear Chat">
            <RotateCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {settingsLoadError && (
        <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>Settings could not be loaded: {settingsLoadError}</span>
        </div>
      )}

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <Bot className="h-7 w-7" />
            </div>
            <h2 className="mb-1 text-base font-semibold">Hi! How can I help?</h2>
            <p className="max-w-[250px] text-xs text-muted-foreground">
              Ask about the page you are reading, attach a document, or select
              text to include as context.
            </p>

            {settingsLoaded && configErrors.length > 0 && (
              <div className="mt-6 w-full max-w-[290px] space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs dark:border-amber-800 dark:bg-amber-950">
                <div className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    {provider.label} is not fully configured:{" "}
                    {configErrors.join(" ")}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => chrome.runtime.openOptionsPage()}
                  className="mt-1 w-full border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-200 dark:hover:bg-amber-900">
                  <Settings className="h-3.5 w-3.5" />
                  Open Settings
                </Button>
              </div>
            )}
          </div>
        ) : (
          messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isStreaming={
                isLoading &&
                index === messages.length - 1 &&
                message.role === "assistant"
              }
              loadingStatus={
                index === messages.length - 1 ? loadingStatus : null
              }
            />
          ))
        )}
      </div>

      <div className="border-t px-3 py-3">
        <div className="relative">
          <div className="mb-2">
            <button
              type="button"
              onClick={readCurrentPage}
              disabled={isLoading || isReadingPage}
              className="flex items-center gap-1 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              title="Read current page as context">
              {isReadingPage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              Read Page
            </button>
          </div>

          {pageContext && (
            <div className="mb-2 flex w-full items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs text-primary">
              {pageContext.favicon ? (
                <img
                  src={pageContext.favicon}
                  alt=""
                  className="h-3.5 w-3.5 shrink-0 rounded-sm"
                />
              ) : (
                <Globe className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="min-w-0 truncate" title={pageContext.title}>
                {pageContext.title}
              </span>
              <button
                type="button"
                onClick={() => setPageContext(null)}
                className="ml-auto shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                title="Remove page context">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {uploadedDoc && (
            <div className="mb-2 flex w-full items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs text-primary">
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 truncate" title={uploadedDoc.name}>
                {uploadedDoc.name}
              </span>
              <button
                type="button"
                onClick={() => setUploadedDoc(null)}
                className="ml-auto shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                title="Remove uploaded document">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {selectedTextContext && (
            <div className="mb-2 flex w-full items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs text-primary">
              <TextCursor className="h-3.5 w-3.5 shrink-0" />
              <span
                className="min-w-0 truncate"
                title={selectedTextContext.content}>
                {selectedTextContext.content}
              </span>
              <button
                type="button"
                onClick={() => setSelectedTextContext(null)}
                className="ml-auto shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                title="Remove selected text context">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {mcpWarning && (
            <div className="mb-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 flex-1">{mcpWarning}</span>
              <button
                type="button"
                onClick={() => setMcpWarning(null)}
                className="shrink-0 rounded-full p-0.5 hover:bg-amber-100 dark:hover:bg-amber-900"
                title="Dismiss MCP warning">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            disabled={isLoading || !settingsLoaded}
            rows={3}
            className="h-[120px] w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept={SUPPORTED_UPLOAD_DOC_ACCEPT}
            onChange={handleDocUpload}
            className="hidden"
          />
          <div className="mt-2 flex items-center justify-between rounded-xl border border-input/60 bg-muted/30 px-2.5 py-2">
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isReadingDoc}
                className="h-7 w-7 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                title="Upload document context">
                {isReadingDoc ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Paperclip className="h-4 w-4" />
                )}
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={sendMessage}
              disabled={!input.trim() || isLoading || !settingsLoaded}
              className="h-7 w-7 rounded-lg text-primary hover:bg-primary/10 disabled:text-muted-foreground disabled:opacity-40">
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SidePanelChat
