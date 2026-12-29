import {
  defaultTranslator,
  type TranslationKey,
  type Translator
} from "@/lib/i18n"

export type ProviderId =
  | "openai"
  | "anthropic"
  | "gemini"
  | "xai"
  | "azure"
  | "bedrock"
  | "openrouter"
  | "deepseek"
  | "modellix"
  | "custom"

export type ProviderExtraField = "baseUrl" | "endpoint" | "region"

export interface ProviderConfig {
  apiKey: string
  model: string
  baseUrl?: string
  endpoint?: string
  region?: string
}

export interface ProviderDefinition {
  id: ProviderId
  label: string
  descriptionKey: TranslationKey
  docsUrl: string
  keyPlaceholder: string
  modelPlaceholder: string
  keyOptional?: boolean
  extraField?: ProviderExtraField
  modelHelpKey?: TranslationKey
  baseUrl?: string
  recommended?: boolean
  discount?: boolean
  defaultModel?: string
  apiKeyUrl?: string
}

export const DEFAULT_OPENROUTER_MODEL = "openrouter/free"

const PROVIDER_DEFINITIONS: ProviderDefinition[] = [
  {
    id: "openai",
    label: "OpenAI",
    descriptionKey: "provider.openai.description",
    docsUrl: "https://platform.openai.com/api-keys",
    keyPlaceholder: "sk-...",
    modelPlaceholder: "gpt-4.1-mini",
    baseUrl: "https://api.openai.com/v1/"
  },
  {
    id: "anthropic",
    label: "Anthropic",
    descriptionKey: "provider.anthropic.description",
    docsUrl: "https://platform.claude.com/docs/en/api/openai-sdk",
    keyPlaceholder: "sk-ant-...",
    modelPlaceholder: "claude-sonnet-4-5",
    baseUrl: "https://api.anthropic.com/v1/"
  },
  {
    id: "gemini",
    label: "Gemini",
    descriptionKey: "provider.gemini.description",
    docsUrl: "https://ai.google.dev/gemini-api/docs/openai",
    keyPlaceholder: "AIza...",
    modelPlaceholder: "gemini-2.5-flash",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/"
  },
  {
    id: "xai",
    label: "xAI",
    descriptionKey: "provider.xai.description",
    docsUrl: "https://docs.x.ai",
    keyPlaceholder: "xai-...",
    modelPlaceholder: "grok-4",
    baseUrl: "https://api.x.ai/v1/"
  },
  {
    id: "azure",
    label: "Microsoft Azure",
    descriptionKey: "provider.azure.description",
    docsUrl:
      "https://learn.microsoft.com/azure/ai-foundry/openai/api-version-lifecycle",
    keyPlaceholder: "Azure API key",
    modelPlaceholder: "gpt-4.1-mini deployment",
    extraField: "endpoint",
    modelHelpKey: "provider.azure.modelHelp"
  },
  {
    id: "bedrock",
    label: "AWS Bedrock",
    descriptionKey: "provider.bedrock.description",
    docsUrl:
      "https://docs.aws.amazon.com/bedrock/latest/userguide/inference-chat-completions.html",
    keyPlaceholder: "Bedrock API key",
    modelPlaceholder: "openai.gpt-oss-120b-1:0",
    extraField: "region",
    modelHelpKey: "provider.bedrock.modelHelp"
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    descriptionKey: "provider.openrouter.description",
    docsUrl: "https://openrouter.ai/models",
    keyPlaceholder: "sk-or-v1-...",
    modelPlaceholder: "openrouter/free",
    baseUrl: "https://openrouter.ai/api/v1/",
    defaultModel: DEFAULT_OPENROUTER_MODEL
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    descriptionKey: "provider.deepseek.description",
    docsUrl: "https://api-docs.deepseek.com",
    keyPlaceholder: "sk-...",
    modelPlaceholder: "deepseek-flash",
    baseUrl: "https://api.deepseek.com/v1/",
    defaultModel: "deepseek-flash"
  },
  {
    id: "modellix",
    label: "Modellix",
    descriptionKey: "provider.modellix.description",
    docsUrl: "https://docs.modellix.ai/llm/overview",
    keyPlaceholder: "mdlx-...",
    modelPlaceholder: "~deepseek/deepseek-flash-latest",
    modelHelpKey: "provider.modellix.modelHelp",
    baseUrl: "https://llm.modellix.ai/v1/",
    recommended: true,
    discount: true,
    defaultModel: "~deepseek/deepseek-flash-latest",
    apiKeyUrl: "https://modellix.ai/console/api-key"
  },
  {
    id: "custom",
    label: "Custom",
    descriptionKey: "provider.custom.description",
    docsUrl: "https://platform.openai.com/docs/api-reference/chat",
    keyPlaceholder: "Optional API key",
    modelPlaceholder: "your-model-id",
    keyOptional: true,
    extraField: "baseUrl",
    modelHelpKey: "provider.custom.modelHelp"
  }
]

export const PROVIDERS: Record<ProviderId, ProviderDefinition> =
  PROVIDER_DEFINITIONS.reduce(
    (acc, provider) => {
      acc[provider.id] = provider
      return acc
    },
    {} as Record<ProviderId, ProviderDefinition>
  )

const PROVIDER_ORDER: ProviderId[] = [
  "openrouter",
  "modellix",
  "openai",
  "anthropic",
  "gemini",
  "azure",
  "bedrock",
  "xai",
  "deepseek",
  "custom"
]

export const PROVIDER_LIST: ProviderDefinition[] = PROVIDER_ORDER.map(
  (id) => PROVIDERS[id]
)

export function isProviderId(value: unknown): value is ProviderId {
  return typeof value === "string" && value in PROVIDERS
}

export function getProviderLabel(
  providerId: ProviderId,
  t: Translator = defaultTranslator
) {
  return providerId === "custom"
    ? t("provider.custom.label")
    : PROVIDERS[providerId].label
}

function parseHttpsUrl(value: string, t: Translator) {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error(t("validation.validHttpsUrl"))
  }

  if (url.protocol !== "https:") {
    throw new Error(t("validation.httpsOnly"))
  }
  if (url.username || url.password) {
    throw new Error(t("validation.embeddedCredentials"))
  }
  if (url.search || url.hash) {
    throw new Error(t("validation.noQueryOrHash"))
  }

  return url
}

function withTrailingSlash(pathname: string) {
  const trimmed = pathname.replace(/\/+$/, "")
  return `${trimmed}/`
}

export function normalizeCustomBaseUrl(
  value: string,
  t: Translator = defaultTranslator
) {
  const trimmed = value.trim()
  if (!trimmed) throw new Error(t("validation.baseUrlRequired"))
  const url = parseHttpsUrl(trimmed, t)
  return `${url.origin}${withTrailingSlash(url.pathname)}`
}

export function normalizeAzureEndpoint(
  value: string,
  t: Translator = defaultTranslator
) {
  const trimmed = value.trim()
  if (!trimmed) throw new Error(t("validation.azureEndpointRequired"))
  const url = parseHttpsUrl(trimmed, t)
  const path = url.pathname.replace(/\/+$/, "")

  if (path.includes("/openai/deployments")) {
    throw new Error(t("validation.azureDeploymentUrl"))
  }
  if (path && path !== "/" && path !== "/openai/v1") {
    throw new Error(t("validation.azureEndpointPath"))
  }

  return `${url.origin}/openai/v1/`
}

export function isValidAwsRegion(value: string) {
  const region = value.trim()
  return (
    region.length >= 3 &&
    region.length <= 32 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(region)
  )
}

export function buildBedrockBaseUrl(
  region: string,
  t: Translator = defaultTranslator
) {
  const normalized = region.trim()
  if (!isValidAwsRegion(normalized)) {
    throw new Error(t("validation.awsRegion"))
  }
  return `https://bedrock-runtime.${normalized}.amazonaws.com/openai/v1/`
}

export function buildProviderBaseUrl(
  providerId: ProviderId,
  config: ProviderConfig,
  t: Translator = defaultTranslator
): string {
  switch (providerId) {
    case "custom":
      return normalizeCustomBaseUrl(config.baseUrl || "", t)
    case "azure":
      return normalizeAzureEndpoint(config.endpoint || "", t)
    case "bedrock":
      return buildBedrockBaseUrl(config.region || "", t)
    default:
      return PROVIDERS[providerId].baseUrl!
  }
}

export function getProviderHeaders(
  providerId: ProviderId
): Record<string, string> | undefined {
  if (providerId !== "openrouter") return undefined
  return {
    "HTTP-Referer": "chrome-extension://sidepanel-agent",
    "X-Title": "Sidepanel Agent"
  }
}

export function validateProviderConfig(
  providerId: ProviderId,
  config: ProviderConfig,
  t: Translator = defaultTranslator
): string[] {
  const provider = PROVIDERS[providerId]
  const errors: string[] = []

  if (!config.model.trim()) {
    errors.push(t("validation.modelRequired"))
  }
  if (!provider.keyOptional && !config.apiKey.trim()) {
    errors.push(t("validation.apiKeyRequired"))
  }

  try {
    buildProviderBaseUrl(providerId, config, t)
  } catch (error) {
    errors.push(
      error instanceof Error ? error.message : t("validation.endpointInvalid")
    )
  }

  return errors
}
