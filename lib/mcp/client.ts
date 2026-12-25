import {
  buildMcpRequestHeaders,
  buildMcpRequestUrl
} from "@/lib/mcp/servers"
import {
  MCP_LEGACY_VERSIONS,
  MCP_PROTOCOL_2026,
  McpError,
  type LegacyMcpVersion,
  type McpHeaderPath,
  type McpServerConfig,
  type McpTool,
  type McpToolCallResult,
  type ModernMcpVersion,
  type SupportedMcpVersion
} from "@/lib/mcp/types"

const MODERN_ERROR_CODES = new Set([-32020, -32021, -32022])
const HEADER_NAME_PATTERN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/
const DEFAULT_TIMEOUT_MS = 15_000
const TOOL_CALL_TIMEOUT_MS = 60_000
const TOOL_RESULT_LIMIT = 16_000
const MAX_TOOL_PAGES = 10
const DEFAULT_TOOLS_TTL_MS = 5 * 60_000

let nextRequestId = 1

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function getClientInfo() {
  let version = "0.0.0"
  try {
    if (typeof chrome !== "undefined" && chrome.runtime?.getManifest) {
      version = chrome.runtime.getManifest().version
    }
  } catch {
    // Fall back to a static version outside extension pages.
  }
  return { name: "Sidepanel Agent", version }
}

function isLegacyVersion(value: unknown): value is LegacyMcpVersion {
  return (
    typeof value === "string" &&
    (MCP_LEGACY_VERSIONS as readonly string[]).includes(value)
  )
}

function pickLegacyVersion(supported?: string[]): LegacyMcpVersion | null {
  for (const version of MCP_LEGACY_VERSIONS) {
    if (!supported || supported.includes(version)) return version
  }
  return null
}

function createAbortError() {
  return new DOMException("The operation was aborted.", "AbortError")
}

function createTimedSignal(parent: AbortSignal | undefined, timeoutMs: number) {
  const controller = new AbortController()
  let timedOut = false

  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  const onAbort = () => controller.abort()
  if (parent) {
    if (parent.aborted) controller.abort()
    else parent.addEventListener("abort", onAbort, { once: true })
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timer)
      parent?.removeEventListener("abort", onAbort)
    }
  }
}

function createJsonRpcError(
  error: Record<string, unknown>,
  status?: number
): McpError {
  const code = typeof error.code === "number" ? error.code : undefined
  const data = isRecord(error.data) ? error.data : undefined
  const supportedVersions = Array.isArray(data?.supported)
    ? data.supported.filter(
        (version): version is string => typeof version === "string"
      )
    : undefined
  const message =
    typeof error.message === "string" && error.message.trim()
      ? error.message.trim()
      : "MCP JSON-RPC error."

  return new McpError(message, {
    code,
    status,
    modernJsonRpc:
      (code !== undefined && MODERN_ERROR_CODES.has(code)) ||
      supportedVersions !== undefined,
    supportedVersions
  })
}

function createHttpError(status: number, body: string): McpError {
  let parsed: unknown = null
  if (body.trim()) {
    try {
      parsed = JSON.parse(body)
    } catch {
      parsed = null
    }
  }

  if (isRecord(parsed) && isRecord(parsed.error)) {
    return createJsonRpcError(parsed.error, status)
  }

  if (isRecord(parsed)) {
    const message =
      typeof parsed.message === "string"
        ? parsed.message
        : typeof parsed.error === "string"
          ? parsed.error
          : ""
    if (message) {
      return new McpError(`MCP server returned HTTP ${status}: ${message}`, {
        status
      })
    }
  }

  return new McpError(`MCP server returned HTTP ${status}.`, { status })
}

function encodeHeaderValue(value: string): string {
  let needsEncoding =
    value !== value.trim() ||
    (value.startsWith("=?base64?") && value.endsWith("?="))

  for (const char of value) {
    const code = char.codePointAt(0) || 0
    if (code < 0x20 || code > 0x7e) {
      needsEncoding = true
      break
    }
  }
  if (!needsEncoding) return value

  const bytes = new TextEncoder().encode(value)
  let binary = ""
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return `=?base64?${btoa(binary)}?=`
}

interface RpcOutcome {
  result: unknown
  headers: Headers
  status: number
}

interface RpcRequestOptions {
  method: string
  params?: Record<string, unknown>
  notification?: boolean
  extraHeaders?: Record<string, string>
  signal?: AbortSignal
  timeoutMs?: number
}

function processJsonRpcPayload(
  payload: unknown,
  expectedId: number
): { done: true; result: unknown } | { done: false } {
  const messages = Array.isArray(payload) ? payload : [payload]

  for (const message of messages) {
    if (!isRecord(message)) continue

    if (typeof message.method === "string") {
      if (message.id !== undefined && message.id !== null) {
        throw new McpError(
          "MCP server-initiated requests are not supported by this client."
        )
      }
      continue
    }

    if (message.id !== expectedId) continue

    if (isRecord(message.error)) {
      throw createJsonRpcError(message.error)
    }
    if ("result" in message) {
      return { done: true, result: message.result }
    }
    throw new McpError("MCP server returned an invalid JSON-RPC response.")
  }

  return { done: false }
}

async function readSseResponse(
  response: Response,
  expectedId: number
): Promise<unknown> {
  if (!response.body) {
    throw new McpError("MCP server returned an empty SSE response.")
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let eventData: string[] = []
  let result: unknown
  let found = false

  const handleEvent = () => {
    if (eventData.length === 0) return
    const data = eventData.join("\n")
    eventData = []
    if (!data.trim() || data.trim() === "[DONE]") return

    let parsed: unknown
    try {
      parsed = JSON.parse(data)
    } catch {
      throw new McpError("MCP server sent invalid JSON in an SSE event.")
    }

    const outcome = processJsonRpcPayload(parsed, expectedId)
    if (outcome.done) {
      found = true
      result = outcome.result
    }
  }

  const handleLine = (line: string) => {
    if (line === "") {
      handleEvent()
      return
    }
    if (line.startsWith(":")) return

    const colon = line.indexOf(":")
    const field = colon === -1 ? line : line.slice(0, colon)
    let value = colon === -1 ? "" : line.slice(colon + 1)
    if (value.startsWith(" ")) value = value.slice(1)
    if (field === "data") eventData.push(value)
  }

  try {
    while (!found) {
      const { value, done } = await reader.read()
      if (value) {
        buffer += decoder.decode(value, { stream: true })
        let newlineIndex = buffer.indexOf("\n")
        while (!found && newlineIndex !== -1) {
          let line = buffer.slice(0, newlineIndex)
          buffer = buffer.slice(newlineIndex + 1)
          if (line.endsWith("\r")) line = line.slice(0, -1)
          handleLine(line)
          newlineIndex = buffer.indexOf("\n")
        }
      }

      if (done) {
        buffer += decoder.decode()
        if (!found && buffer.trim()) {
          handleLine(buffer.replace(/\r$/, ""))
        }
        if (!found) handleEvent()
        break
      }
    }
  } finally {
    reader.cancel().catch(() => {})
  }

  if (!found) {
    throw new McpError("MCP SSE stream ended without a JSON-RPC response.")
  }
  return result
}

async function postJsonRpc(
  config: McpServerConfig,
  options: RpcRequestOptions
): Promise<RpcOutcome> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timed = createTimedSignal(options.signal, timeoutMs)
  const id = nextRequestId++
  const body: Record<string, unknown> = {
    jsonrpc: "2.0",
    method: options.method,
    ...(options.params ? { params: options.params } : {}),
    ...(options.notification ? {} : { id })
  }

  try {
    const headers = new Headers(buildMcpRequestHeaders(config))
    headers.set("Content-Type", "application/json")
    headers.set("Accept", "application/json, text/event-stream")
    for (const [name, value] of Object.entries(options.extraHeaders || {})) {
      headers.set(name, value)
    }

    const response = await fetch(buildMcpRequestUrl(config), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: timed.signal
    })

    if (!response.ok) {
      const text = await response.text().catch(() => "")
      throw createHttpError(response.status, text)
    }

    if (options.notification) {
      await response.text().catch(() => "")
      return { result: undefined, headers: response.headers, status: response.status }
    }

    const contentType = response.headers.get("content-type")?.toLowerCase() || ""
    if (contentType.includes("text/event-stream")) {
      const result = await readSseResponse(response, id)
      return { result, headers: response.headers, status: response.status }
    }

    const text = await response.text()
    if (!text.trim()) {
      throw new McpError("MCP server returned an empty response.")
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new McpError("MCP server returned an invalid JSON response.")
    }

    const outcome = processJsonRpcPayload(parsed, id)
    if (!outcome.done) {
      throw new McpError("MCP server returned a response with a mismatched ID.")
    }
    return { result: outcome.result, headers: response.headers, status: response.status }
  } catch (error) {
    if (options.signal?.aborted) throw createAbortError()
    if (timed.didTimeout()) throw new McpError("MCP request timed out.")
    if (error instanceof McpError) throw error
    if (error instanceof DOMException && error.name === "AbortError") {
      throw createAbortError()
    }
    throw new McpError(
      error instanceof Error
        ? `MCP request failed: ${error.message}`
        : "MCP request failed."
    )
  } finally {
    timed.cleanup()
  }
}

interface McpHeaderScanState {
  valid: boolean
  paths: McpHeaderPath[]
  names: Set<string>
}

function scanMcpSchema(
  node: unknown,
  path: string[],
  chainActive: boolean,
  isRoot: boolean,
  state: McpHeaderScanState
) {
  if (!isRecord(node)) return

  if ("x-mcp-header" in node) {
    const headerName = node["x-mcp-header"]
    const type = node.type
    if (
      !chainActive ||
      typeof headerName !== "string" ||
      !headerName ||
      !HEADER_NAME_PATTERN.test(headerName) ||
      !(type === "string" || type === "integer" || type === "boolean")
    ) {
      state.valid = false
    } else {
      const lower = headerName.toLowerCase()
      if (state.names.has(lower)) {
        state.valid = false
      } else {
        state.names.add(lower)
        state.paths.push({ path: [...path], headerName })
      }
    }
  }

  for (const [key, value] of Object.entries(node)) {
    if (key === "x-mcp-header") continue

    if (
      key === "properties" &&
      isRecord(value) &&
      !Array.isArray(value)
    ) {
      const childChainActive = isRoot ? true : chainActive
      for (const [propertyName, propertySchema] of Object.entries(value)) {
        scanMcpSchema(
          propertySchema,
          [...path, propertyName],
          childChainActive,
          false,
          state
        )
      }
      continue
    }

    if (Array.isArray(value)) {
      value.forEach((item) =>
        scanMcpSchema(item, [], false, false, state)
      )
    } else if (isRecord(value)) {
      scanMcpSchema(value, [], false, false, state)
    }
  }
}

function validateToolHeaders(schema: Record<string, unknown>) {
  const state: McpHeaderScanState = {
    valid: true,
    paths: [],
    names: new Set()
  }
  scanMcpSchema(schema, [], false, true, state)
  return state
}

function parseToolDefinition(
  raw: unknown,
  serverId: string,
  modern: boolean
): McpTool | null {
  if (!isRecord(raw) || typeof raw.name !== "string" || !raw.name) {
    return null
  }

  const inputSchema = isRecord(raw.inputSchema)
    ? raw.inputSchema
    : { type: "object" }

  let mcpHeaderPaths: McpHeaderPath[] | undefined
  if (modern) {
    const scan = validateToolHeaders(inputSchema)
    if (!scan.valid) {
      console.warn(`Excluded MCP tool ${raw.name}: invalid x-mcp-header schema.`)
      return null
    }
    if (scan.paths.length > 0) mcpHeaderPaths = scan.paths
  }

  return {
    serverId,
    name: raw.name,
    ...(typeof raw.title === "string" ? { title: raw.title } : {}),
    ...(typeof raw.description === "string"
      ? { description: raw.description }
      : {}),
    inputSchema,
    ...(isRecord(raw.outputSchema) ? { outputSchema: raw.outputSchema } : {}),
    ...(isRecord(raw.annotations) ? { annotations: raw.annotations } : {}),
    ...(mcpHeaderPaths ? { mcpHeaderPaths } : {})
  }
}

function getArgumentAtPath(args: Record<string, unknown>, path: string[]) {
  let current: unknown = args
  for (const key of path) {
    if (!isRecord(current) || !(key in current)) return undefined
    current = current[key]
  }
  return current
}

function stringifyUnknown(value: unknown) {
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function normalizeToolResult(
  result: Record<string, unknown>
): McpToolCallResult {
  const pieces: string[] = []

  if (Array.isArray(result.content)) {
    for (const block of result.content) {
      if (!isRecord(block)) continue
      if (block.type === "text" && typeof block.text === "string") {
        pieces.push(block.text)
      } else if (block.type === "resource" && isRecord(block.resource)) {
        const resource = block.resource
        if (typeof resource.text === "string") {
          pieces.push(resource.text)
        } else if (typeof resource.uri === "string") {
          pieces.push(`[resource: ${resource.uri}]`)
        }
      } else if (block.type === "resource_link") {
        const parts = [
          typeof block.name === "string" ? block.name : "resource link",
          typeof block.uri === "string" ? block.uri : "",
          typeof block.description === "string" ? block.description : ""
        ].filter(Boolean)
        pieces.push(parts.join(" - "))
      } else if (block.type === "image" || block.type === "audio") {
        pieces.push(
          `[${block.type} content${typeof block.mimeType === "string" ? `: ${block.mimeType}` : ""}]`
        )
      } else {
        pieces.push(stringifyUnknown(block))
      }
    }
  }

  if (result.structuredContent !== undefined) {
    pieces.push(JSON.stringify(result.structuredContent, null, 2))
  }

  let text = pieces.join("\n").trim()
  if (!text) text = "(MCP tool returned an empty result)"
  if (text.length > TOOL_RESULT_LIMIT) {
    text = `${text.slice(0, TOOL_RESULT_LIMIT)}\n...[truncated]`
  }

  return {
    text,
    isError: result.isError === true,
    ...(result.structuredContent !== undefined
      ? { structuredContent: result.structuredContent }
      : {})
  }
}

type ConnectionMode =
  | { era: "modern"; version: ModernMcpVersion }
  | { era: "legacy"; version: LegacyMcpVersion; sessionId?: string }

export class McpClient {
  private config: McpServerConfig
  private mode?: ConnectionMode
  private toolsCache?: { tools: McpTool[]; expiresAt: number }

  constructor(config: McpServerConfig) {
    this.config = config
  }

  get protocolVersion(): SupportedMcpVersion | undefined {
    return this.mode?.version
  }

  private async sendModernRequest(
    version: ModernMcpVersion,
    method: string,
    params: Record<string, unknown>,
    options?: {
      signal?: AbortSignal
      timeoutMs?: number
      extraHeaders?: Record<string, string>
    }
  ): Promise<RpcOutcome> {
    const bodyParams = {
      ...params,
      _meta: {
        "io.modelcontextprotocol/protocolVersion": version,
        "io.modelcontextprotocol/clientInfo": getClientInfo(),
        "io.modelcontextprotocol/clientCapabilities": {}
      }
    }

    const headers: Record<string, string> = {
      ...(options?.extraHeaders || {}),
      "MCP-Protocol-Version": version,
      "Mcp-Method": method
    }

    if (method === "tools/call" && typeof params.name === "string") {
      headers["Mcp-Name"] = encodeHeaderValue(params.name)
    }

    return postJsonRpc(this.config, {
      method,
      params: bodyParams,
      extraHeaders: headers,
      signal: options?.signal,
      timeoutMs: options?.timeoutMs
    })
  }

  private legacyHeaders(mode: Extract<ConnectionMode, { era: "legacy" }>) {
    const headers: Record<string, string> = {}
    if (mode.sessionId) headers["Mcp-Session-Id"] = mode.sessionId
    if (mode.version !== "2025-03-26") {
      headers["MCP-Protocol-Version"] = mode.version
    }
    return headers
  }

  private async sendLegacyRequest(
    mode: Extract<ConnectionMode, { era: "legacy" }>,
    method: string,
    params: Record<string, unknown> | undefined,
    options?: {
      notification?: boolean
      signal?: AbortSignal
      timeoutMs?: number
      includeProtocolHeaders?: boolean
    }
  ) {
    return postJsonRpc(this.config, {
      method,
      params,
      notification: options?.notification,
      extraHeaders:
        options?.includeProtocolHeaders === false
          ? {}
          : this.legacyHeaders(mode),
      signal: options?.signal,
      timeoutMs: options?.timeoutMs
    })
  }

  private completeResult(result: unknown): Record<string, unknown> {
    if (!isRecord(result)) {
      throw new McpError("MCP server returned an invalid result object.")
    }

    const resultType = result.resultType
    if (resultType !== undefined && resultType !== "complete") {
      if (resultType === "input_required") {
        throw new McpError(
          "MCP server requested additional client input (MRTR), which is not supported."
        )
      }
      throw new McpError(`MCP server returned unsupported result type: ${String(resultType)}.`)
    }
    return result
  }

  private async connectLegacy(
    preferredVersion: LegacyMcpVersion | null,
    signal?: AbortSignal
  ) {
    let version = preferredVersion || pickLegacyVersion() || "2025-11-25"

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const init = await postJsonRpc(this.config, {
          method: "initialize",
          params: {
            protocolVersion: version,
            capabilities: {},
            clientInfo: getClientInfo()
          },
          signal,
          timeoutMs: DEFAULT_TIMEOUT_MS
        })
        const result = this.completeResult(init.result)
        const negotiated = result.protocolVersion
        if (!isLegacyVersion(negotiated)) {
          throw new McpError(
            `MCP server selected an unsupported protocol version: ${String(negotiated)}.`
          )
        }

        const sessionId = init.headers.get("mcp-session-id") || undefined
        const mode: Extract<ConnectionMode, { era: "legacy" }> = {
          era: "legacy",
          version: negotiated,
          ...(sessionId ? { sessionId } : {})
        }
        this.mode = mode

        try {
          await this.sendLegacyRequest(
            mode,
            "notifications/initialized",
            undefined,
            { notification: true, signal, timeoutMs: DEFAULT_TIMEOUT_MS }
          )
        } catch (error) {
          this.mode = undefined
          throw error
        }
        return
      } catch (error) {
        if (
          attempt === 0 &&
          error instanceof McpError &&
          error.supportedVersions
        ) {
          const next = pickLegacyVersion(error.supportedVersions)
          if (next && next !== version) {
            version = next
            continue
          }
        }
        throw error
      }
    }
  }

  async connect(signal?: AbortSignal): Promise<SupportedMcpVersion> {
    if (this.mode) return this.mode.version

    let discoverError: McpError | null = null
    try {
      const discover = await this.sendModernRequest(
        MCP_PROTOCOL_2026,
        "server/discover",
        {},
        { signal, timeoutMs: DEFAULT_TIMEOUT_MS }
      )
      const result = this.completeResult(discover.result)
      const supported = Array.isArray(result.supportedVersions)
        ? result.supportedVersions.filter(
            (item): item is string => typeof item === "string"
          )
        : []

      if (!supported.includes(MCP_PROTOCOL_2026)) {
        const legacy = pickLegacyVersion(supported)
        if (legacy) {
          await this.connectLegacy(legacy, signal)
          return this.mode!.version
        }
        throw new McpError(
          "MCP server does not advertise a supported protocol version."
        )
      }

      this.mode = { era: "modern", version: MCP_PROTOCOL_2026 }
      return this.mode.version
    } catch (error) {
      if (!(error instanceof McpError)) throw error
      discoverError = error
    }

    if (discoverError.status === 401 || discoverError.status === 403) {
      throw discoverError
    }

    if (discoverError.status === 404) {
      await this.connectLegacy(null, signal)
      return this.mode!.version
    }

    if (discoverError.modernJsonRpc) {
      if (discoverError.code === -32022 && discoverError.supportedVersions) {
        if (discoverError.supportedVersions.includes(MCP_PROTOCOL_2026)) {
          const retry = await this.sendModernRequest(
            MCP_PROTOCOL_2026,
            "server/discover",
            {},
            { signal, timeoutMs: DEFAULT_TIMEOUT_MS }
          )
          const result = this.completeResult(retry.result)
          const supported = Array.isArray(result.supportedVersions)
            ? result.supportedVersions
            : []
          if (supported.includes(MCP_PROTOCOL_2026)) {
            this.mode = { era: "modern", version: MCP_PROTOCOL_2026 }
            return this.mode.version
          }
        }

        const legacy = pickLegacyVersion(discoverError.supportedVersions)
        if (legacy) {
          await this.connectLegacy(legacy, signal)
          return this.mode!.version
        }
      }
      throw discoverError
    }

    if (
      discoverError.status === 400 ||
      discoverError.code === -32601
    ) {
      await this.connectLegacy(null, signal)
      return this.mode!.version
    }

    throw discoverError
  }

  private async ensureConnected(signal?: AbortSignal) {
    if (!this.mode) await this.connect(signal)
  }

  private async requestInMode(
    method: string,
    params: Record<string, unknown>,
    options?: {
      signal?: AbortSignal
      timeoutMs?: number
      extraHeaders?: Record<string, string>
    }
  ): Promise<RpcOutcome> {
    await this.ensureConnected(options?.signal)
    if (!this.mode) throw new McpError("MCP client is not connected.")

    if (this.mode.era === "modern") {
      return this.sendModernRequest(this.mode.version, method, params, options)
    }

    const currentMode = this.mode
    try {
      return await this.sendLegacyRequest(currentMode, method, params, options)
    } catch (error) {
      if (
        error instanceof McpError &&
        error.status === 404 &&
        currentMode.sessionId
      ) {
        this.mode = undefined
        await this.connectLegacy(currentMode.version, options?.signal)
        const refreshedMode = this.mode
        if (!refreshedMode || refreshedMode.era !== "legacy") {
          throw error
        }
        return this.sendLegacyRequest(refreshedMode, method, params, options)
      }
      throw error
    }
  }

  async listTools(
    signal?: AbortSignal,
    options?: { force?: boolean }
  ): Promise<McpTool[]> {
    await this.ensureConnected(signal)
    if (!this.mode) throw new McpError("MCP client is not connected.")

    if (
      !options?.force &&
      this.toolsCache &&
      Date.now() < this.toolsCache.expiresAt
    ) {
      return this.toolsCache.tools
    }

    const modern = this.mode.era === "modern"
    const tools: McpTool[] = []
    const seen = new Set<string>()
    let cursor: string | undefined
    let ttlMs: number | undefined

    for (let page = 0; page < MAX_TOOL_PAGES; page += 1) {
      const params: Record<string, unknown> = cursor ? { cursor } : {}
      const response = await this.requestInMode("tools/list", params, {
        signal,
        timeoutMs: DEFAULT_TIMEOUT_MS
      })
      const result = this.completeResult(response.result)

      if (modern && typeof result.ttlMs === "number") {
        ttlMs = result.ttlMs
      }

      if (Array.isArray(result.tools)) {
        for (const rawTool of result.tools) {
          const tool = parseToolDefinition(rawTool, this.config.id, modern)
          if (!tool) continue
          if (seen.has(tool.name)) {
            console.warn(`Ignored duplicate MCP tool name: ${tool.name}`)
            continue
          }
          seen.add(tool.name)
          tools.push(tool)
        }
      }

      if (typeof result.nextCursor === "string" && result.nextCursor) {
        cursor = result.nextCursor
      } else {
        cursor = undefined
        break
      }

      if (page === MAX_TOOL_PAGES - 1) {
        throw new McpError("MCP tools/list exceeded the pagination limit.")
      }
    }

    const cacheMs =
      modern && ttlMs !== undefined
        ? Math.min(Math.max(ttlMs, 0), DEFAULT_TOOLS_TTL_MS)
        : DEFAULT_TOOLS_TTL_MS
    this.toolsCache = {
      tools,
      expiresAt: Date.now() + cacheMs
    }
    return tools
  }

  async callTool(
    name: string,
    args: Record<string, unknown>,
    signal?: AbortSignal
  ): Promise<McpToolCallResult> {
    await this.ensureConnected(signal)
    if (!this.mode) throw new McpError("MCP client is not connected.")
    const modern = this.mode.era === "modern"

    let tool = this.toolsCache?.tools.find((item) => item.name === name)
    if (!tool) {
      const tools = await this.listTools(signal)
      tool = tools.find((item) => item.name === name)
    }
    if (!tool) throw new McpError(`Unknown MCP tool: ${name}`)

    const extraHeaders: Record<string, string> = {}
    if (modern && tool.mcpHeaderPaths) {
      for (const item of tool.mcpHeaderPaths) {
        const value = getArgumentAtPath(args, item.path)
        if (value === undefined || value === null) continue
        if (
          typeof value !== "string" &&
          typeof value !== "number" &&
          typeof value !== "boolean"
        ) {
          throw new McpError(
            `Invalid value for MCP header parameter on ${name}.`
          )
        }
        if (typeof value === "number" && !Number.isInteger(value)) {
          throw new McpError(
            `Invalid value for MCP header parameter on ${name}.`
          )
        }
        extraHeaders[`Mcp-Param-${item.headerName}`] = encodeHeaderValue(
          String(value)
        )
      }
    }

    const response = await this.requestInMode(
      "tools/call",
      { name, arguments: args },
      {
        signal,
        timeoutMs: TOOL_CALL_TIMEOUT_MS,
        extraHeaders
      }
    )
    return normalizeToolResult(this.completeResult(response.result))
  }

  async close(): Promise<void> {
    const mode = this.mode
    this.mode = undefined
    this.toolsCache = undefined

    if (!mode || mode.era !== "legacy" || !mode.sessionId) return

    const timed = createTimedSignal(undefined, 5_000)
    try {
      const headers = new Headers(buildMcpRequestHeaders(this.config))
      const legacyHeaders = this.legacyHeaders(mode)
      for (const [name, value] of Object.entries(legacyHeaders)) {
        headers.set(name, value)
      }
      await fetch(buildMcpRequestUrl(this.config), {
        method: "DELETE",
        headers,
        signal: timed.signal
      })
    } catch {
      // Session termination is best effort.
    } finally {
      timed.cleanup()
    }
  }
}
