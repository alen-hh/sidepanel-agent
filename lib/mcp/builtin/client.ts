import { defaultTranslator } from "@/lib/i18n"
import { getBuiltinProvider } from "@/lib/mcp/builtin/registry"
import {
  MCP_PROTOCOL_2026,
  McpError,
  type BuiltinLocalMcpConfig,
  type McpTool,
  type McpToolCallResult,
  type McpToolClient,
  type SupportedMcpVersion
} from "@/lib/mcp/types"

const TOOL_RESULT_LIMIT = 16_000

export class BuiltinMcpClient implements McpToolClient {
  private config: BuiltinLocalMcpConfig

  constructor(config: BuiltinLocalMcpConfig) {
    this.config = config
  }

  get protocolVersion(): SupportedMcpVersion {
    return MCP_PROTOCOL_2026
  }

  private getProvider() {
    const provider = getBuiltinProvider(this.config.providerId)
    if (!provider) {
      throw new McpError(
        `Unknown built-in MCP provider: ${this.config.providerId}`
      )
    }
    return provider
  }

  private getApiKey() {
    const provider = this.getProvider()
    const apiKey = this.config.apiKey.trim()
    if (provider.requiresApiKey && !apiKey) {
      throw new McpError(defaultTranslator(provider.apiKeyRequiredKey))
    }
    return { provider, apiKey }
  }

  async listTools(): Promise<McpTool[]> {
    const provider = this.getProvider()
    return provider.tools.map((tool) => ({
      serverId: this.config.id,
      name: tool.name,
      ...(tool.title ? { title: tool.title } : {}),
      description: tool.description,
      inputSchema: tool.inputSchema
    }))
  }

  async verify(signal?: AbortSignal): Promise<void> {
    const { provider, apiKey } = this.getApiKey()
    if (provider.verify) await provider.verify(apiKey, signal)
  }

  async callTool(
    name: string,
    args: Record<string, unknown>,
    signal?: AbortSignal
  ): Promise<McpToolCallResult> {
    const { provider, apiKey } = this.getApiKey()
    const tool = provider.tools.find((item) => item.name === name)
    if (!tool) throw new McpError(`Unknown MCP tool: ${name}`)

    const result = await tool.execute(args, { apiKey, signal })
    let text = result.text.trim()
    if (!text) text = "(MCP tool returned an empty result)"
    if (text.length > TOOL_RESULT_LIMIT) {
      text = `${text.slice(0, TOOL_RESULT_LIMIT)}\n...[truncated]`
    }
    return { text, isError: result.isError === true }
  }

  async close(): Promise<void> {}
}
