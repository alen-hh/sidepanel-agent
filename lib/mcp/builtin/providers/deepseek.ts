import type {
  BuiltinProvider,
  BuiltinTool,
  BuiltinToolContext,
  BuiltinToolResult
} from "@/lib/mcp/builtin/types"
import { McpError } from "@/lib/mcp/types"

const API_BASE = "https://api.deepseek.com"
const SEARCH_ENDPOINT = `${API_BASE}/v1/tools/search`
const FETCH_ENDPOINT = `${API_BASE}/v1/tools/fetch`
const OCR_ENDPOINT = `${API_BASE}/v1/tools/ocr`
const MODELS_ENDPOINT = `${API_BASE}/models`
const REQUEST_TIMEOUT_MS = 60_000
const OCR_TIMEOUT_MS = 185_000
const VERIFY_TIMEOUT_MS = 15_000
const MAX_OCR_FILE_BYTES = 100 * 1024 * 1024

type JsonObject = Record<string, unknown>

function isRecord(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function errorResult(text: string): BuiltinToolResult {
  return { text, isError: true }
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError"
}

class RequestFailure extends Error {}

interface TimeoutOptions {
  signal?: AbortSignal
  timeoutMs: number
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  options: TimeoutOptions
): Promise<Response> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, options.timeoutMs)
  const onAbort = () => controller.abort()

  if (options.signal) {
    if (options.signal.aborted) controller.abort()
    else options.signal.addEventListener("abort", onAbort, { once: true })
  }

  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } catch (error) {
    if (options.signal?.aborted) {
      throw new DOMException("The operation was aborted.", "AbortError")
    }
    if (timedOut) throw new RequestFailure("DeepSeek API request timed out.")
    if (error instanceof Error) {
      throw new RequestFailure(`DeepSeek API request failed: ${error.message}`)
    }
    throw new RequestFailure("DeepSeek API request failed.")
  } finally {
    clearTimeout(timer)
    options.signal?.removeEventListener("abort", onAbort)
  }
}

async function requestDeepSeek(
  url: string,
  init: RequestInit,
  options: TimeoutOptions & { apiKey: string }
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${options.apiKey}`)
  return fetchWithTimeout(url, { ...init, headers }, options)
}

const STATUS_HINTS: Record<number, string> = {
  400: "Invalid request.",
  401: "Invalid DeepSeek API key.",
  402: "Insufficient DeepSeek balance.",
  403: "The request was rejected by DeepSeek.",
  404: "The requested resource was not found.",
  408: "DeepSeek timed out while reading the request.",
  413: "The request is too large.",
  429: "DeepSeek rate limit exceeded.",
  500: "DeepSeek server error.",
  503: "DeepSeek service is busy.",
  504: "DeepSeek request timed out."
}

function extractErrorMessage(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return ""
  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (isRecord(parsed)) {
      if (isRecord(parsed.error) && typeof parsed.error.message === "string") {
        return parsed.error.message.trim()
      }
      if (typeof parsed.error === "string") return parsed.error.trim()
      if (typeof parsed.message === "string") return parsed.message.trim()
    }
  } catch {
    // Non-JSON error bodies are not useful to the model unless short and plain text.
  }
  return trimmed.startsWith("<") ? "" : trimmed.slice(0, 300)
}

async function describeHttpError(response: Response): Promise<string> {
  const body = await response.text().catch(() => "")
  const message = extractErrorMessage(body).slice(0, 500)
  const hint = STATUS_HINTS[response.status] || "DeepSeek API request failed."
  const detail = message && message !== hint ? ` ${message}` : ""
  return `${hint}${detail} (HTTP ${response.status})`
}

function parseHttpUrl(value: string): URL | null {
  if (value.length > 8192) return null
  try {
    const url = new URL(value)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    if (!url.hostname) return null
    if (url.username || url.password) return null
    return url
  } catch {
    return null
  }
}

function formatSearchResult(
  payload: unknown,
  query?: string
): BuiltinToolResult {
  if (!isRecord(payload) || !Array.isArray(payload.results)) {
    return errorResult("DeepSeek search returned an unexpected response.")
  }
  const type = asString(payload.type) || "text"
  if (payload.results.length === 0) {
    const queryLabel = query ? ` for "${query}"` : ""
    return { text: `No results found${queryLabel} (search type: ${type}).` }
  }

  const lines = [
    `Search type: ${type}`,
    `Results: ${payload.results.length}`,
    ""
  ]
  payload.results.forEach((raw, index) => {
    if (!isRecord(raw)) return
    lines.push(`${index + 1}. ${asString(raw.title) || "(untitled)"}`)
    const url = asString(raw.url)
    if (url) lines.push(`   URL: ${url}`)

    const meta: string[] = []
    const siteName = asString(raw.site_name)
    if (siteName) meta.push(`Site: ${siteName}`)
    const date = asString(raw.date)
    if (date) meta.push(`Date: ${date}`)
    if (typeof raw.rerank_score === "number") {
      meta.push(`Score: ${raw.rerank_score}`)
    }
    if (typeof raw.authority === "number" && raw.authority >= 0) {
      meta.push(`Authority: ${raw.authority}`)
    }
    if (meta.length > 0) lines.push(`   ${meta.join(" · ")}`)

    const snippet = asString(raw.snippet)
    if (snippet) lines.push(`   Snippet: ${snippet}`)
    const summary = asString(raw.summary)
    if (summary) lines.push(`   Summary: ${summary}`)

    const content = raw.content
    if (typeof content === "string" && content.trim()) {
      lines.push(`   Content: ${content}`)
    } else if (Array.isArray(content)) {
      for (const segment of content) {
        if (!isRecord(segment)) continue
        if (
          segment.type === "text" &&
          typeof segment.text === "string" &&
          segment.text.trim()
        ) {
          lines.push(`   Content: ${segment.text}`)
        } else if (
          segment.type === "image" &&
          typeof segment.img_url === "string"
        ) {
          const alt = asString(segment.img_alt)
          lines.push(`   Image: ${segment.img_url}${alt ? ` (${alt})` : ""}`)
        }
      }
    }

    if (isRecord(raw.image)) {
      const imageUrl = asString(raw.image.url)
      const thumbnailUrl = asString(raw.image.thumbnail_url)
      const imageAlt = asString(raw.image.image_alt)
      if (imageUrl) {
        lines.push(
          `   Matched image: ${imageUrl}${imageAlt ? ` (${imageAlt})` : ""}`
        )
      }
      if (thumbnailUrl) lines.push(`   Thumbnail: ${thumbnailUrl}`)
    }
    lines.push("")
  })
  return { text: lines.join("\n").trim() }
}

async function executeSearch(
  args: Record<string, unknown>,
  context: BuiltinToolContext
): Promise<BuiltinToolResult> {
  const typeValue = args.type === undefined ? "text" : args.type
  if (
    typeValue !== "text" &&
    typeValue !== "text_to_image" &&
    typeValue !== "image_to_image"
  ) {
    return errorResult(
      "type must be one of: text, text_to_image, image_to_image."
    )
  }
  const type = typeValue

  let query: string | undefined
  if (args.query !== undefined) {
    if (typeof args.query !== "string") {
      return errorResult("query must be a string.")
    }
    if (args.query.length > 10000) {
      return errorResult("query must not exceed 10000 characters.")
    }
    if (!args.query.trim()) {
      return errorResult("query must not be empty or whitespace-only.")
    }
    query = args.query
  }
  if (type !== "image_to_image" && query === undefined) {
    return errorResult("query is required for text and text_to_image searches.")
  }

  let count = 10
  if (args.count !== undefined) {
    if (
      typeof args.count !== "number" ||
      !Number.isInteger(args.count) ||
      args.count < 1 ||
      args.count > 50
    ) {
      return errorResult("count must be an integer from 1 to 50.")
    }
    count = args.count
  }

  let needContent = false
  if (args.need_content !== undefined) {
    if (typeof args.need_content !== "boolean") {
      return errorResult("need_content must be a boolean.")
    }
    needContent = args.need_content
  }

  let oriQuestion: string | undefined
  if (args.ori_question !== undefined && args.ori_question !== null) {
    if (typeof args.ori_question !== "string" || !args.ori_question.trim()) {
      return errorResult(
        "ori_question must be a non-empty string when provided."
      )
    }
    if (args.ori_question.length > 10000) {
      return errorResult("ori_question must not exceed 10000 characters.")
    }
    oriQuestion = args.ori_question
  }

  let localization: string | undefined
  if (args.localization !== undefined) {
    if (typeof args.localization !== "string") {
      return errorResult("localization must be a string.")
    }
    localization = args.localization
  }

  const imageUrl = args.image_url
  const imageBase64 = args.image_base64
  const regionValue = args.region

  if (
    type !== "image_to_image" &&
    (imageUrl !== undefined ||
      imageBase64 !== undefined ||
      regionValue !== undefined)
  ) {
    return errorResult(
      "image_url, image_base64, and region are only valid when type is image_to_image."
    )
  }

  let image: Record<string, unknown> | undefined
  if (type === "image_to_image") {
    if ((imageUrl === undefined) === (imageBase64 === undefined)) {
      return errorResult(
        "image_to_image requires exactly one of image_url or image_base64."
      )
    }
    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string" || imageUrl.length > 8192) {
        return errorResult(
          "image_url must be a string of at most 8192 characters."
        )
      }
      if (!parseHttpUrl(imageUrl)) {
        return errorResult(
          "image_url must be a valid HTTP or HTTPS URL with a host and no embedded credentials."
        )
      }
      image = { url: imageUrl }
    } else {
      if (typeof imageBase64 !== "string" || !imageBase64.trim()) {
        return errorResult("image_base64 must be a non-empty Base64 string.")
      }
      if (/^data:/i.test(imageBase64.trim())) {
        return errorResult("image_base64 must not include a data: prefix.")
      }
      image = { base64: imageBase64.trim() }
    }

    if (regionValue !== undefined) {
      if (!isRecord(regionValue)) {
        return errorResult(
          "region must be an object with x_min, y_min, x_max, and y_max."
        )
      }
      const coords: Record<string, number> = {
        x_min: 0,
        y_min: 0,
        x_max: 1,
        y_max: 1
      }
      for (const key of ["x_min", "y_min", "x_max", "y_max"] as const) {
        const value = regionValue[key]
        if (value === undefined) continue
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1
        ) {
          return errorResult(`region.${key} must be a number from 0 to 1.`)
        }
        coords[key] = value
      }
      if (coords.x_max <= coords.x_min || coords.y_max <= coords.y_min) {
        return errorResult("region requires x_max > x_min and y_max > y_min.")
      }
      image.region = coords
    }
  }

  const body: Record<string, unknown> = {
    type,
    count,
    need_content: needContent
  }
  if (query !== undefined) body.query = query
  if (oriQuestion !== undefined) body.ori_question = oriQuestion
  if (localization !== undefined) body.localization = localization
  if (image !== undefined) body.image = image

  try {
    const response = await requestDeepSeek(
      SEARCH_ENDPOINT,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      },
      {
        apiKey: context.apiKey,
        signal: context.signal,
        timeoutMs: REQUEST_TIMEOUT_MS
      }
    )
    if (!response.ok) {
      return errorResult(
        `DeepSeek search failed. ${await describeHttpError(response)}`
      )
    }
    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      return errorResult("DeepSeek search returned an invalid JSON response.")
    }
    return formatSearchResult(payload, query)
  } catch (error) {
    if (isAbortError(error)) throw error
    return errorResult(
      error instanceof Error ? error.message : "DeepSeek search failed."
    )
  }
}

const SEARCH_TOOL: BuiltinTool = {
  name: "search",
  title: "Web Search",
  description:
    'Search the web or search for images with DeepSeek Search. Use type "text" for regular web search, "text_to_image" to find images described by text, and "image_to_image" to find images using an image URL or Base64 image. Results include titles, URLs, short snippets, long summaries, and optional page content.',
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        minLength: 1,
        maxLength: 10000,
        description:
          'Search query. Required for text and text_to_image searches; optional auxiliary text for image_to_image. Supports operators: site:, -site:, -word, "exact phrase", -"exact phrase", lang:, after:, before:.'
      },
      type: {
        type: "string",
        enum: ["text", "text_to_image", "image_to_image"],
        default: "text",
        description: "Search type. Defaults to text."
      },
      image_url: {
        type: "string",
        maxLength: 8192,
        description:
          "Query image URL for image_to_image search. Must be an HTTP or HTTPS URL. Provide exactly one of image_url or image_base64."
      },
      image_base64: {
        type: "string",
        description:
          "Query image as raw Base64 without a data: prefix for image_to_image search. Provide exactly one of image_url or image_base64."
      },
      region: {
        type: "object",
        description:
          "Optional crop region of the query image for image_to_image search, using relative coordinates from 0 to 1. Defaults to the whole image.",
        properties: {
          x_min: { type: "number", minimum: 0, maximum: 1, default: 0 },
          y_min: { type: "number", minimum: 0, maximum: 1, default: 0 },
          x_max: { type: "number", minimum: 0, maximum: 1, default: 1 },
          y_max: { type: "number", minimum: 0, maximum: 1, default: 1 }
        },
        additionalProperties: false
      },
      count: {
        type: "integer",
        minimum: 1,
        maximum: 50,
        default: 10,
        description:
          "Number of results to return, from 1 to 50. Defaults to 10."
      },
      ori_question: {
        type: "string",
        minLength: 1,
        maxLength: 10000,
        description:
          "The user's original question that triggered the search. Helps interpret search intent."
      },
      localization: {
        type: "string",
        description:
          "IP address used to prefer localized results. Usually omit."
      },
      need_content: {
        type: "boolean",
        default: false,
        description:
          "When true, include the full page content in each result. Defaults to false."
      }
    },
    additionalProperties: false
  },
  execute: executeSearch
}

async function executeFetch(
  args: Record<string, unknown>,
  context: BuiltinToolContext
): Promise<BuiltinToolResult> {
  if (typeof args.url !== "string" || !args.url.trim()) {
    return errorResult("url is required.")
  }
  const url = args.url
  if (url.length > 8192) {
    return errorResult("url must not exceed 8192 characters.")
  }
  if (!parseHttpUrl(url)) {
    return errorResult(
      "url must be a valid HTTP or HTTPS URL with a host and no embedded credentials."
    )
  }

  try {
    const response = await requestDeepSeek(
      FETCH_ENDPOINT,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      },
      {
        apiKey: context.apiKey,
        signal: context.signal,
        timeoutMs: REQUEST_TIMEOUT_MS
      }
    )
    if (!response.ok) {
      return errorResult(
        `DeepSeek fetch failed. ${await describeHttpError(response)}`
      )
    }
    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      return errorResult("DeepSeek fetch returned an invalid JSON response.")
    }
    if (!isRecord(payload) || typeof payload.content !== "string") {
      return errorResult("DeepSeek fetch returned an unexpected response.")
    }
    const title = asString(payload.title)
    const content = payload.content.trim()
    return {
      text: `Title: ${title || "(untitled)"}\nURL: ${url}\n\n${
        content || "(No readable content was extracted from this page.)"
      }`
    }
  } catch (error) {
    if (isAbortError(error)) throw error
    return errorResult(
      error instanceof Error ? error.message : "DeepSeek fetch failed."
    )
  }
}

const FETCH_TOOL: BuiltinTool = {
  name: "fetch",
  title: "Web Fetch",
  description:
    "Fetch a single web page and return its title and main content as Markdown. Use this to read the full content of a page found via search or linked by the user.",
  inputSchema: {
    type: "object",
    properties: {
      url: {
        type: "string",
        minLength: 1,
        maxLength: 8192,
        description:
          "HTTP or HTTPS URL of the web page to fetch. Must include a host and must not contain credentials."
      }
    },
    required: ["url"],
    additionalProperties: false
  },
  execute: executeFetch
}

const OCR_PURPOSES = new Set(["text_recognition", "rich_layout_recognition"])

function decodeBase64File(base64: string): Uint8Array | null {
  let raw = base64.trim()
  const dataUrlMatch = /^data:[^,]*;base64,/i.exec(raw)
  if (dataUrlMatch) raw = raw.slice(dataUrlMatch[0].length)
  raw = raw.replace(/\s+/g, "")
  if (!raw) return null
  try {
    const binary = atob(raw)
    const bytes = new Uint8Array(binary.length)
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index)
    }
    return bytes
  } catch {
    return null
  }
}

function formatOcrResult(payload: JsonObject): BuiltinToolResult {
  const pages = Array.isArray(payload.pages) ? payload.pages : []
  const purpose = asString(payload.purpose)
  const id = asString(payload.id)
  const lines: string[] = [
    `OCR result: ${pages.length} page(s)${
      purpose ? ` · purpose: ${purpose}` : ""
    }`
  ]
  if (id) lines.push(`ID: ${id}`)
  if (pages.length === 0) {
    return errorResult(`${lines.join("\n")}\nNo pages were returned.`)
  }

  pages.forEach((page, pageIndex) => {
    if (!isRecord(page)) return
    const pageNumber =
      typeof page.index === "number" ? page.index + 1 : pageIndex + 1
    lines.push("", `--- Page ${pageNumber} ---`)
    const text = asString(page.text)
    lines.push(text.trim() ? text : "(no text recognized)")
    if (page.finish_reason === "length") {
      lines.push(
        "[Warning: this page reached the output limit and may be incomplete.]"
      )
    }
  })

  if (
    isRecord(payload.usage) &&
    typeof payload.usage.total_tokens === "number"
  ) {
    lines.push(
      "",
      `Usage (reference only): ${payload.usage.total_tokens} tokens`
    )
  }
  return { text: lines.join("\n") }
}

async function executeOcr(
  args: Record<string, unknown>,
  context: BuiltinToolContext
): Promise<BuiltinToolResult> {
  const purposeValue =
    args.purpose === undefined ? "text_recognition" : args.purpose
  if (typeof purposeValue !== "string" || !OCR_PURPOSES.has(purposeValue)) {
    return errorResult(
      "purpose must be text_recognition or rich_layout_recognition."
    )
  }
  const purpose = purposeValue

  if (args.filename !== undefined && typeof args.filename !== "string") {
    return errorResult("filename must be a string.")
  }
  let filename = typeof args.filename === "string" ? args.filename.trim() : ""

  const fileUrl = args.file_url
  const fileBase64 = args.file_base64
  if ((fileUrl === undefined) === (fileBase64 === undefined)) {
    return errorResult("Provide exactly one of file_url or file_base64.")
  }

  let file: File
  if (fileUrl !== undefined) {
    if (typeof fileUrl !== "string" || fileUrl.length > 8192) {
      return errorResult(
        "file_url must be a string of at most 8192 characters."
      )
    }
    let parsedUrl: URL
    try {
      parsedUrl = new URL(fileUrl)
    } catch {
      return errorResult("file_url must be a valid HTTPS URL.")
    }
    if (
      parsedUrl.protocol !== "https:" ||
      !parsedUrl.hostname ||
      parsedUrl.username ||
      parsedUrl.password
    ) {
      return errorResult(
        "file_url must be a valid HTTPS URL with a host and no embedded credentials."
      )
    }
    if (!filename) {
      const segment = parsedUrl.pathname.split("/").filter(Boolean).pop() || ""
      try {
        filename = decodeURIComponent(segment)
      } catch {
        filename = segment
      }
    }
    if (!filename) {
      return errorResult(
        "filename is required when the file_url path does not include a file name."
      )
    }

    let fileResponse: Response
    try {
      fileResponse = await fetchWithTimeout(
        fileUrl,
        { method: "GET" },
        { signal: context.signal, timeoutMs: REQUEST_TIMEOUT_MS }
      )
    } catch (error) {
      if (isAbortError(error)) throw error
      return errorResult(
        error instanceof Error
          ? `Failed to download file_url. ${error.message}`
          : "Failed to download file_url."
      )
    }
    if (!fileResponse.ok) {
      return errorResult(
        `Failed to download file_url (HTTP ${fileResponse.status}).`
      )
    }
    const blob = await fileResponse.blob().catch(() => null)
    if (!blob) return errorResult("Failed to download file_url.")
    if (blob.size === 0) return errorResult("The downloaded file is empty.")
    if (blob.size > MAX_OCR_FILE_BYTES) {
      return errorResult("The file exceeds the 100 MiB OCR limit.")
    }
    file = new File([blob], filename, {
      type: blob.type || "application/octet-stream"
    })
  } else {
    if (typeof fileBase64 !== "string" || !fileBase64.trim()) {
      return errorResult("file_base64 must be a non-empty Base64 string.")
    }
    if (!filename) {
      return errorResult(
        "filename (including extension) is required when using file_base64."
      )
    }
    const bytes = decodeBase64File(fileBase64)
    if (!bytes || bytes.length === 0) {
      return errorResult("file_base64 is not valid Base64.")
    }
    if (bytes.length > MAX_OCR_FILE_BYTES) {
      return errorResult("The file exceeds the 100 MiB OCR limit.")
    }
    file = new File([bytes], filename)
  }

  const form = new FormData()
  form.append("purpose", purpose)
  form.append("file", file, filename)

  try {
    const response = await requestDeepSeek(
      OCR_ENDPOINT,
      { method: "POST", body: form },
      {
        apiKey: context.apiKey,
        signal: context.signal,
        timeoutMs: OCR_TIMEOUT_MS
      }
    )
    if (!response.ok) {
      return errorResult(
        `DeepSeek OCR failed. ${await describeHttpError(response)}`
      )
    }
    const text = await response.text().catch(() => "")
    if (!text.trim()) {
      return errorResult("DeepSeek OCR returned an empty response.")
    }
    let payload: unknown
    try {
      payload = JSON.parse(text.trim())
    } catch {
      return errorResult("DeepSeek OCR returned an invalid JSON response.")
    }
    if (!isRecord(payload)) {
      return errorResult("DeepSeek OCR returned an unexpected response.")
    }
    if (isRecord(payload.error)) {
      const message =
        typeof payload.error.message === "string"
          ? payload.error.message
          : "Unknown OCR error."
      return errorResult(`DeepSeek OCR failed: ${message}`)
    }
    return formatOcrResult(payload)
  } catch (error) {
    if (isAbortError(error)) throw error
    return errorResult(
      error instanceof Error ? error.message : "DeepSeek OCR failed."
    )
  }
}

const OCR_TOOL: BuiltinTool = {
  name: "ocr",
  title: "OCR",
  description:
    "Run OCR on a PDF, Word, PowerPoint document, or image and return recognized text per page. Provide the file either as an HTTPS file_url or as Base64 file_base64. Files up to 100 MiB and 1,000 pages are supported.",
  inputSchema: {
    type: "object",
    properties: {
      file_url: {
        type: "string",
        maxLength: 8192,
        description:
          "HTTPS URL of the document or image to recognize. Provide exactly one of file_url or file_base64."
      },
      file_base64: {
        type: "string",
        description:
          "File content as Base64. A data: URL prefix is allowed and stripped. Provide exactly one of file_url or file_base64."
      },
      filename: {
        type: "string",
        description:
          "File name including extension, for example document.pdf or scan.png. Required with file_base64; inferred from file_url when omitted."
      },
      purpose: {
        type: "string",
        enum: ["text_recognition", "rich_layout_recognition"],
        default: "text_recognition",
        description:
          "text_recognition extracts text from image-free Word and PowerPoint files directly and recognizes other files page by page. rich_layout_recognition recognizes every file page by page with layout markers. Defaults to text_recognition."
      }
    },
    additionalProperties: false
  },
  execute: executeOcr
}

async function verifyDeepSeekKey(
  apiKey: string,
  signal?: AbortSignal
): Promise<void> {
  try {
    const response = await requestDeepSeek(
      MODELS_ENDPOINT,
      { method: "GET" },
      { apiKey, signal, timeoutMs: VERIFY_TIMEOUT_MS }
    )
    if (!response.ok) {
      throw new McpError(await describeHttpError(response))
    }
    await response.text().catch(() => "")
  } catch (error) {
    if (isAbortError(error)) throw error
    if (error instanceof McpError) throw error
    throw new McpError(
      error instanceof Error ? error.message : "DeepSeek API request failed."
    )
  }
}

export const deepseekToolsProvider: BuiltinProvider = {
  id: "deepseek-tools",
  name: "DeepSeek Tools",
  endpoint: `${API_BASE}/v1/tools`,
  docsUrl: "https://api-docs.deepseek.com/api/search/",
  apiKeyUrl: "https://platform.deepseek.com/api_keys",
  requiresApiKey: true,
  apiKeyLabelKey: "mcp.deepseekToolsApiKeyLabel",
  apiKeyHelpKey: "mcp.deepseekToolsHelp",
  apiKeyPlaceholderKey: "mcp.deepseekToolsKeyPlaceholder",
  apiKeyRequiredKey: "validation.deepseekToolsKeyRequired",
  docsLabelKey: "mcp.deepseekToolsDocs",
  tools: [SEARCH_TOOL, FETCH_TOOL, OCR_TOOL],
  verify: verifyDeepSeekKey
}
