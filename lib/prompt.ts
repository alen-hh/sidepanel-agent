export const BASE_SYSTEM_PROMPT =
  "You are a Chrome browser side panel assistant. Help the user solve problems they encounter while using the browser."

export interface PromptPageContext {
  content: string
  title: string
  url: string
}

export interface PromptUploadedDocument {
  name: string
  content: string
  truncated?: boolean
}

export interface PromptSelectedText {
  content: string
  title?: string
  url?: string
  truncated?: boolean
}

export interface PromptUserMessage {
  content: string
  pageContext?: PromptPageContext
  uploadedDoc?: PromptUploadedDocument
  selectedText?: PromptSelectedText
}

function sanitizeXmlText(value: string) {
  return value.replace(
    /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,
    ""
  )
}

export function escapeXmlAttribute(value: string) {
  return sanitizeXmlText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

export function wrapCdata(value: string) {
  return `<![CDATA[${sanitizeXmlText(value).replace(
    /\]\]>/g,
    "]]]]><![CDATA[>"
  )}]]>`
}

function attr(name: string, value: string | undefined) {
  if (value === undefined) return ""
  return ` ${name}="${escapeXmlAttribute(value)}"`
}

function booleanAttr(name: string, value: boolean | undefined) {
  return value ? ` ${name}="true"` : ""
}

export function buildUserPrompt(message: PromptUserMessage): string {
  const contextBlocks: string[] = []

  if (message.pageContext) {
    contextBlocks.push(
      `    <page${attr("title", message.pageContext.title)}${attr(
        "url",
        message.pageContext.url
      )}>${wrapCdata(message.pageContext.content)}</page>`
    )
  }

  if (message.uploadedDoc) {
    contextBlocks.push(
      `    <uploaded_document${attr(
        "name",
        message.uploadedDoc.name
      )}${booleanAttr("truncated", message.uploadedDoc.truncated)}>${wrapCdata(
        message.uploadedDoc.content
      )}</uploaded_document>`
    )
  }

  if (message.selectedText) {
    contextBlocks.push(
      `    <selection${attr("title", message.selectedText.title)}${attr(
        "url",
        message.selectedText.url
      )}${booleanAttr("truncated", message.selectedText.truncated)}>${wrapCdata(
        message.selectedText.content
      )}</selection>`
    )
  }

  const parts: string[] = []
  if (contextBlocks.length > 0) {
    parts.push(`<context>\n${contextBlocks.join("\n")}\n</context>`)
  }
  parts.push(
    `<user_message>${wrapCdata(message.content)}</user_message>`
  )

  return parts.join("\n")
}

export function buildActionResultPrompt(
  actionName: string,
  ok: boolean,
  result: string
) {
  return `<action_result${attr("name", actionName)}${attr(
    "ok",
    ok ? "true" : "false"
  )}>${wrapCdata(result)}</action_result>`
}
