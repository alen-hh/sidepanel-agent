import type { AttachmentKind, UploadedAttachment } from "@/lib/attachments"

export interface PageContext {
  content: string
  title: string
  favicon: string
  url: string
}

export interface SelectedTextContext {
  content: string
  title?: string
  url?: string
  truncated?: boolean
}

export interface PromptContext {
  page?: { content: string; title: string; url: string }
  attachment?: UploadedAttachment
  selectedText?: {
    content: string
    title?: string
    url?: string
    truncated?: boolean
  }
}

export interface StepInfo {
  key: string
  name: string
  serverName?: string
  toolName?: string
  status: "running" | "done" | "error" | "stopped"
  error?: string
}

export type Notice =
  | { kind: "settings"; message: string }
  | { kind: "error"; message: string }
  | { kind: "stopped"; message: string }

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  reasoningStatus?: "thinking" | "done"
  steps?: StepInfo[]
  notice?: Notice
  pageContext?: { title: string; favicon: string; url: string }
  attachment?: { name: string; kind: AttachmentKind }
  selectedText?: { content: string }
  promptContext?: PromptContext
}
