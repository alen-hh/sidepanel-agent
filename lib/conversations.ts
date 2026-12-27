import type { Message, PromptContext } from "@/lib/chat-types"

export interface StoredConversation {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: Message[]
}

export const CONVERSATIONS_STORAGE_KEY = "conversations"
export const MAX_CONVERSATIONS = 10

const MAX_TITLE_CHARS = 48
const MAX_STORED_PAGE_CHARS = 4_000
const MAX_STORED_DOCUMENT_CHARS = 12_000
const MAX_STORED_SELECTED_TEXT_CHARS = 8_000

function localGet(key: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([key], (result) => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve(result[key])
    })
  })
}

function localSet(values: Record<string, unknown>): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(values, () => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve()
    })
  })
}

function truncate(value: string, max: number) {
  return value.length > max ? value.slice(0, max) : value
}

export function sanitizeMessagesForStorage(messages: Message[]): Message[] {
  return messages.map((message) => {
    const next: Message = { ...message }
    if (next.steps) {
      next.steps = next.steps.map((step) =>
        step.status === "running" ? { ...step, status: "stopped" } : step
      )
    }
    if (next.reasoningStatus === "thinking") {
      delete next.reasoningStatus
    }
    if (next.promptContext) {
      const source = next.promptContext
      const context: PromptContext = {}
      if (source.page) {
        context.page = {
          ...source.page,
          content: truncate(source.page.content, MAX_STORED_PAGE_CHARS)
        }
      }
      if (source.selectedText) {
        context.selectedText = {
          ...source.selectedText,
          content: truncate(
            source.selectedText.content,
            MAX_STORED_SELECTED_TEXT_CHARS
          )
        }
      }
      // Media attachments carry base64 data URLs that can be tens of
      // megabytes; they are not persisted so history stays within quota.
      if (source.attachment?.kind === "document") {
        context.attachment = {
          ...source.attachment,
          content: truncate(
            source.attachment.content,
            MAX_STORED_DOCUMENT_CHARS
          )
        }
      }
      next.promptContext = context
    }
    return next
  })
}

function normalizeStoredMessage(value: unknown): Message | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Record<string, unknown>
  const id = typeof raw.id === "string" ? raw.id : ""
  const role = raw.role === "user" || raw.role === "assistant" ? raw.role : null
  const content = typeof raw.content === "string" ? raw.content : ""
  if (!id || !role) return null
  const message: Message = {
    ...(raw as unknown as Message),
    id,
    role,
    content
  }
  if (message.steps) {
    message.steps = message.steps.map((step) =>
      step.status === "running" ? { ...step, status: "stopped" } : step
    )
  }
  if (message.reasoningStatus === "thinking") {
    delete message.reasoningStatus
  }
  return message
}

export async function loadConversations(): Promise<StoredConversation[]> {
  const raw = await localGet(CONVERSATIONS_STORAGE_KEY)
  if (!Array.isArray(raw)) return []
  const conversations: StoredConversation[] = []
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue
    const item = entry as Record<string, unknown>
    const id = typeof item.id === "string" ? item.id : ""
    if (!id || !Array.isArray(item.messages)) continue
    const messages = item.messages
      .map((message) => normalizeStoredMessage(message))
      .filter((message): message is Message => message !== null)
    const fallbackTime =
      typeof item.updatedAt === "number" ? item.updatedAt : Date.now()
    conversations.push({
      id,
      title:
        typeof item.title === "string" && item.title.trim()
          ? item.title.trim()
          : buildConversationTitle(messages, id),
      createdAt:
        typeof item.createdAt === "number" ? item.createdAt : fallbackTime,
      updatedAt: fallbackTime,
      messages
    })
  }
  return conversations
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_CONVERSATIONS)
}

export async function saveConversations(
  conversations: StoredConversation[]
): Promise<void> {
  await localSet({
    [CONVERSATIONS_STORAGE_KEY]: conversations.slice(0, MAX_CONVERSATIONS)
  })
}

export function buildConversationTitle(messages: Message[], fallback: string) {
  const firstUser = messages.find(
    (message) => message.role === "user" && message.content.trim()
  )
  if (!firstUser) return fallback
  const normalized = firstUser.content.replace(/\s+/g, " ").trim()
  return normalized.length > MAX_TITLE_CHARS
    ? normalized.slice(0, MAX_TITLE_CHARS - 1) + "…"
    : normalized
}
