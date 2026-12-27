import { deepseekToolsProvider } from "@/lib/mcp/builtin/providers/deepseek"
import type { BuiltinProvider } from "@/lib/mcp/builtin/types"

export const BUILTIN_PROVIDERS: BuiltinProvider[] = [deepseekToolsProvider]

export function getBuiltinProvider(
  providerId: string
): BuiltinProvider | undefined {
  return BUILTIN_PROVIDERS.find((provider) => provider.id === providerId)
}
