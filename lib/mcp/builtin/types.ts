import type { TranslationKey } from "@/lib/i18n"

export interface BuiltinToolContext {
  apiKey: string
  signal?: AbortSignal
}

export interface BuiltinToolResult {
  text: string
  isError?: boolean
}

export interface BuiltinTool {
  name: string
  title?: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (
    args: Record<string, unknown>,
    context: BuiltinToolContext
  ) => Promise<BuiltinToolResult>
}

export interface BuiltinProvider {
  id: string
  name: string
  endpoint: string
  docsUrl: string
  apiKeyUrl: string
  requiresApiKey: boolean
  apiKeyLabelKey: TranslationKey
  apiKeyHelpKey: TranslationKey
  apiKeyPlaceholderKey: TranslationKey
  apiKeyRequiredKey: TranslationKey
  docsLabelKey: TranslationKey
  tools: BuiltinTool[]
  verify?: (apiKey: string, signal?: AbortSignal) => Promise<void>
}
