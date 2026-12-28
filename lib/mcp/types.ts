export const MCP_PROTOCOL_2026 = "2026-07-28" as const

export const MCP_LEGACY_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26"
] as const

export type LegacyMcpVersion = (typeof MCP_LEGACY_VERSIONS)[number]
export type ModernMcpVersion = typeof MCP_PROTOCOL_2026
export type SupportedMcpVersion = LegacyMcpVersion | ModernMcpVersion

export interface KeyValueEntry {
  name: string
  value: string
}

export interface BuiltinTavilyConfig {
  id: "tavily"
  kind: "builtin-tavily"
  enabled: boolean
  apiKey: string
}

export interface BuiltinExaConfig {
  id: "exa"
  kind: "builtin-exa"
  enabled: boolean
  apiKey: string
}

export interface BuiltinLocalMcpConfig {
  id: string
  kind: "builtin-local"
  providerId: string
  enabled: boolean
  apiKey: string
}

export interface BuiltinRemoteMcpConfig {
  id: string
  kind: "builtin-remote"
  providerId: string
  enabled: boolean
  apiKey: string
}

export type BuiltinMcpConfig =
  | BuiltinTavilyConfig
  | BuiltinExaConfig
  | BuiltinLocalMcpConfig
  | BuiltinRemoteMcpConfig

export interface RemoteMcpConfig {
  id: string
  kind: "remote"
  name: string
  url: string
  description?: string
  enabled: boolean
  headers: KeyValueEntry[]
  query: KeyValueEntry[]
}

export type McpServerConfig =
  | BuiltinTavilyConfig
  | BuiltinExaConfig
  | BuiltinLocalMcpConfig
  | BuiltinRemoteMcpConfig
  | RemoteMcpConfig

export interface McpSettings {
  version: 1
  servers: McpServerConfig[]
}

export interface McpHeaderPath {
  path: string[]
  headerName: string
}

export interface McpTool {
  serverId: string
  name: string
  title?: string
  description?: string
  inputSchema: Record<string, unknown>
  outputSchema?: Record<string, unknown>
  annotations?: Record<string, unknown>
  mcpHeaderPaths?: McpHeaderPath[]
}

export interface McpToolCallResult {
  text: string
  structuredContent?: unknown
  isError: boolean
}

export interface McpToolClient {
  readonly protocolVersion: SupportedMcpVersion | undefined
  listTools: (
    signal?: AbortSignal,
    options?: { force?: boolean }
  ) => Promise<McpTool[]>
  callTool: (
    name: string,
    args: Record<string, unknown>,
    signal?: AbortSignal
  ) => Promise<McpToolCallResult>
  close: () => Promise<void>
  verify?: (signal?: AbortSignal) => Promise<void>
}

export interface McpServerState {
  protocolVersion: SupportedMcpVersion
  tools: McpTool[]
  connectedAt: number
  lastError?: string
}

export class McpError extends Error {
  code?: number | string
  status?: number
  modernJsonRpc?: boolean
  supportedVersions?: string[]

  constructor(
    message: string,
    options?: {
      code?: number | string
      status?: number
      modernJsonRpc?: boolean
      supportedVersions?: string[]
    }
  ) {
    super(message)
    this.name = "McpError"
    this.code = options?.code
    this.status = options?.status
    this.modernJsonRpc = options?.modernJsonRpc
    this.supportedVersions = options?.supportedVersions
  }
}
