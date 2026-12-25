import type { AgentAction } from "@/lib/agent/loop"
import type { McpConnectionInfo } from "@/lib/mcp/manager"

type DiscoveredServer = McpConnectionInfo & {
  client: {
    callTool: (
      name: string,
      args: Record<string, unknown>,
      signal?: AbortSignal
    ) => Promise<{ text: string; isError: boolean }>
  }
}

export function createMcpActions(servers: DiscoveredServer[]): AgentAction[] {
  return servers.flatMap((server) =>
    server.tools.map((tool) => ({
      name: `mcp__${server.serverId}__${tool.name}`,
      serverName: server.serverName,
      toolName: tool.name,
      description:
        tool.description || tool.title || `MCP tool ${tool.name}`,
      inputSchema: tool.inputSchema,
      execute: async (input, signal) => {
        const result = await server.client.callTool(tool.name, input, signal)
        return { text: result.text, isError: result.isError }
      }
    }))
  )
}
