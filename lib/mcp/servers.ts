import {
  McpError,
  type BuiltinTavilyConfig,
  type KeyValueEntry,
  type McpServerConfig,
  type McpSettings,
  type RemoteMcpConfig
} from "@/lib/mcp/types"

export const TAVILY_MCP_URL = "https://mcp.tavily.com/mcp/"
export const TAVILY_DOCS_URL = "https://docs.tavily.com"
export const TAVILY_API_KEY_URL = "https://app.tavily.com"

export const RESERVED_MCP_HEADERS = new Set(
  [
    "accept",
    "content-type",
    "mcp-protocol-version",
    "mcp-session-id",
    "mcp-method",
    "mcp-name"
  ].map((name) => name.toLowerCase())
)

const HEADER_NAME_PATTERN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/

export function createMcpServerId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `mcp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function createDefaultTavilyConfig(
  legacyApiKey = ""
): BuiltinTavilyConfig {
  return {
    id: "tavily",
    kind: "builtin-tavily",
    enabled: false,
    apiKey: legacyApiKey
  }
}

export function createDefaultMcpSettings(legacyApiKey = ""): McpSettings {
  return {
    version: 1,
    servers: [createDefaultTavilyConfig(legacyApiKey)]
  }
}

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function normalizeEntries(value: unknown): KeyValueEntry[] {
  if (!Array.isArray(value)) return []
  return value
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null
      const item = entry as Record<string, unknown>
      const name = cleanString(item.name)
      const entryValue =
        typeof item.value === "string" ? item.value : cleanString(item.value)
      if (!name && !entryValue) return null
      return { name, value: entryValue }
    })
    .filter((entry): entry is KeyValueEntry => entry !== null)
}

function normalizeRemoteConfig(value: unknown): RemoteMcpConfig | null {
  if (!value || typeof value !== "object") return null
  const item = value as Record<string, unknown>
  const name = cleanString(item.name)
  const url = cleanString(item.url)
  if (!name || !url) return null

  return {
    id: cleanString(item.id) || createMcpServerId(),
    kind: "remote",
    name,
    url,
    enabled: Boolean(item.enabled),
    headers: normalizeEntries(item.headers),
    query: normalizeEntries(item.query)
  }
}

export function normalizeMcpSettings(value: unknown): McpSettings {
  if (!value || typeof value !== "object") {
    return createDefaultMcpSettings()
  }

  const raw = value as Record<string, unknown>
  const servers: McpServerConfig[] = []
  const ids = new Set<string>()
  let tavily: BuiltinTavilyConfig | null = null

  if (Array.isArray(raw.servers)) {
    for (const entry of raw.servers) {
      if (!entry || typeof entry !== "object") continue
      const item = entry as Record<string, unknown>

      if (item.kind === "builtin-tavily" || item.id === "tavily") {
        if (tavily) continue
        tavily = {
          id: "tavily",
          kind: "builtin-tavily",
          enabled: Boolean(item.enabled),
          apiKey: cleanString(item.apiKey)
        }
        continue
      }

      if (item.kind === "remote") {
        const remote = normalizeRemoteConfig(item)
        if (!remote) continue
        if (remote.id === "tavily" || ids.has(remote.id)) {
          remote.id = createMcpServerId()
        }
        ids.add(remote.id)
        servers.push(remote)
      }
    }
  }

  return {
    version: 1,
    servers: [tavily || createDefaultTavilyConfig(), ...servers]
  }
}

export function getMcpServerUrl(config: McpServerConfig): string {
  return config.kind === "builtin-tavily" ? TAVILY_MCP_URL : config.url
}

export function getMcpServerName(config: McpServerConfig): string {
  return config.kind === "builtin-tavily" ? "Tavily" : config.name
}

export function validateHttpUrl(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return "Server URL is required."
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return "Enter a valid URL beginning with https://."
  }
  if (url.protocol !== "https:") return "Only HTTPS MCP URLs are supported."
  if (url.username || url.password) {
    return "Server URLs must not contain embedded credentials."
  }
  if (url.hash) return "Server URLs must not contain a hash fragment."
  return null
}

function validateEntries(
  entries: KeyValueEntry[],
  kind: "header" | "query"
): string[] {
  const errors: string[] = []
  const seenHeaders = new Set<string>()

  entries.forEach((entry, index) => {
    const name = entry.name.trim()
    const value = entry.value
    const row = index + 1
    if (!name && !value) return

    if (!name) {
      errors.push(`${kind === "header" ? "Header" : "Query"} ${row} needs a name.`)
      return
    }
    if (/[\r\n]/.test(name) || /[\r\n]/.test(value)) {
      errors.push(`${kind === "header" ? "Header" : "Query"} ${row} cannot contain line breaks.`)
      return
    }

    if (kind === "header") {
      if (!HEADER_NAME_PATTERN.test(name)) {
        errors.push(`Header ${row} has an invalid name.`)
        return
      }
      const lower = name.toLowerCase()
      if (RESERVED_MCP_HEADERS.has(lower) || lower.startsWith("mcp-param-")) {
        errors.push(`Header ${name} is managed by the MCP client.`)
        return
      }
      if (seenHeaders.has(lower)) {
        errors.push(`Header ${name} is duplicated.`)
        return
      }
      seenHeaders.add(lower)
    }
  })

  return errors
}

export function validateMcpServerConfig(
  config: McpServerConfig,
  options?: { forEnable?: boolean }
): string[] {
  const errors: string[] = []

  if (config.kind === "builtin-tavily") {
    if (options?.forEnable && !config.apiKey.trim()) {
      errors.push("A Tavily API key is required before enabling Tavily.")
    }
    return errors
  }

  const urlError = validateHttpUrl(config.url)
  if (urlError) errors.push(urlError)
  if (!config.name.trim()) errors.push("Server name is required.")

  errors.push(...validateEntries(config.headers, "header"))
  errors.push(...validateEntries(config.query, "query"))

  return errors
}

export function buildMcpRequestHeaders(
  config: McpServerConfig
): Record<string, string> {
  if (config.kind === "builtin-tavily") {
    return config.apiKey.trim()
      ? { Authorization: `Bearer ${config.apiKey.trim()}` }
      : {}
  }

  const headers: Record<string, string> = {}
  for (const entry of config.headers) {
    const name = entry.name.trim()
    if (name) headers[name] = entry.value
  }
  return headers
}

export function buildMcpRequestUrl(config: McpServerConfig): string {
  const rawUrl = getMcpServerUrl(config)
  if (config.kind === "builtin-tavily") return rawUrl

  const url = new URL(rawUrl)
  for (const entry of config.query) {
    const name = entry.name.trim()
    if (name) url.searchParams.append(name, entry.value)
  }
  return url.toString()
}

export function describeMcpError(error: unknown): string {
  if (error instanceof McpError) return error.message
  if (error instanceof Error) return error.message
  return "MCP request failed."
}
