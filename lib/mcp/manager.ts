import { McpClient } from "@/lib/mcp/client"
import {
  describeMcpError,
  getMcpServerName
} from "@/lib/mcp/servers"
import type {
  McpServerConfig,
  McpTool,
  SupportedMcpVersion
} from "@/lib/mcp/types"

export interface McpConnectionInfo {
  serverId: string
  serverName: string
  protocolVersion: SupportedMcpVersion
  tools: McpTool[]
  connectedAt: number
}

export interface McpDiscoveryFailure {
  serverId: string
  serverName: string
  error: string
}

export interface McpDiscoveryResult {
  servers: Array<McpConnectionInfo & { client: McpClient }>
  failures: McpDiscoveryFailure[]
}

interface ManagerEntry {
  fingerprint: string
  client: McpClient
  tools: McpTool[]
  connectedAt: number
  lastError?: string
}

function fingerprintConfig(config: McpServerConfig) {
  if (config.kind === "builtin-tavily") {
    return JSON.stringify({ kind: config.kind, apiKey: config.apiKey })
  }
  return JSON.stringify({
    kind: config.kind,
    name: config.name,
    url: config.url,
    headers: config.headers,
    query: config.query
  })
}

export class McpManager {
  private configs: McpServerConfig[] = []
  private entries = new Map<string, ManagerEntry>()

  setServers(configs: McpServerConfig[]) {
    this.configs = configs
    const byId = new Map(configs.map((config) => [config.id, config]))

    for (const [serverId, entry] of this.entries) {
      const config = byId.get(serverId)
      if (
        !config ||
        !config.enabled ||
        fingerprintConfig(config) !== entry.fingerprint
      ) {
        this.entries.delete(serverId)
        void entry.client.close()
      }
    }
  }

  private getOrCreateEntry(config: McpServerConfig): ManagerEntry {
    const fingerprint = fingerprintConfig(config)
    const existing = this.entries.get(config.id)
    if (existing && existing.fingerprint === fingerprint) return existing

    if (existing) void existing.client.close()
    const entry: ManagerEntry = {
      fingerprint,
      client: new McpClient(config),
      tools: [],
      connectedAt: 0
    }
    this.entries.set(config.id, entry)
    return entry
  }

  private async loadTools(
    config: McpServerConfig,
    options?: { force?: boolean; signal?: AbortSignal }
  ): Promise<McpConnectionInfo & { client: McpClient }> {
    const entry = this.getOrCreateEntry(config)
    try {
      const tools = await entry.client.listTools(options?.signal, {
        force: options?.force
      })
      const protocolVersion = entry.client.protocolVersion
      if (!protocolVersion) {
        throw new Error("MCP protocol negotiation did not complete.")
      }
      entry.tools = tools
      entry.connectedAt = Date.now()
      entry.lastError = undefined
      return {
        serverId: config.id,
        serverName: getMcpServerName(config),
        protocolVersion,
        tools,
        connectedAt: entry.connectedAt,
        client: entry.client
      }
    } catch (error) {
      entry.lastError = describeMcpError(error)
      throw error
    }
  }

  async refreshTools(
    config: McpServerConfig,
    signal?: AbortSignal
  ): Promise<McpConnectionInfo & { client: McpClient }> {
    return this.loadTools(config, { force: true, signal })
  }

  async discoverEnabled(
    options?: { force?: boolean; signal?: AbortSignal }
  ): Promise<McpDiscoveryResult> {
    const enabled = this.configs.filter((config) => config.enabled)
    const outcomes = await Promise.all(
      enabled.map(async (config) => {
        try {
          const connection = await this.loadTools(config, options)
          return { ok: true as const, connection }
        } catch (error) {
          if (options?.signal?.aborted) throw error
          return {
            ok: false as const,
            failure: {
              serverId: config.id,
              serverName: getMcpServerName(config),
              error: describeMcpError(error)
            }
          }
        }
      })
    )

    const result: McpDiscoveryResult = { servers: [], failures: [] }
    for (const outcome of outcomes) {
      if (outcome.ok) result.servers.push(outcome.connection)
      else result.failures.push(outcome.failure)
    }
    return result
  }

  getLastError(serverId: string) {
    return this.entries.get(serverId)?.lastError
  }

  invalidate(serverId?: string) {
    if (serverId) {
      const entry = this.entries.get(serverId)
      if (entry) {
        this.entries.delete(serverId)
        void entry.client.close()
      }
      return
    }
    for (const entry of this.entries.values()) {
      void entry.client.close()
    }
    this.entries.clear()
  }

  async closeAll() {
    const entries = Array.from(this.entries.values())
    this.entries.clear()
    await Promise.all(entries.map((entry) => entry.client.close().catch(() => {})))
  }
}
