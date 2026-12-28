import { defaultTranslator, type Translator } from "@/lib/i18n"
import { getBuiltinProvider } from "@/lib/mcp/builtin/registry"
import {
  BUILTIN_REMOTE_PROVIDERS,
  getBuiltinRemoteProvider
} from "@/lib/mcp/builtin/remote"
import {
  McpError,
  type BuiltinExaConfig,
  type BuiltinLocalMcpConfig,
  type BuiltinMcpConfig,
  type BuiltinRemoteMcpConfig,
  type BuiltinTavilyConfig,
  type KeyValueEntry,
  type McpServerConfig,
  type McpSettings,
  type RemoteMcpConfig
} from "@/lib/mcp/types"

export const TAVILY_MCP_URL = "https://mcp.tavily.com/mcp/"
export const TAVILY_DOCS_URL = "https://docs.tavily.com"
export const TAVILY_API_KEY_URL = "https://app.tavily.com"
export const EXA_MCP_URL = "https://mcp.exa.ai/mcp"
export const EXA_DOCS_URL = "https://exa.ai/docs/get-started/exa-mcp"
export const EXA_API_KEY_URL = "https://dashboard.exa.ai/api-keys"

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

export function createDefaultExaConfig(): BuiltinExaConfig {
  return {
    id: "exa",
    kind: "builtin-exa",
    enabled: true,
    apiKey: ""
  }
}

export function createDefaultDeepSeekToolsConfig(): BuiltinLocalMcpConfig {
  return {
    id: "deepseek-tools",
    kind: "builtin-local",
    providerId: "deepseek-tools",
    enabled: false,
    apiKey: ""
  }
}

export function createDefaultBuiltinRemoteConfig(
  providerId: string
): BuiltinRemoteMcpConfig {
  return {
    id: providerId,
    kind: "builtin-remote",
    providerId,
    enabled: false,
    apiKey: ""
  }
}

export function createDefaultMcpSettings(legacyApiKey = ""): McpSettings {
  return {
    version: 1,
    servers: [
      createDefaultTavilyConfig(legacyApiKey),
      createDefaultExaConfig(),
      createDefaultDeepSeekToolsConfig(),
      ...BUILTIN_REMOTE_PROVIDERS.map((provider) =>
        createDefaultBuiltinRemoteConfig(provider.id)
      )
    ]
  }
}

export function isBuiltinMcpConfig(
  config: McpServerConfig
): config is BuiltinMcpConfig {
  return (
    config.kind === "builtin-tavily" ||
    config.kind === "builtin-exa" ||
    config.kind === "builtin-local" ||
    config.kind === "builtin-remote"
  )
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

export function normalizeMcpServerConfig(
  config: McpServerConfig
): McpServerConfig {
  if (config.kind === "builtin-tavily") {
    return { ...config, apiKey: config.apiKey.trim() }
  }
  if (config.kind === "builtin-exa") {
    return { ...config, apiKey: config.apiKey.trim() }
  }
  if (config.kind === "builtin-local") {
    return { ...config, apiKey: config.apiKey.trim() }
  }
  if (config.kind === "builtin-remote") {
    return { ...config, apiKey: config.apiKey.trim() }
  }
  return {
    ...config,
    name: config.name.trim(),
    url: config.url.trim(),
    description: (config.description || "").trim(),
    headers: normalizeEntries(config.headers),
    query: normalizeEntries(config.query)
  }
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
    description: cleanString(item.description),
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
  let exa: BuiltinExaConfig | null = null
  let deepseekTools: BuiltinLocalMcpConfig | null = null
  const builtinRemotes = new Map<string, BuiltinRemoteMcpConfig>()

  if (Array.isArray(raw.servers)) {
    for (const entry of raw.servers) {
      if (!entry || typeof entry !== "object") continue
      const item = entry as Record<string, unknown>
      const isTavily =
        item.kind === "builtin-tavily" ||
        (item.kind !== "remote" &&
          item.kind !== "builtin-exa" &&
          item.kind !== "builtin-local" &&
          item.kind !== "builtin-remote" &&
          item.id === "tavily")
      const isExa =
        item.kind === "builtin-exa" ||
        (item.kind !== "remote" &&
          item.kind !== "builtin-tavily" &&
          item.kind !== "builtin-local" &&
          item.kind !== "builtin-remote" &&
          item.id === "exa")
      const isDeepSeekTools =
        (item.kind === "builtin-local" &&
          item.providerId === "deepseek-tools") ||
        (item.kind !== "remote" &&
          item.kind !== "builtin-tavily" &&
          item.kind !== "builtin-exa" &&
          item.kind !== "builtin-remote" &&
          item.providerId === undefined &&
          item.id === "deepseek-tools")
      const builtinRemoteProvider =
        item.kind === "builtin-remote"
          ? getBuiltinRemoteProvider(
              cleanString(item.providerId) || cleanString(item.id)
            )
          : item.kind !== "remote" &&
              item.kind !== "builtin-tavily" &&
              item.kind !== "builtin-exa" &&
              item.kind !== "builtin-local"
            ? getBuiltinRemoteProvider(cleanString(item.id))
            : undefined

      if (builtinRemoteProvider) {
        if (!builtinRemotes.has(builtinRemoteProvider.id)) {
          builtinRemotes.set(builtinRemoteProvider.id, {
            id: builtinRemoteProvider.id,
            kind: "builtin-remote",
            providerId: builtinRemoteProvider.id,
            enabled: Boolean(item.enabled),
            apiKey: cleanString(item.apiKey)
          })
        }
        continue
      }

      if (isTavily) {
        if (tavily) continue
        tavily = {
          id: "tavily",
          kind: "builtin-tavily",
          enabled: Boolean(item.enabled),
          apiKey: cleanString(item.apiKey)
        }
        continue
      }

      if (isExa) {
        if (exa) continue
        exa = {
          id: "exa",
          kind: "builtin-exa",
          enabled: Boolean(item.enabled),
          apiKey: cleanString(item.apiKey)
        }
        continue
      }

      if (isDeepSeekTools) {
        if (deepseekTools) continue
        deepseekTools = {
          id: "deepseek-tools",
          kind: "builtin-local",
          providerId: "deepseek-tools",
          enabled: Boolean(item.enabled),
          apiKey: cleanString(item.apiKey)
        }
        continue
      }

      if (item.kind === "remote") {
        const remote = normalizeRemoteConfig(item)
        if (!remote) continue
        if (
          remote.id === "tavily" ||
          remote.id === "exa" ||
          remote.id === "deepseek-tools" ||
          getBuiltinRemoteProvider(remote.id) ||
          ids.has(remote.id)
        ) {
          remote.id = createMcpServerId()
        }
        ids.add(remote.id)
        servers.push(remote)
      }
    }
  }

  return {
    version: 1,
    servers: [
      tavily || createDefaultTavilyConfig(),
      exa || createDefaultExaConfig(),
      deepseekTools || createDefaultDeepSeekToolsConfig(),
      ...BUILTIN_REMOTE_PROVIDERS.map(
        (provider) =>
          builtinRemotes.get(provider.id) ||
          createDefaultBuiltinRemoteConfig(provider.id)
      ),
      ...servers
    ]
  }
}

export function getMcpServerUrl(config: McpServerConfig): string {
  if (config.kind === "builtin-tavily") return TAVILY_MCP_URL
  if (config.kind === "builtin-exa") return EXA_MCP_URL
  if (config.kind === "builtin-local") {
    return getBuiltinProvider(config.providerId)?.endpoint || ""
  }
  if (config.kind === "builtin-remote") {
    return getBuiltinRemoteProvider(config.providerId)?.url || ""
  }
  return config.url
}

export function getMcpServerName(config: McpServerConfig): string {
  if (config.kind === "builtin-tavily") return "Tavily"
  if (config.kind === "builtin-exa") return "Exa"
  if (config.kind === "builtin-local") {
    return getBuiltinProvider(config.providerId)?.name || config.providerId
  }
  if (config.kind === "builtin-remote") {
    return (
      getBuiltinRemoteProvider(config.providerId)?.name || config.providerId
    )
  }
  return config.name
}

export function getMcpServerDescription(
  config: McpServerConfig,
  t: Translator = defaultTranslator
): string {
  if (config.kind === "builtin-tavily") return t("mcp.tavilyDescription")
  if (config.kind === "builtin-exa") return t("mcp.exaDescription")
  if (config.kind === "builtin-local") {
    return config.providerId === "deepseek-tools"
      ? t("mcp.deepseekToolsDescription")
      : ""
  }
  if (config.kind === "builtin-remote") {
    const provider = getBuiltinRemoteProvider(config.providerId)
    return provider ? t(provider.descriptionKey) : ""
  }
  return (config.description || "").trim()
}

export function validateHttpUrl(
  value: string,
  t: Translator = defaultTranslator
): string | null {
  const trimmed = value.trim()
  if (!trimmed) return t("validation.serverUrlRequired")
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return t("validation.validHttpsUrl")
  }
  if (url.protocol !== "https:") return t("validation.mcpHttpsOnly")
  if (url.username || url.password) {
    return t("validation.serverEmbeddedCredentials")
  }
  if (url.hash) return t("validation.serverNoHash")
  return null
}

function validateEntries(
  entries: KeyValueEntry[],
  kind: "header" | "query",
  t: Translator
): string[] {
  const errors: string[] = []
  const seenHeaders = new Set<string>()
  const kindLabel = t(kind === "header" ? "mcp.entryHeader" : "mcp.entryQuery")

  entries.forEach((entry, index) => {
    const name = entry.name.trim()
    const value = entry.value
    const row = index + 1
    if (!name && !value) return

    if (!name) {
      errors.push(t("validation.entryNameRequired", { kind: kindLabel, row }))
      return
    }
    if (/[\r\n]/.test(name) || /[\r\n]/.test(value)) {
      errors.push(t("validation.entryNoLineBreaks", { kind: kindLabel, row }))
      return
    }

    if (kind === "header") {
      if (!HEADER_NAME_PATTERN.test(name)) {
        errors.push(t("validation.headerInvalidName", { row }))
        return
      }
      const lower = name.toLowerCase()
      if (RESERVED_MCP_HEADERS.has(lower) || lower.startsWith("mcp-param-")) {
        errors.push(t("validation.headerManaged", { name }))
        return
      }
      if (seenHeaders.has(lower)) {
        errors.push(t("validation.headerDuplicated", { name }))
        return
      }
      seenHeaders.add(lower)
    }
  })

  return errors
}

export function validateMcpServerConfig(
  config: McpServerConfig,
  options?: { forEnable?: boolean; forVerify?: boolean; t?: Translator }
): string[] {
  const errors: string[] = []
  const t = options?.t || defaultTranslator

  if (config.kind !== "remote") {
    if (
      config.kind === "builtin-tavily" &&
      (options?.forEnable || options?.forVerify) &&
      !config.apiKey.trim()
    ) {
      errors.push(t("validation.tavilyKeyRequired"))
    }
    if (
      config.kind === "builtin-local" &&
      (options?.forEnable || options?.forVerify)
    ) {
      const provider = getBuiltinProvider(config.providerId)
      if (!provider) {
        errors.push(`Unknown built-in MCP provider: ${config.providerId}`)
      } else if (provider.requiresApiKey && !config.apiKey.trim()) {
        errors.push(t(provider.apiKeyRequiredKey))
      }
    }
    if (
      config.kind === "builtin-remote" &&
      (options?.forEnable || options?.forVerify)
    ) {
      const provider = getBuiltinRemoteProvider(config.providerId)
      if (!provider) {
        errors.push(`Unknown built-in MCP provider: ${config.providerId}`)
      } else if (provider.requiresApiKey && !config.apiKey.trim()) {
        errors.push(t(provider.apiKeyRequiredKey))
      }
    }
    return errors
  }

  const urlError = validateHttpUrl(config.url, t)
  if (urlError) errors.push(urlError)
  if (!config.name.trim()) errors.push(t("validation.serverNameRequired"))

  errors.push(...validateEntries(config.headers, "header", t))
  errors.push(...validateEntries(config.query, "query", t))

  return errors
}

export function buildMcpRequestHeaders(
  config: McpServerConfig
): Record<string, string> {
  if (config.kind !== "remote") {
    const apiKey = config.apiKey.trim()
    if (!apiKey) return {}
    return config.kind === "builtin-tavily" ||
      config.kind === "builtin-local" ||
      config.kind === "builtin-remote"
      ? { Authorization: `Bearer ${apiKey}` }
      : { "x-api-key": apiKey }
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
  if (config.kind !== "remote") return rawUrl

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
