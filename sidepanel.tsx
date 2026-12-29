import { Button } from "@/components/ui/button"
import {
  AgentStepLimitError,
  runAgentLoop,
  type AgentEvent
} from "@/lib/agent/loop"
import { createMcpActions } from "@/lib/agent/mcp-actions"
import { createSkillActions } from "@/lib/agent/skill-actions"
import {
  MAX_RECORDING_SECONDS,
  startWavRecorder,
  transcribeWithDeepSeekAsr,
  type WavRecorder
} from "@/lib/asr"
import {
  buildAttachmentContentPart,
  getFileExtension,
  readUploadedAttachment,
  SUPPORTED_UPLOAD_ACCEPT,
  type AttachmentKind,
  type UploadedAttachment
} from "@/lib/attachments"
import type {
  Message,
  Notice,
  PageContext,
  PromptContext,
  SelectedTextContext,
  StepInfo
} from "@/lib/chat-types"
import {
  buildConversationTitle,
  loadConversations,
  MAX_CONVERSATIONS,
  sanitizeMessagesForStorage,
  saveConversations,
  type StoredConversation
} from "@/lib/conversations"
import { resolveLocale, type Translator } from "@/lib/i18n"
import { I18nProvider, useI18n, useTranslator } from "@/lib/i18n/react"
import { createLlmClient } from "@/lib/llm/client"
import {
  buildProviderBaseUrl,
  getProviderLabel,
  PROVIDERS,
  validateProviderConfig,
  type ProviderConfig
} from "@/lib/llm/providers"
import { McpManager } from "@/lib/mcp/manager"
import {
  createDefaultMcpSettings,
  getMcpServerName
} from "@/lib/mcp/servers"
import { buildUserPrompt, type PromptUserMessage } from "@/lib/prompt"
import {
  createDefaultGeneralSettings,
  createDefaultLlmSettings,
  loadAppSettings,
  subscribeSettings,
  type AppSettings
} from "@/lib/settings"
import { loadSkills, subscribeSkills, type SkillRecord } from "@/lib/skills"
import appLogo from "data-base64:~assets/logo.png"
import {
  AlertCircle,
  Bot,
  Brain,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Film,
  Globe,
  History,
  Image as ImageIcon,
  Keyboard,
  KeyRound,
  Loader2,
  Mic,
  Music,
  Paperclip,
  Plus,
  Send,
  Settings,
  Sparkles,
  Square,
  TextCursor,
  Trash2,
  User,
  Wrench,
  X
} from "lucide-react"
import { marked } from "marked"
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent
} from "react"

import "globals.css"

marked.setOptions({
  gfm: true,
  breaks: true
})

const MAX_SELECTED_TEXT_CHARS = 8_000
const AUTO_READ_DEBOUNCE_MS = 250
const PASTED_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif"
}
const SUPPORTED_IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".gif"]

function getClipboardImageFile(clipboardData: DataTransfer | null) {
  if (!clipboardData) return null
  const items = clipboardData.items
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]
    if (item.kind !== "file") continue
    const file = item.getAsFile()
    if (!file) continue
    const mimeType = (item.type || file.type).toLowerCase()
    if (!mimeType.startsWith("image/")) continue
    const extension = getFileExtension(file.name)
    if (SUPPORTED_IMAGE_EXTENSIONS.includes(extension)) return file
    const mimeExtension = PASTED_IMAGE_EXTENSIONS[mimeType]
    if (!mimeExtension) return file
    return new File([file], `pasted-image${mimeExtension}`, {
      type: file.type || mimeType
    })
  }
  return null
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return Date.now() + "-" + Math.random().toString(36).slice(2, 10)
}

function useSyncedState<T>(initial: T) {
  const [state, setState] = useState<T>(initial)
  const ref = useRef<T>(initial)
  const update = useCallback((updater: T | ((previous: T) => T)) => {
    const next =
      typeof updater === "function"
        ? (updater as (previous: T) => T)(ref.current)
        : updater
    ref.current = next
    setState(next)
    return next
  }, [])
  return [state, ref, update] as const
}

function normalizeSelectedText(content: string) {
  const normalized = content.replace(/\s+/g, " ").trim()
  if (!normalized) return { content: "", truncated: false }
  if (normalized.length > MAX_SELECTED_TEXT_CHARS) {
    return {
      content: normalized.slice(0, MAX_SELECTED_TEXT_CHARS) + "...[truncated]",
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

function getProviderConfigErrors(settings: AppSettings, t: Translator) {
  return validateProviderConfig(
    settings.llm.provider,
    getProviderConfig(settings),
    t
  )
}

function getProviderSetupItems(settings: AppSettings, t: Translator) {
  const providerId = settings.llm.provider
  const provider = PROVIDERS[providerId]
  const config = getProviderConfig(settings)
  const items: { id: string; label: string; done: boolean }[] = [
    {
      id: "model",
      label: t("llm.modelLabel"),
      done: config.model.trim().length > 0
    }
  ]

  if (!provider.keyOptional) {
    items.push({
      id: "apiKey",
      label: t("llm.apiKeyLabel"),
      done: config.apiKey.trim().length > 0
    })
  }

  if (provider.extraField) {
    let endpointDone = true
    try {
      buildProviderBaseUrl(providerId, config, t)
    } catch {
      endpointDone = false
    }
    items.push({
      id: "endpoint",
      label:
        provider.extraField === "baseUrl"
          ? t("llm.baseUrlLabel")
          : provider.extraField === "endpoint"
            ? t("llm.azureEndpointLabel")
            : t("llm.regionLabel"),
      done: endpointDone
    })
  }

  return items
}

function toPromptUserMessage(message: Message): PromptUserMessage {
  const context = message.promptContext
  return {
    content: message.content,
    ...(context?.page ? { pageContext: context.page } : {}),
    ...(context?.attachment ? { attachment: context.attachment } : {}),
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
    const prompt = buildUserPrompt(toPromptUserMessage(message))
    const attachment = message.promptContext?.attachment
    const mediaPart = attachment ? buildAttachmentContentPart(attachment) : null
    if (mediaPart) {
      result.push({
        role: "user",
        content: [{ type: "text", text: prompt }, mediaPart]
      })
    } else {
      result.push({ role: "user", content: prompt })
    }
  }
  return result
}

function AttachmentIcon({
  kind,
  className
}: {
  kind: AttachmentKind
  className?: string
}) {
  if (kind === "image") return <ImageIcon className={className} />
  if (kind === "audio") return <Music className={className} />
  if (kind === "video") return <Film className={className} />
  return <FileText className={className} />
}

const IMAGE_COPY_ICON =
  '<svg class="markdown-image-action-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>'
const IMAGE_CHECK_ICON =
  '<svg class="markdown-image-action-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
const IMAGE_DOWNLOAD_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>'
const IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg"
}

async function fetchImageBlob(src: string) {
  const response = await fetch(src)
  if (!response.ok) {
    throw new Error(`Failed to load image: HTTP ${response.status}`)
  }
  return response.blob()
}

async function convertImageBlobToPng(blob: Blob) {
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error("Failed to decode image."))
      image.src = url
    })
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth || image.width
    canvas.height = image.naturalHeight || image.height
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Canvas is not supported.")
    context.drawImage(image, 0, 0)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result)
        else reject(new Error("Failed to encode image."))
      }, "image/png")
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

function getImageFilename(src: string, mimeType: string) {
  const extension = IMAGE_MIME_EXTENSIONS[mimeType.toLowerCase()] || "png"
  if (!src.startsWith("data:")) {
    try {
      const url = new URL(src)
      const basename = decodeURIComponent(
        url.pathname.split("/").filter(Boolean).pop() || ""
      )
      if (/^[^/]+\.[a-z0-9]{2,5}$/i.test(basename)) return basename
    } catch {
      // Fall through to a generated filename.
    }
  }
  return `image-${Date.now()}.${extension}`
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)$/i
const AUDIO_EXT_RE = /\.(mp3|wav|m4a|ogg|opus|aac|flac)$/i

function getMediaKindFromUrl(rawUrl: string): "video" | "audio" | null {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== "https:") return null
    if (VIDEO_EXT_RE.test(parsed.pathname)) return "video"
    if (AUDIO_EXT_RE.test(parsed.pathname)) return "audio"
    return null
  } catch {
    return null
  }
}

function RenderedMarkdown({ content }: { content: string }) {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const html = useMemo(() => {
    try {
      return marked.parse(content) as string
    } catch {
      return ""
    }
  }, [content])

  useEffect(() => {
    const container = containerRef.current
    if (!container || !html) return
    const copyTitle = t("sidepanel.copyImage")
    const downloadTitle = t("sidepanel.downloadImage")
    const images = Array.from(container.querySelectorAll("img"))
    for (const image of images) {
      if (image.closest(".markdown-image-wrap")) continue
      const wrapper = document.createElement("span")
      wrapper.className = "markdown-image-wrap"
      image.replaceWith(wrapper)
      wrapper.appendChild(image)

      const actions = document.createElement("span")
      actions.className = "markdown-image-actions"

      const copyButton = document.createElement("button")
      copyButton.type = "button"
      copyButton.className = "markdown-image-action"
      copyButton.dataset.imageAction = "copy"
      copyButton.title = copyTitle
      copyButton.setAttribute("aria-label", copyTitle)
      copyButton.innerHTML = IMAGE_COPY_ICON + IMAGE_CHECK_ICON

      const downloadButton = document.createElement("button")
      downloadButton.type = "button"
      downloadButton.className = "markdown-image-action"
      downloadButton.dataset.imageAction = "download"
      downloadButton.title = downloadTitle
      downloadButton.setAttribute("aria-label", downloadTitle)
      downloadButton.innerHTML = IMAGE_DOWNLOAD_ICON

      actions.append(copyButton, downloadButton)
      wrapper.appendChild(actions)
    }

    const anchors = Array.from(
      container.querySelectorAll<HTMLAnchorElement>("a[href]")
    )
    const renderedMediaUrls = new Set(
      Array.from(
        container.querySelectorAll<HTMLElement>("[data-media-src]")
      ).map((el) => el.dataset.mediaSrc || "")
    )
    for (const anchor of anchors) {
      const href = anchor.getAttribute("href")
      if (!href) continue
      const mediaKind = getMediaKindFromUrl(href)
      if (!mediaKind) continue
      anchor.target = "_blank"
      anchor.rel = "noreferrer noopener"
      if (anchor.dataset.mediaEnhanced === "true" || renderedMediaUrls.has(href)) {
        continue
      }
      anchor.dataset.mediaEnhanced = "true"
      renderedMediaUrls.add(href)

      const wrapper = document.createElement("div")
      wrapper.className = "markdown-media-wrap"
      wrapper.dataset.mediaSrc = href

      if (mediaKind === "video") {
        const video = document.createElement("video")
        video.src = href
        video.controls = true
        video.playsInline = true
        video.preload = "metadata"
        wrapper.appendChild(video)
      } else {
        const audio = document.createElement("audio")
        audio.src = href
        audio.controls = true
        audio.preload = "metadata"
        wrapper.appendChild(audio)
      }

      const host = anchor.closest("p, li, blockquote")
      if (host && host.parentNode) {
        host.after(wrapper)
      } else {
        anchor.after(wrapper)
      }
    }
  }, [html, t])

  const handleImageAction = useCallback(
    async (event: ReactMouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null
      const button = target?.closest<HTMLButtonElement>("[data-image-action]")
      if (!button) return
      event.preventDefault()
      event.stopPropagation()
      const image = button.closest(".markdown-image-wrap")?.querySelector("img")
      const src = image?.currentSrc || image?.getAttribute("src")
      if (!src) return
      try {
        const blob = await fetchImageBlob(src)
        if (button.dataset.imageAction === "copy") {
          const pngBlob =
            blob.type === "image/png" ? blob : await convertImageBlobToPng(blob)
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": pngBlob })
          ])
          button.dataset.state = "copied"
          window.setTimeout(() => {
            delete button.dataset.state
          }, 1500)
        } else if (button.dataset.imageAction === "download") {
          downloadBlob(blob, getImageFilename(src, blob.type))
        }
      } catch (error) {
        console.error("Failed to handle image action:", error)
      }
    },
    []
  )

  if (!html) {
    return <div className="whitespace-pre-wrap">{content}</div>
  }

  return (
    <div
      ref={containerRef}
      onClick={(event) => void handleImageAction(event)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function CopyButton({ text }: { text: string }) {
  const { t } = useI18n()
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
      title={t("sidepanel.copyTitle")}>
      {copied ? (
        <Check className="h-3 w-3 text-emerald-500" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </button>
  )
}

function stepLabel(step: StepInfo, t: Translator) {
  if (step.name === "invalid-action") return t("sidepanel.stepInvalidAction")
  const target = step.toolName || step.name
  return step.serverName ? step.serverName + " · " + target : target
}

function StepChips({ steps }: { steps: StepInfo[] }) {
  const { t } = useI18n()
  const [expanded, setExpanded] = useState(false)

  const runningStep = [...steps]
    .reverse()
    .find((step) => step.status === "running")
  const errorCount = steps.filter((step) => step.status === "error").length
  const hasStopped = steps.some((step) => step.status === "stopped")
  const allSkills = steps.every((step) => step.serverName === "Skill")

  const statusIcon = runningStep ? (
    <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
  ) : errorCount > 0 ? (
    <AlertCircle className="h-3 w-3 shrink-0 text-red-500" />
  ) : hasStopped ? (
    <Square className="h-3 w-3 shrink-0 fill-current text-muted-foreground" />
  ) : (
    <Check className="h-3 w-3 shrink-0 text-emerald-500" />
  )

  const baseText = runningStep
    ? t("sidepanel.runningStep", { label: stepLabel(runningStep, t) })
    : allSkills
      ? t("skills.loadedSummary", { count: steps.length })
      : steps.length === 1
        ? t("sidepanel.toolCallSingle")
        : t("sidepanel.toolCallsCount", { count: steps.length })
  const summaryText =
    !runningStep && errorCount > 0
      ? baseText + " · " + t("sidepanel.toolCallsFailed", { count: errorCount })
      : baseText

  return (
    <div className="max-w-full overflow-hidden rounded-lg bg-muted text-xs text-muted-foreground">
      <button
        type="button"
        onClick={() => setExpanded((current) => !current)}
        aria-expanded={expanded}
        className="flex w-full min-w-0 items-center gap-1.5 px-2.5 py-1 text-start transition-colors hover:bg-muted-foreground/10">
        {statusIcon}
        {allSkills ? (
          <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
        ) : (
          <Wrench className="h-3 w-3 shrink-0" />
        )}
        <span className="min-w-0 truncate">{summaryText}</span>
        <ChevronDown
          className={
            "ms-auto h-3 w-3 shrink-0 transition-transform duration-150 " +
            (expanded ? "rotate-180" : "")
          }
        />
      </button>
      {expanded && (
        <div className="flex flex-col gap-1 border-t border-border/60 px-2.5 py-1.5">
          {steps.map((step) => {
            const label = stepLabel(step, t)
            const isSkill = step.serverName === "Skill"
            const itemIcon =
              step.status === "running" ? (
                <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
              ) : step.status === "error" ? (
                <AlertCircle className="h-3 w-3 shrink-0 text-red-500" />
              ) : step.status === "stopped" ? (
                <Square className="h-3 w-3 shrink-0 fill-current text-muted-foreground" />
              ) : (
                <Check className="h-3 w-3 shrink-0 text-emerald-500" />
              )
            const statusText =
              step.status === "running"
                ? t("sidepanel.runningStep", { label })
                : step.status === "error"
                  ? t("sidepanel.failedStep", { label })
                  : step.status === "stopped"
                    ? t("sidepanel.stoppedStep", { label })
                    : t("sidepanel.completedStep", { label })
            return (
              <span
                key={step.key}
                title={step.error ? step.error.slice(0, 500) : undefined}
                className={
                  "flex min-w-0 items-center gap-1.5 " +
                  (step.status === "error"
                    ? "text-red-600 dark:text-red-400"
                    : "text-muted-foreground")
                }>
                {itemIcon}
                {isSkill && (
                  <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
                )}
                <span className="min-w-0 truncate">{statusText}</span>
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}

function openSettingsTab(tab: "general" | "llm" | "mcp") {
  chrome.tabs.create({
    url: chrome.runtime.getURL("options.html") + "#" + tab
  })
}

function NoticeCard({ notice }: { notice: Notice }) {
  const { t } = useI18n()
  if (notice.kind === "settings") {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm dark:border-amber-800 dark:bg-amber-950">
        <div className="flex items-center gap-2 font-medium text-amber-800 dark:text-amber-200">
          <KeyRound className="h-4 w-4" />
          {t("sidepanel.llmSettingsRequired")}
        </div>
        <p className="text-amber-700 dark:text-amber-300">{notice.message}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => openSettingsTab("llm")}
          className="w-fit border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-200 dark:hover:bg-amber-900">
          <Settings className="h-3.5 w-3.5" />
          {t("common.openSettings")}
        </Button>
      </div>
    )
  }

  if (notice.kind === "stopped") {
    return (
      <div className="flex items-center gap-2 rounded-2xl border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
        <Square className="h-3 w-3 shrink-0 fill-current" />
        <span className="min-w-0 break-words">{notice.message}</span>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 break-words">
        <div className="font-medium">{t("sidepanel.requestFailed")}</div>
        <div className="mt-0.5 whitespace-pre-wrap">{notice.message}</div>
      </div>
    </div>
  )
}

const USER_REF_HEADER_RE = /^((?:\[Use (?:Skill|MCP): [^\]]+\][ \t]*)+)(?:\r?\n)?/
const USER_REF_ITEM_RE = /\[Use (Skill|MCP): ([^\]]+)\]/g

function parseUserRefs(content: string): {
  refs: Array<{ kind: "skill" | "mcp"; name: string }>
  body: string
} {
  const match = content.match(USER_REF_HEADER_RE)
  if (!match) return { refs: [], body: content }
  const refs: Array<{ kind: "skill" | "mcp"; name: string }> = []
  for (const item of match[1].matchAll(USER_REF_ITEM_RE)) {
    refs.push({
      kind: item[1] === "Skill" ? "skill" : "mcp",
      name: item[2].trim()
    })
  }
  return { refs, body: content.slice(match[0].length) }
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
  const { t } = useI18n()
  const isUser = message.role === "user"
  const parsedUser = useMemo(
    () => (isUser ? parseUserRefs(message.content) : null),
    [isUser, message.content]
  )
  const displayContent = isUser ? parsedUser!.body : message.content
  const hasContent = displayContent.length > 0
  const hasSteps = Boolean(message.steps && message.steps.length > 0)

  return (
    <div
      className={
        "group mb-3 flex " + (isUser ? "justify-end" : "justify-start")
      }>
      <div
        className={
          "flex min-w-0 max-w-[calc(100%-2.5rem)] gap-2 " +
          (isUser ? "flex-row-reverse" : "flex-row")
        }>
        <div
          className={
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full " +
            (isUser
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground")
          }>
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
                ? t("common.thinking")
                : t("common.thoughtComplete")}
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
          {isUser && message.attachment && (
            <div className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
              <AttachmentIcon
                kind={message.attachment.kind}
                className="h-3.5 w-3.5"
              />
              <span
                className="max-w-[180px] truncate"
                title={message.attachment.name}>
                {message.attachment.name}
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

          {isUser && parsedUser && parsedUser.refs.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1.5">
              {parsedUser.refs.map((ref, idx) => {
                const isSkill = ref.kind === "skill"
                return (
                  <span
                    key={ref.kind + ":" + ref.name + ":" + idx}
                    className={
                      "inline-flex max-w-[200px] items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium " +
                      (isSkill
                        ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                        : "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200")
                    }>
                    {isSkill ? (
                      <Sparkles className="h-3 w-3 shrink-0" />
                    ) : (
                      <Wrench className="h-3 w-3 shrink-0" />
                    )}
                    <span className="truncate">{ref.name}</span>
                  </span>
                )
              })}
            </div>
          )}

          {(hasContent || (!isUser && isStreaming && !message.notice)) && (
            <div
              className={
                "overflow-hidden rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed " +
                (isUser
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground")
              }>
              {isUser ? (
                <div className="whitespace-pre-wrap break-words">
                  {displayContent}
                </div>
              ) : hasContent ? (
                <div className="markdown-body min-w-0 overflow-hidden break-words">
                  <RenderedMarkdown content={message.content} />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin opacity-60" />
                  <span>{loadingStatus || t("common.working")}</span>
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
  const [messages, messagesRef, applyMessages] = useSyncedState<Message[]>([])
  const [queuedMessages, queuedMessagesRef, applyQueued] = useSyncedState<
    Message[]
  >([])
  const [conversations, setConversations] = useState<StoredConversation[]>([])
  const conversationsRef = useRef<StoredConversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null)
  const activeConversationIdRef = useRef<string | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyDragOffset, setHistoryDragOffset] = useState(0)
  const [historyDragging, setHistoryDragging] = useState(false)
  const [inputMode, setInputMode] = useState<"text" | "voice">("text")
  const [voiceState, setVoiceState] = useState<
    "idle" | "recording" | "transcribing"
  >("idle")
  const [voiceSecondsLeft, setVoiceSecondsLeft] = useState(
    MAX_RECORDING_SECONDS
  )
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const wavRecorderRef = useRef<WavRecorder | null>(null)
  const voiceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const voiceAbortRef = useRef<AbortController | null>(null)
  const voiceStoppingRef = useRef(false)
  const historyDragRef = useRef<{
    pointerId: number
    startY: number
    lastY: number
    lastTime: number
    velocity: number
  } | null>(null)
  const [input, setInput] = useState("")
  const [selectedTextContext, setSelectedTextContext] =
    useState<SelectedTextContext | null>(null)
  const [uploadedAttachment, setUploadedAttachment] =
    useState<UploadedAttachment | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const isLoadingRef = useRef(false)
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null)
  const [mcpWarning, setMcpWarning] = useState<string | null>(null)
  const [pageContext, setPageContext] = useState<PageContext | null>(null)
  const [isReadingPage, setIsReadingPage] = useState(false)
  const [isReadingAttachment, setIsReadingAttachment] = useState(false)
  const [appSettings, setAppSettings] = useState<AppSettings>({
    general: createDefaultGeneralSettings(),
    llm: createDefaultLlmSettings(),
    mcp: createDefaultMcpSettings()
  })
  const [settingsLoaded, setSettingsLoaded] = useState(false)
  const [settingsLoadError, setSettingsLoadError] = useState<string | null>(
    null
  )

  const locale = resolveLocale(appSettings.general.language)
  const { t } = useTranslator(locale)
  const appSettingsRef = useRef(appSettings)
  appSettingsRef.current = appSettings
  const tRef = useRef(t)
  tRef.current = t

  const setLoadingState = useCallback((value: boolean) => {
    isLoadingRef.current = value
    setIsLoading(value)
  }, [])

  const mcpManagerRef = useRef<McpManager | null>(null)
  if (!mcpManagerRef.current) mcpManagerRef.current = new McpManager()
  const [skills, setSkills] = useState<SkillRecord[]>([])
  const skillsRef = useRef<SkillRecord[]>([])
  const [selectedSlashRefs, setSelectedSlashRefs] = useState<
    Array<{
      key: string
      id: string
      kind: "mcp" | "skill"
      name: string
      description?: string
    }>
  >([])
  const [slashMenuOpen, setSlashMenuOpen] = useState(false)
  const [slashQuery, setSlashQuery] = useState("")
  const [slashTriggerStart, setSlashTriggerStart] = useState<number | null>(
    null
  )
  const [slashActiveIndex, setSlashActiveIndex] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadSkills()
      .then((items) => {
        if (cancelled) return
        skillsRef.current = items
        setSkills(items)
      })
      .catch(() => {})
    const unsubscribe = subscribeSkills((items) => {
      skillsRef.current = items
      setSkills(items)
    })
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const activeRequestIdRef = useRef(0)
  const pageReadSeqRef = useRef(0)
  const autoReadSuppressedRef = useRef(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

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
          error instanceof Error
            ? error.message
            : t("common.failedToLoadSettings")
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
    if (!settingsLoaded) return
    inputRef.current?.focus()
  }, [settingsLoaded])

  useEffect(() => {
    let cancelled = false
    loadConversations()
      .then((stored) => {
        if (cancelled) return
        conversationsRef.current = stored
        setConversations(stored)
      })
      .catch((error) => {
        console.error("Failed to load conversations:", error)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!historyOpen) return
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setHistoryOpen(false)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [historyOpen])

  useEffect(() => {
    if (messagesRef.current.length === 0) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null
      persistNow()
    }, 500)
  }, [messages])

  useEffect(() => {
    return () => {
      activeRequestIdRef.current += 1
      abortControllerRef.current?.abort()
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
        saveTimerRef.current = null
        persistNow()
      }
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

  const readActivePage = useCallback(async () => {
    const seq = ++pageReadSeqRef.current
    setIsReadingPage(true)
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      })
      if (seq !== pageReadSeqRef.current) return
      if (!tab?.id || !tab.url || !/^https?:\/\//i.test(tab.url)) {
        setPageContext(null)
        return
      }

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

      const [current] = await chrome.tabs.query({
        active: true,
        currentWindow: true
      })
      if (
        seq !== pageReadSeqRef.current ||
        current?.id !== tab.id ||
        (current?.url && current.url !== tab.url)
      ) {
        return
      }

      const text = results?.[0]?.result
      if (text) {
        setPageContext({
          content: text,
          title: tab.title || tab.url,
          favicon: tab.favIconUrl || "",
          url: tab.url
        })
      } else {
        setPageContext(null)
      }
    } catch (error) {
      if (seq === pageReadSeqRef.current) setPageContext(null)
      console.error("Failed to read page:", error)
    } finally {
      if (seq === pageReadSeqRef.current) setIsReadingPage(false)
    }
  }, [])

  useEffect(() => {
    if (!settingsLoaded || !appSettings.general.autoReadPageContext) return

    let cancelled = false
    let windowId: number | null = null
    let debounceTimer: ReturnType<typeof setTimeout> | null = null
    autoReadSuppressedRef.current = false

    const scheduleRead = (resetSuppression: boolean) => {
      if (cancelled) return
      if (resetSuppression) autoReadSuppressedRef.current = false
      if (debounceTimer) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        if (cancelled || autoReadSuppressedRef.current) return
        void readActivePage()
      }, AUTO_READ_DEBOUNCE_MS)
    }

    const setupWindow = async () => {
      try {
        const win = await chrome.windows.getCurrent()
        windowId = win.id ?? null
      } catch {
        windowId = null
      }
      if (!cancelled) scheduleRead(false)
    }
    void setupWindow()

    const onActivated = (info: chrome.tabs.TabActiveInfo) => {
      if (windowId !== null && info.windowId !== windowId) return
      scheduleRead(true)
    }

    const onUpdated = (
      _tabId: number,
      changeInfo: chrome.tabs.TabChangeInfo,
      tab: chrome.tabs.Tab
    ) => {
      if (windowId !== null && tab.windowId !== windowId) return
      if (!tab.active) return
      if (changeInfo.status !== "complete" && !changeInfo.url) return
      scheduleRead(true)
    }

    chrome.tabs.onActivated.addListener(onActivated)
    chrome.tabs.onUpdated.addListener(onUpdated)

    return () => {
      cancelled = true
      if (debounceTimer) clearTimeout(debounceTimer)
      chrome.tabs.onActivated.removeListener(onActivated)
      chrome.tabs.onUpdated.removeListener(onUpdated)
    }
  }, [settingsLoaded, appSettings.general.autoReadPageContext, readActivePage])

  const attachFile = useCallback(
    async (file: File) => {
      if (isReadingAttachment) return

      setIsReadingAttachment(true)
      try {
        const attachment = await readUploadedAttachment(file, t)
        setUploadedAttachment(attachment)
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : t("sidepanel.uploadReadFailed")
        console.error("Failed to read uploaded attachment:", error)
        window.alert(message)
      } finally {
        setIsReadingAttachment(false)
      }
    },
    [isReadingAttachment, t]
  )

  const handleAttachmentUpload = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ""
      if (!file) return
      await attachFile(file)
    },
    [attachFile]
  )

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLTextAreaElement>) => {
      const imageFile = getClipboardImageFile(event.clipboardData)
      if (!imageFile) return
      event.preventDefault()
      void attachFile(imageFile)
    },
    [attachFile]
  )

  const handleReadPage = useCallback(() => {
    autoReadSuppressedRef.current = false
    void readActivePage()
  }, [readActivePage])

  const handleRemovePageContext = useCallback(() => {
    autoReadSuppressedRef.current = true
    setPageContext(null)
  }, [])

  function buildUserMessage(text: string): Message {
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
      ...(uploadedAttachment ? { attachment: uploadedAttachment } : {}),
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

    return {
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
      ...(uploadedAttachment
        ? {
            attachment: {
              name: uploadedAttachment.name,
              kind: uploadedAttachment.kind
            }
          }
        : {}),
      ...(selectedTextContext
        ? { selectedText: { content: selectedTextContext.content } }
        : {}),
      ...(Object.keys(promptContext).length > 0 ? { promptContext } : {})
    }
  }

  function persistNow() {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    const current = messagesRef.current
    if (current.length === 0) return
    let conversationId = activeConversationIdRef.current
    if (!conversationId) {
      conversationId = createId()
      activeConversationIdRef.current = conversationId
      setActiveConversationId(conversationId)
    }
    const now = Date.now()
    const existing = conversationsRef.current.find(
      (conversation) => conversation.id === conversationId
    )
    const stored: StoredConversation = {
      id: conversationId,
      title: buildConversationTitle(
        current,
        tRef.current("sidepanel.newChatTitle")
      ),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      messages: sanitizeMessagesForStorage(current)
    }
    const next = [
      stored,
      ...conversationsRef.current.filter(
        (conversation) => conversation.id !== conversationId
      )
    ]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CONVERSATIONS)
    conversationsRef.current = next
    setConversations(next)
    void saveConversations(next).catch((error) =>
      console.error("Failed to save conversations:", error)
    )
  }

  function finalizeActiveAssistant(options?: { removeIfEmpty?: boolean }) {
    const previous = messagesRef.current
    const lastIndex = previous.length - 1
    const last = previous[lastIndex]
    if (!last || last.role !== "assistant" || last.notice) return
    if (
      options?.removeIfEmpty &&
      !last.content.trim() &&
      !(last.steps && last.steps.length > 0)
    ) {
      applyMessages(previous.slice(0, lastIndex))
      return
    }
    const updatedMessage: Message = {
      ...last,
      steps: last.steps?.map((step) =>
        step.status === "running"
          ? { ...step, status: "stopped" as const }
          : step
      ),
      notice: {
        kind: "stopped",
        message: tRef.current("sidepanel.stoppedResponse")
      }
    }
    if (updatedMessage.reasoningStatus === "thinking") {
      delete updatedMessage.reasoningStatus
    }
    applyMessages([...previous.slice(0, lastIndex), updatedMessage])
  }

  function abortActiveRequest() {
    activeRequestIdRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setLoadingState(false)
    setLoadingStatus(null)
    setMcpWarning(null)
  }

  function startRequest(baseMessages: Message[]) {
    const settings = appSettingsRef.current
    const translate = tRef.current
    const configErrors = getProviderConfigErrors(settings, translate)
    if (configErrors.length > 0) {
      applyMessages([
        ...baseMessages,
        {
          id: createId(),
          role: "assistant",
          content: "",
          notice: {
            kind: "settings",
            message: translate("sidepanel.configureProvider", {
              provider: getProviderLabel(settings.llm.provider, translate),
              errors: configErrors.join(" ")
            })
          }
        }
      ])
      return
    }

    const providerId = settings.llm.provider
    const providerConfig = getProviderConfig(settings)
    const assistantId = createId()
    const requestId = activeRequestIdRef.current + 1
    activeRequestIdRef.current = requestId
    const controller = new AbortController()
    abortControllerRef.current = controller

    setLoadingState(true)
    setLoadingStatus(translate("sidepanel.connectingMcp"))
    setMcpWarning(null)
    applyMessages([
      ...baseMessages,
      { id: assistantId, role: "assistant", content: "", steps: [] }
    ])

    const patchAssistant = (updater: (message: Message) => Message) => {
      applyMessages(
        messagesRef.current.map((message) =>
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
          if (
            steps[index].name === event.name &&
            steps[index].status === "running"
          ) {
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
            key: assistantId + "-" + stepCounter,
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

    void (async () => {
      try {
        const manager = mcpManagerRef.current
        if (!manager) {
          throw new Error(translate("sidepanel.mcpManagerUnavailable"))
        }
        manager.setServers(settings.mcp.servers)

        const discovery = await manager.discoverEnabled({
          signal: controller.signal
        })
        if (
          controller.signal.aborted ||
          activeRequestIdRef.current !== requestId
        ) {
          return
        }

        if (discovery.failures.length > 0) {
          setMcpWarning(
            translate("sidepanel.unavailableMcp", {
              servers: discovery.failures
                .map((failure) => failure.serverName)
                .join(", ")
            })
          )
        }

        const actions = [
          ...createMcpActions(discovery.servers),
          ...createSkillActions(skillsRef.current)
        ]
        setLoadingStatus(null)

        const client = createLlmClient(providerId, providerConfig)
        const apiMessages = buildApiHistory(baseMessages)

        for await (const event of runAgentLoop({
          client,
          model: providerConfig.model.trim(),
          messages: apiMessages,
          actions,
          systemPrompt: settings.general.systemPrompt,
          signal: controller.signal
        })) {
          if (
            controller.signal.aborted ||
            activeRequestIdRef.current !== requestId
          ) {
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
                    key: assistantId + "-" + stepCounter,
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

        if (
          controller.signal.aborted ||
          activeRequestIdRef.current !== requestId
        ) {
          return
        }

        if (!fullContent.trim()) {
          patchAssistant((message) => ({
            ...message,
            notice: {
              kind: "error",
              message: translate("sidepanel.emptyResponse")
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
              : translate("sidepanel.unknownError")
        patchAssistant((current) => ({
          ...current,
          notice: { kind: "error", message }
        }))
      } finally {
        if (activeRequestIdRef.current === requestId) {
          abortControllerRef.current = null
          setLoadingState(false)
          setLoadingStatus(null)
          persistNow()
          const queued = queuedMessagesRef.current
          if (queued.length > 0) {
            const [nextMessage] = queued
            applyQueued(queued.slice(1))
            startRequest([...messagesRef.current, nextMessage])
          } else {
            requestAnimationFrame(() => inputRef.current?.focus())
          }
        }
      }
    })()
  }

  function sendMessage(overrideText?: string) {
    const rawText = (overrideText ?? input).trim()
    if (!rawText || !settingsLoaded) return

    const refHints = selectedSlashRefs.map((ref) =>
      ref.kind === "skill"
        ? `[Use Skill: ${ref.name}]`
        : `[Use MCP: ${ref.name}]`
    )
    const text =
      refHints.length > 0 ? refHints.join(" ") + "\n" + rawText : rawText

    const userMessage = buildUserMessage(text)
    if (overrideText === undefined) {
      setInput("")
    }
    setSlashMenuOpen(false)
    setSlashTriggerStart(null)
    setSlashQuery("")
    setSelectedSlashRefs([])
    setPageContext(null)
    setUploadedAttachment(null)
    setSelectedTextContext(null)

    if (
      appSettingsRef.current.general.autoReadPageContext &&
      !autoReadSuppressedRef.current
    ) {
      void readActivePage()
    }

    if (isLoadingRef.current) {
      if (appSettingsRef.current.general.followUpBehavior === "interrupt") {
        abortActiveRequest()
        applyQueued([])
        finalizeActiveAssistant({ removeIfEmpty: true })
        persistNow()
        startRequest([...messagesRef.current, userMessage])
      } else {
        applyQueued((previous) => [...previous, userMessage])
      }
      return
    }

    startRequest([...messagesRef.current, userMessage])
  }
  const sendMessageRef = useRef(sendMessage)
  sendMessageRef.current = sendMessage

  const stopVoiceTimer = useCallback(() => {
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current)
      voiceTimerRef.current = null
    }
  }, [])

  const cancelVoiceRecording = useCallback(() => {
    stopVoiceTimer()
    if (wavRecorderRef.current) {
      wavRecorderRef.current.cancel()
      wavRecorderRef.current = null
    }
    if (voiceAbortRef.current) {
      voiceAbortRef.current.abort()
      voiceAbortRef.current = null
    }
    voiceStoppingRef.current = false
    setVoiceState("idle")
    setVoiceSecondsLeft(MAX_RECORDING_SECONDS)
  }, [stopVoiceTimer])

  const stopAndTranscribeVoice = useCallback(async () => {
    if (voiceStoppingRef.current) return
    const recorder = wavRecorderRef.current
    if (!recorder) return
    voiceStoppingRef.current = true
    stopVoiceTimer()
    wavRecorderRef.current = null
    setVoiceState("transcribing")
    setVoiceError(null)

    const controller = new AbortController()
    voiceAbortRef.current = controller

    try {
      const wavBlob = await recorder.stop()
      const apiKey = appSettingsRef.current.general.asrApiKey.trim()
      const result = await transcribeWithDeepSeekAsr(
        wavBlob,
        apiKey,
        controller.signal
      )
      if (controller.signal.aborted) return
      if (!result.text) {
        setVoiceError(tRef.current("sidepanel.voiceEmptyResult"))
        return
      }
      sendMessageRef.current(result.text)
    } catch (error) {
      if (controller.signal.aborted) return
      const message =
        error instanceof Error ? error.message : tRef.current("sidepanel.unknownError")
      setVoiceError(tRef.current("sidepanel.voiceErrorPrefix", { error: message }))
    } finally {
      if (voiceAbortRef.current === controller) {
        voiceAbortRef.current = null
      }
      voiceStoppingRef.current = false
      setVoiceState("idle")
      setVoiceSecondsLeft(MAX_RECORDING_SECONDS)
    }
  }, [stopVoiceTimer])

  const startVoiceRecording = useCallback(async () => {
    if (voiceState !== "idle" || !settingsLoaded) return
    const apiKey = appSettingsRef.current.general.asrApiKey.trim()
    if (!apiKey) {
      setVoiceError(tRef.current("sidepanel.voiceApiKeyMissing"))
      return
    }
    setVoiceError(null)
    try {
      const recorder = await startWavRecorder()
      wavRecorderRef.current = recorder
      voiceStoppingRef.current = false
      setVoiceSecondsLeft(MAX_RECORDING_SECONDS)
      setVoiceState("recording")

      const deadline = Date.now() + MAX_RECORDING_SECONDS * 1000
      stopVoiceTimer()
      voiceTimerRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
        setVoiceSecondsLeft(remaining)
        if (remaining <= 0) {
          void stopAndTranscribeVoice()
        }
      }, 200)
    } catch (error) {
      const errName = error instanceof Error ? error.name : ""
      const rawMessage =
        error instanceof Error
          ? error.message
          : tRef.current("sidepanel.unknownError")
      const isPermissionError =
        errName === "NotAllowedError" ||
        errName === "PermissionDeniedError" ||
        /permission (dismissed|denied)/i.test(rawMessage)
      if (isPermissionError) {
        chrome.tabs.create({
          url: chrome.runtime.getURL("tabs/mic-permission.html")
        })
        setVoiceError(tRef.current("sidepanel.voicePermissionRequired"))
      } else {
        setVoiceError(
          tRef.current("sidepanel.voiceErrorPrefix", { error: rawMessage })
        )
      }
      setVoiceState("idle")
    }
  }, [settingsLoaded, stopAndTranscribeVoice, stopVoiceTimer, voiceState])

  useEffect(() => {
    return () => {
      cancelVoiceRecording()
    }
  }, [cancelVoiceRecording])

  useEffect(() => {
    if (voiceState !== "recording") return
    const handleVoiceKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Enter" && !event.shiftKey) {
        if (event.isComposing || event.keyCode === 229) return
        event.preventDefault()
        void stopAndTranscribeVoice()
      } else if (event.key === "Escape") {
        event.preventDefault()
        cancelVoiceRecording()
      }
    }
    window.addEventListener("keydown", handleVoiceKeyDown)
    return () => window.removeEventListener("keydown", handleVoiceKeyDown)
  }, [cancelVoiceRecording, stopAndTranscribeVoice, voiceState])

  const availableSlashItems = useMemo(() => {
    const selectedKeys = new Set(selectedSlashRefs.map((item) => item.key))
    const mcpItems = appSettings.mcp.servers
      .filter((server) => server.enabled)
      .map((server) => {
        const name = getMcpServerName(server)
        return {
          key: "mcp:" + server.id,
          id: server.id,
          kind: "mcp" as const,
          name,
          description: server.kind === "remote" ? server.description : undefined
        }
      })
      .filter((item) => item.name && !selectedKeys.has(item.key))

    const skillItems = skills
      .filter((skill) => skill.enabled && skill.title.trim())
      .map((skill) => ({
        key: "skill:" + skill.id,
        id: skill.id,
        kind: "skill" as const,
        name: skill.title,
        description: skill.description
      }))
      .filter((item) => !selectedKeys.has(item.key))

    const q = slashQuery.trim().toLowerCase()
    const match = (item: {
      name: string
      description?: string
      kind: "mcp" | "skill"
    }) => {
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        item.kind.includes(q)
      )
    }

    const filteredMcp = mcpItems.filter(match)
    const filteredSkills = skillItems.filter(match)
    return {
      mcp: filteredMcp,
      skills: filteredSkills,
      flat: [...filteredMcp, ...filteredSkills]
    }
  }, [appSettings.mcp.servers, selectedSlashRefs, skills, slashQuery])

  const updateSlashTrigger = useCallback(
    (value: string, cursorPos: number | null) => {
      if (cursorPos === null) {
        setSlashMenuOpen(false)
        setSlashTriggerStart(null)
        return
      }
      const before = value.slice(0, cursorPos)
      const match = before.match(/(?:^|\s)\/([^\s/]*)$/)
      if (match && match.index !== undefined) {
        const start = match.index + (match[0].startsWith("/") ? 0 : 1)
        const query = match[1]
        setSlashTriggerStart(start)
        setSlashQuery((prev) => {
          if (prev !== query) setSlashActiveIndex(0)
          return query
        })
        setSlashMenuOpen(true)
      } else {
        setSlashMenuOpen(false)
        setSlashTriggerStart(null)
      }
    },
    []
  )

  const selectSlashItem = useCallback(
    (item: {
      key: string
      id: string
      kind: "mcp" | "skill"
      name: string
      description?: string
    }) => {
      setSelectedSlashRefs((prev) =>
        prev.some((existing) => existing.key === item.key)
          ? prev
          : [...prev, item]
      )
      setInput((prev) => {
        if (slashTriggerStart === null) return prev
        const end = slashTriggerStart + 1 + slashQuery.length
        const before = prev.slice(0, slashTriggerStart)
        const after = prev.slice(end)
        return (before + after).replace(/  +/g, " ")
      })
      setSlashMenuOpen(false)
      setSlashTriggerStart(null)
      setSlashQuery("")
      setSlashActiveIndex(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    },
    [slashQuery.length, slashTriggerStart]
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (slashMenuOpen && availableSlashItems.flat.length > 0) {
      if (event.key === "ArrowDown") {
        event.preventDefault()
        setSlashActiveIndex(
          (current) => (current + 1) % availableSlashItems.flat.length
        )
        return
      }
      if (event.key === "ArrowUp") {
        event.preventDefault()
        setSlashActiveIndex(
          (current) =>
            (current - 1 + availableSlashItems.flat.length) %
            availableSlashItems.flat.length
        )
        return
      }
      if (event.key === "Enter" && !event.shiftKey) {
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        event.preventDefault()
        const safeIndex = Math.min(
          slashActiveIndex,
          availableSlashItems.flat.length - 1
        )
        const target = availableSlashItems.flat[safeIndex]
        if (target) selectSlashItem(target)
        return
      }
      if (event.key === "Escape") {
        event.preventDefault()
        setSlashMenuOpen(false)
        setSlashTriggerStart(null)
        return
      }
    } else if (slashMenuOpen && event.key === "Escape") {
      event.preventDefault()
      setSlashMenuOpen(false)
      setSlashTriggerStart(null)
      return
    }

    if (event.key !== "Enter" || event.shiftKey) return
    // Ignore the Enter that confirms an IME composition (e.g. Chinese input);
    // keyCode 229 covers browsers where isComposing is already false.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    event.preventDefault()
    sendMessage()
  }

  function stopMessage() {
    if (!isLoadingRef.current) return
    abortActiveRequest()
    applyQueued([])
    finalizeActiveAssistant()
    persistNow()
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function removeQueuedMessage(id: string) {
    applyQueued((previous) => previous.filter((message) => message.id !== id))
  }

  function clearChat() {
    if (isLoadingRef.current) {
      abortActiveRequest()
      finalizeActiveAssistant({ removeIfEmpty: true })
    }
    applyQueued([])
    persistNow()
    applyMessages([])
    activeConversationIdRef.current = null
    setActiveConversationId(null)
    setInput("")
    setHistoryOpen(false)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function openConversation(conversationId: string) {
    setHistoryOpen(false)
    if (conversationId === activeConversationIdRef.current) return
    if (isLoadingRef.current) {
      abortActiveRequest()
      finalizeActiveAssistant({ removeIfEmpty: true })
    }
    applyQueued([])
    persistNow()
    const target = conversationsRef.current.find(
      (conversation) => conversation.id === conversationId
    )
    if (!target) return
    activeConversationIdRef.current = target.id
    setActiveConversationId(target.id)
    applyMessages(target.messages)
    setLoadingStatus(null)
    setMcpWarning(null)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function deleteConversation(conversationId: string) {
    const next = conversationsRef.current.filter(
      (conversation) => conversation.id !== conversationId
    )
    conversationsRef.current = next
    setConversations(next)
    void saveConversations(next).catch((error) =>
      console.error("Failed to delete conversation:", error)
    )
    if (activeConversationIdRef.current === conversationId) {
      if (isLoadingRef.current) {
        abortActiveRequest()
      }
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
        saveTimerRef.current = null
      }
      applyQueued([])
      applyMessages([])
      activeConversationIdRef.current = null
      setActiveConversationId(null)
      setInput("")
    }
  }

  function handleHistoryPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return
    event.currentTarget.setPointerCapture(event.pointerId)
    historyDragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocity: 0
    }
    setHistoryDragging(true)
  }

  function handleHistoryPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = historyDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const now = performance.now()
    const delta = Math.max(0, event.clientY - drag.startY)
    const elapsed = now - drag.lastTime
    if (elapsed > 0) {
      drag.velocity = (event.clientY - drag.lastY) / elapsed
      drag.lastY = event.clientY
      drag.lastTime = now
    }
    setHistoryDragOffset(delta)
  }

  function handleHistoryPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = historyDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    historyDragRef.current = null
    setHistoryDragging(false)
    const offset = Math.max(0, event.clientY - drag.startY)
    setHistoryDragOffset(0)
    if (offset > 96 || drag.velocity > 0.6) {
      setHistoryOpen(false)
    }
  }

  function formatConversationTime(timestamp: number) {
    try {
      return new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(timestamp))
    } catch {
      return new Date(timestamp).toLocaleString()
    }
  }

  const providerLabel = getProviderLabel(appSettings.llm.provider, t)
  const providerConfig = getProviderConfig(appSettings)
  const configErrors = getProviderConfigErrors(appSettings, t)
  const setupItems = getProviderSetupItems(appSettings, t)
  const modelLabel = providerConfig.model || t("common.notConfigured")

  return (
    <I18nProvider locale={locale}>
      <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <img
              src={appLogo}
              alt=""
              className="h-9 w-9 shrink-0 select-none"
              draggable={false}
            />
            <div className="min-w-0">
              <h1 className="text-sm font-semibold">Sidepanel Agent</h1>
              <p
                className="max-w-[180px] truncate text-xs text-muted-foreground"
                title={providerLabel + " · " + modelLabel}>
                {providerLabel} · {modelLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => chrome.runtime.openOptionsPage()}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              title={t("sidepanel.settingsTitle")}
              aria-label={t("sidepanel.settingsTitle")}>
              <Settings className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHistoryOpen((current) => !current)}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              title={t("sidepanel.conversationsTitle")}
              aria-label={t("sidepanel.conversationsTitle")}>
              <History className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={clearChat}
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              title={t("sidepanel.newChatTitle")}
              aria-label={t("sidepanel.newChatTitle")}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div
          className={
            "absolute inset-0 z-30 bg-black/30 transition-opacity duration-200 " +
            (historyOpen ? "opacity-100" : "pointer-events-none opacity-0")
          }
          onClick={() => setHistoryOpen(false)}
          aria-hidden={!historyOpen}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("sidepanel.conversationsTitle")}
          aria-hidden={!historyOpen}
          className={
            "absolute inset-x-0 bottom-0 z-40 flex h-[80%] flex-col overflow-hidden rounded-t-2xl border-t bg-background shadow-2xl transition-transform duration-200 ease-out " +
            (historyOpen ? "" : "pointer-events-none")
          }
          style={{
            transform: historyOpen
              ? "translateY(" + historyDragOffset + "px)"
              : "translateY(100%)",
            transition: historyDragging ? "none" : undefined
          }}>
          <div
            className="flex cursor-grab touch-none select-none flex-col items-center gap-1.5 border-b px-3 pb-2.5 pt-2 active:cursor-grabbing"
            onPointerDown={handleHistoryPointerDown}
            onPointerMove={handleHistoryPointerMove}
            onPointerUp={handleHistoryPointerEnd}
            onPointerCancel={handleHistoryPointerEnd}>
            <span className="h-1.5 w-10 rounded-full bg-muted-foreground/30" />
            <div className="flex w-full items-center justify-between">
              <span className="pl-1 text-sm font-semibold">
                {t("sidepanel.conversationsTitle")}
              </span>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                tabIndex={historyOpen ? 0 : -1}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                title={t("common.close")}>
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {conversations.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-4 text-center text-xs text-muted-foreground">
              {t("sidepanel.noConversations")}
            </div>
          ) : (
            <ul className="flex-1 space-y-1 overflow-y-auto p-2">
              {conversations.map((conversation) => {
                const active = conversation.id === activeConversationId
                return (
                  <li
                    key={conversation.id}
                    className={
                      "group flex items-center gap-1 rounded-lg transition-colors hover:bg-muted " +
                      (active ? "bg-muted/70" : "")
                    }>
                    <button
                      type="button"
                      onClick={() => openConversation(conversation.id)}
                      tabIndex={historyOpen ? 0 : -1}
                      className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2.5 text-start">
                      <span className="truncate text-sm">
                        {conversation.title}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {formatConversationTime(conversation.updatedAt)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteConversation(conversation.id)}
                      tabIndex={historyOpen ? 0 : -1}
                      className="me-1.5 shrink-0 rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-background hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
                      title={t("common.delete")}
                      aria-label={t("common.delete")}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="border-t px-4 py-2 text-center text-[11px] text-muted-foreground">
            {t("sidepanel.conversationsLimitHint", {
              count: MAX_CONVERSATIONS
            })}
          </div>
        </div>

        {settingsLoadError && (
          <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {t("sidepanel.settingsLoadError", { error: settingsLoadError })}
            </span>
          </div>
        )}

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <img
                src={appLogo}
                alt=""
                className="mb-4 h-16 w-16 select-none"
                draggable={false}
              />
              <h2 className="mb-1 text-base font-semibold">
                {t("sidepanel.heroTitle")}
              </h2>
              <p className="max-w-[250px] text-xs text-muted-foreground">
                {t("sidepanel.heroDescription")}
              </p>

              {settingsLoaded && configErrors.length === 0 && (
                <div className="mt-6 w-full max-w-[290px] space-y-2 text-start">
                  <button
                    type="button"
                    onClick={() => {
                      const prompt = t("sidepanel.starterSummarizePrompt")
                      if (pageContext) {
                        sendMessage(prompt)
                        return
                      }
                      void readActivePage().then(() => {
                        requestAnimationFrame(() => {
                          sendMessageRef.current(prompt)
                        })
                      })
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border bg-background px-3 py-2.5 text-start transition-colors hover:bg-muted/60">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <Globe className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-foreground">
                        {t("sidepanel.starterSummarizeTitle")}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {t("sidepanel.starterSummarizeDesc")}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      cancelVoiceRecording()
                      setVoiceError(null)
                      setInputMode("text")
                      setInput("/")
                      updateSlashTrigger("/", 1)
                      requestAnimationFrame(() => {
                        inputRef.current?.focus()
                        inputRef.current?.setSelectionRange(1, 1)
                      })
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border bg-background px-3 py-2.5 text-start transition-colors hover:bg-muted/60">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-foreground">
                        {t("sidepanel.starterSlashTitle")}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {t("sidepanel.starterSlashDesc")}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVoiceError(null)
                      setInputMode("voice")
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border bg-background px-3 py-2.5 text-start transition-colors hover:bg-muted/60">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Mic className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-foreground">
                        {t("sidepanel.starterVoiceTitle")}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {t("sidepanel.starterVoiceDesc")}
                      </div>
                    </div>
                  </button>
                </div>
              )}

              {settingsLoaded && configErrors.length > 0 && (
                <div className="mt-6 w-full max-w-[290px] space-y-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-start text-xs dark:border-amber-800 dark:bg-amber-950">
                  <div className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span className="font-medium">
                      {t("sidepanel.providerNotConfigured")}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-700/80 dark:text-amber-300/80">
                    {t("sidepanel.setupProviderSupport")}
                  </p>
                  <ul className="space-y-1.5">
                    {setupItems.map((item) => (
                      <li
                        key={item.id}
                        className={
                          "flex items-center gap-2 rounded-md px-2.5 py-1.5 " +
                          (item.done
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-background/70 text-amber-800 dark:text-amber-200")
                        }>
                        {item.done ? (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : (
                          <span className="h-4 w-4 shrink-0 rounded-full border border-dashed border-amber-500" />
                        )}
                        <span className="flex-1 font-medium">{item.label}</span>
                        {!item.done && (
                          <span className="text-[11px] opacity-70">
                            {t("common.notConfigured")}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openSettingsTab("llm")}
                    className="mt-1 w-full border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-200 dark:hover:bg-amber-900">
                    <Settings className="h-3.5 w-3.5" />
                    {t("common.openSettings")}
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
            {!pageContext && (
              <div className="mb-2">
                <button
                  type="button"
                  onClick={handleReadPage}
                  disabled={isLoading || isReadingPage}
                  className="flex items-center gap-1 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  title={t("sidepanel.readCurrentPageTitle")}>
                  {isReadingPage ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Globe className="h-3.5 w-3.5" />
                  )}
                  {t("sidepanel.readPage")}
                </button>
              </div>
            )}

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
                  onClick={handleRemovePageContext}
                  className="ms-auto shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                  title={t("sidepanel.removePageContextTitle")}>
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {uploadedAttachment && (
              <div className="mb-2 flex w-full items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs text-primary">
                <AttachmentIcon
                  kind={uploadedAttachment.kind}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span
                  className="min-w-0 truncate"
                  title={uploadedAttachment.name}>
                  {uploadedAttachment.name}
                </span>
                <button
                  type="button"
                  onClick={() => setUploadedAttachment(null)}
                  className="ms-auto shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                  title={t("sidepanel.removeAttachmentTitle")}>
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
                  className="ms-auto shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                  title={t("sidepanel.removeSelectedTextTitle")}>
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
                  title={t("sidepanel.dismissMcpWarningTitle")}>
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {queuedMessages.length > 0 && (
              <div className="mb-2 space-y-1 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs text-primary">
                <div className="font-medium">
                  {t("sidepanel.queuedHeading", {
                    count: queuedMessages.length
                  })}
                </div>
                {queuedMessages.map((queued) => (
                  <div key={queued.id} className="flex items-center gap-1.5">
                    <span
                      className="min-w-0 flex-1 truncate"
                      title={queued.content}>
                      {queued.content}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQueuedMessage(queued.id)}
                      className="shrink-0 rounded-full p-0.5 hover:bg-primary/10"
                      title={t("sidepanel.removeQueuedTitle")}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {selectedSlashRefs.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {selectedSlashRefs.map((item) => {
                  const isSkill = item.kind === "skill"
                  return (
                    <span
                      key={item.key}
                      className={
                        "inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium " +
                        (isSkill
                          ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                          : "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200")
                      }>
                      {isSkill ? (
                        <Sparkles className="h-3 w-3 shrink-0" />
                      ) : (
                        <Wrench className="h-3 w-3 shrink-0" />
                      )}
                      <span className="truncate">{item.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedSlashRefs((prev) =>
                            prev.filter((existing) => existing.key !== item.key)
                          )
                        }
                        className="shrink-0 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                        aria-label={t("common.remove")}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )
                })}
              </div>
            )}

            {slashMenuOpen && inputMode === "text" && (
              <div
                role="listbox"
                className="absolute bottom-full left-0 right-0 z-30 mb-2 max-h-64 overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">
                {availableSlashItems.flat.length === 0 ? (
                  <p className="px-2.5 py-2 text-center text-xs text-muted-foreground">
                    {t("sidepanel.slashEmpty")}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {availableSlashItems.mcp.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                          <Wrench className="h-3 w-3" />
                          {t("sidepanel.slashMcpGroup")}
                        </div>
                        {availableSlashItems.mcp.map((item, idx) => {
                          const active = idx === slashActiveIndex
                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onMouseEnter={() => setSlashActiveIndex(idx)}
                              onMouseDown={(event) => {
                                event.preventDefault()
                                selectSlashItem(item)
                              }}
                              className={
                                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start text-xs transition-colors " +
                                (active
                                  ? "bg-accent text-accent-foreground"
                                  : "hover:bg-muted")
                              }>
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                <Wrench className="h-3 w-3" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-medium">
                                  {item.name}
                                </div>
                                {item.description && (
                                  <div className="truncate text-[11px] text-muted-foreground">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                              <span className="shrink-0 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                                MCP
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {availableSlashItems.skills.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                          <Sparkles className="h-3 w-3" />
                          {t("sidepanel.slashSkillGroup")}
                        </div>
                        {availableSlashItems.skills.map((item, localIdx) => {
                          const flatIdx =
                            availableSlashItems.mcp.length + localIdx
                          const active = flatIdx === slashActiveIndex
                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onMouseEnter={() => setSlashActiveIndex(flatIdx)}
                              onMouseDown={(event) => {
                                event.preventDefault()
                                selectSlashItem(item)
                              }}
                              className={
                                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start text-xs transition-colors " +
                                (active
                                  ? "bg-accent text-accent-foreground"
                                  : "hover:bg-muted")
                              }>
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                <Sparkles className="h-3 w-3" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-medium">
                                  {item.name}
                                </div>
                                {item.description && (
                                  <div className="truncate text-[11px] text-muted-foreground">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                              <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
                                Skill
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {inputMode === "text" ? (
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => {
                  const nextValue = event.target.value
                  setInput(nextValue)
                  updateSlashTrigger(nextValue, event.target.selectionStart)
                }}
                onClick={(event) => {
                  updateSlashTrigger(
                    event.currentTarget.value,
                    event.currentTarget.selectionStart
                  )
                }}
                onKeyUp={(event) => {
                  if (
                    event.key === "ArrowLeft" ||
                    event.key === "ArrowRight" ||
                    event.key === "Home" ||
                    event.key === "End"
                  ) {
                    updateSlashTrigger(
                      event.currentTarget.value,
                      event.currentTarget.selectionStart
                    )
                  }
                }}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                placeholder={t("sidepanel.typeMessagePlaceholder")}
                disabled={!settingsLoaded}
                rows={3}
                className="h-[120px] w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
            ) : (
              <div className="flex h-[120px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-input bg-background px-4 text-center shadow-sm">
                {voiceState === "idle" && (
                  <>
                    <Button
                      type="button"
                      size="icon"
                      onClick={() => void startVoiceRecording()}
                      disabled={!settingsLoaded}
                      aria-label={t("sidepanel.voiceStartRecording")}
                      className="h-12 w-12 rounded-full bg-primary text-primary-foreground shadow transition-transform hover:scale-105 hover:bg-primary/90">
                      <Mic className="h-5 w-5" />
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      {t("sidepanel.voiceStartRecording")} ·{" "}
                      {t("sidepanel.voiceMaxDuration", {
                        seconds: MAX_RECORDING_SECONDS
                      })}
                    </p>
                    {voiceError && (
                      <div className="flex max-w-full items-center gap-1.5 text-[11px] text-red-600 dark:text-red-400">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span className="truncate" title={voiceError}>
                          {voiceError}
                        </span>
                        {!appSettings.general.asrApiKey.trim() && (
                          <button
                            type="button"
                            onClick={() => openSettingsTab("general")}
                            className="shrink-0 underline underline-offset-2 hover:text-red-700">
                            {t("common.openSettings")}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}

                {voiceState === "recording" && (
                  <>
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={cancelVoiceRecording}
                        title={t("sidepanel.voiceCancelRecording")}
                        aria-label={t("sidepanel.voiceCancelRecording")}
                        className="h-8 w-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                        <X className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        onClick={() => void stopAndTranscribeVoice()}
                        title={t("sidepanel.voiceStopAndSend")}
                        aria-label={t("sidepanel.voiceStopAndSend")}
                        className="h-12 w-12 animate-pulse rounded-full bg-red-500 text-white shadow hover:bg-red-600">
                        <Square className="h-4 w-4 fill-current" />
                      </Button>
                      <span className="w-8 font-mono text-sm font-semibold tabular-nums text-red-500">
                        {voiceSecondsLeft}s
                      </span>
                    </div>
                    <div className="h-1 w-40 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-red-500 transition-all duration-200"
                        style={{
                          width:
                            Math.max(
                              0,
                              Math.min(
                                100,
                                (voiceSecondsLeft / MAX_RECORDING_SECONDS) * 100
                              )
                            ) + "%"
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {t("sidepanel.voiceCountdownHint", {
                        seconds: voiceSecondsLeft
                      })}
                    </p>
                  </>
                )}

                {voiceState === "transcribing" && (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <p className="text-xs">{t("sidepanel.voiceTranscribing")}</p>
                  </div>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept={SUPPORTED_UPLOAD_ACCEPT}
              onChange={handleAttachmentUpload}
              className="hidden"
            />
            <div className="mt-2 flex items-center justify-between rounded-xl border border-input/60 bg-muted/30 px-2.5 py-2">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isReadingAttachment}
                  className="h-7 w-7 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                  title={t("sidepanel.uploadAttachmentTitle")}>
                  {isReadingAttachment ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Paperclip className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (inputMode === "text") {
                      setVoiceError(null)
                      setInputMode("voice")
                    } else {
                      cancelVoiceRecording()
                      setVoiceError(null)
                      setInputMode("text")
                      requestAnimationFrame(() => inputRef.current?.focus())
                    }
                  }}
                  className={
                    "h-7 w-7 rounded-lg hover:bg-muted " +
                    (inputMode === "voice"
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground")
                  }
                  title={
                    inputMode === "text"
                      ? t("sidepanel.voiceModeTitle")
                      : t("sidepanel.textModeTitle")
                  }
                  aria-label={
                    inputMode === "text"
                      ? t("sidepanel.voiceModeTitle")
                      : t("sidepanel.textModeTitle")
                  }>
                  {inputMode === "text" ? (
                    <Mic className="h-4 w-4" />
                  ) : (
                    <Keyboard className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="flex items-center gap-0.5">
                {isLoading && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={stopMessage}
                    title={t("sidepanel.stopGenerating")}
                    aria-label={t("sidepanel.stopGenerating")}
                    className="h-7 w-7 rounded-lg text-foreground hover:bg-muted">
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </Button>
                )}
                {inputMode === "text" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || !settingsLoaded}
                    className="h-7 w-7 rounded-lg text-primary hover:bg-primary/10 disabled:text-muted-foreground disabled:opacity-40">
                    <Send className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </I18nProvider>
  )
}

export default SidePanelChat
