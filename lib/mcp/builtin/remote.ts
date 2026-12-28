import type { TranslationKey } from "@/lib/i18n"

export interface BuiltinRemoteProvider {
  id: string
  name: string
  url: string
  docsUrl: string
  apiKeyUrl: string
  requiresApiKey: boolean
  apiKeyLabelKey: TranslationKey
  apiKeyHelpKey: TranslationKey
  apiKeyPlaceholderKey: TranslationKey
  apiKeyRequiredKey: TranslationKey
  docsLabelKey: TranslationKey
  descriptionKey: TranslationKey
}

const MODELLIX_API_KEY_URL = "https://modellix.ai/console/api-key"

export const BUILTIN_REMOTE_PROVIDERS: BuiltinRemoteProvider[] = [
  {
    id: "modellix-media-generation",
    descriptionKey: "mcp.mediaGenerationDescription",
    name: "Media Generation",
    url: "https://tool.modellix.ai/mcp/media",
    docsUrl: "https://docs.modellix.ai/ways-to-use/mcp",
    apiKeyUrl: MODELLIX_API_KEY_URL,
    requiresApiKey: true,
    apiKeyLabelKey: "mcp.modellixApiKeyLabel",
    apiKeyHelpKey: "mcp.modellixKeyHelp",
    apiKeyPlaceholderKey: "mcp.modellixKeyPlaceholder",
    apiKeyRequiredKey: "validation.modellixKeyRequired",
    docsLabelKey: "mcp.mediaGenerationDocs"
  },
  {
    id: "modellix-decision",
    descriptionKey: "mcp.decisionMakerDescription",
    name: "Decision Maker",
    url: "https://tool.modellix.ai/mcp/decision",
    docsUrl: "https://docs.modellix.ai/decisions/mcp",
    apiKeyUrl: MODELLIX_API_KEY_URL,
    requiresApiKey: true,
    apiKeyLabelKey: "mcp.modellixApiKeyLabel",
    apiKeyHelpKey: "mcp.modellixKeyHelp",
    apiKeyPlaceholderKey: "mcp.modellixKeyPlaceholder",
    apiKeyRequiredKey: "validation.modellixKeyRequired",
    docsLabelKey: "mcp.decisionMakerDocs"
  },
  {
    id: "modellix-docs",
    descriptionKey: "mcp.docsDescription",
    name: "Media Generation Docs",
    url: "https://docs.modellix.ai/mcp",
    docsUrl: "https://docs.modellix.ai/ways-to-use/mcp",
    apiKeyUrl: MODELLIX_API_KEY_URL,
    requiresApiKey: false,
    apiKeyLabelKey: "mcp.modellixApiKeyLabel",
    apiKeyHelpKey: "mcp.modellixKeyHelp",
    apiKeyPlaceholderKey: "mcp.modellixKeyPlaceholder",
    apiKeyRequiredKey: "validation.modellixKeyRequired",
    docsLabelKey: "mcp.mediaGenerationDocs"
  }
]

export function getBuiltinRemoteProvider(
  providerId: string
): BuiltinRemoteProvider | undefined {
  return BUILTIN_REMOTE_PROVIDERS.find((provider) => provider.id === providerId)
}
