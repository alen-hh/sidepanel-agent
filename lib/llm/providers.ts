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
  description: string
  docsUrl: string
  keyPlaceholder: string
  modelPlaceholder: string
  keyOptional?: boolean
  extraField?: ProviderExtraField
  modelHelp?: string
  baseUrl?: string
}

export const LEGACY_DEFAULT_OPENROUTER_MODEL = "stepfun/step-3.5-flash:free"

export const PROVIDER_LIST: ProviderDefinition[] = [
  {
    id: "openai",
    label: "OpenAI",
    description: "Official OpenAI Chat Completions API.",
    docsUrl: "https://platform.openai.com/api-keys",
    keyPlaceholder: "sk-...",
    modelPlaceholder: "gpt-4.1-mini",
    baseUrl: "https://api.openai.com/v1/"
  },
  {
    id: "anthropic",
    label: "Anthropic",
    description:
      "Uses Anthropic's OpenAI SDK compatibility layer for Claude models.",
    docsUrl: "https://platform.claude.com/docs/en/api/openai-sdk",
    keyPlaceholder: "sk-ant-...",
    modelPlaceholder: "claude-sonnet-4-5",
    baseUrl: "https://api.anthropic.com/v1/"
  },
  {
    id: "gemini",
    label: "Gemini",
    description: "Uses Gemini's OpenAI compatibility endpoint.",
    docsUrl: "https://ai.google.dev/gemini-api/docs/openai",
    keyPlaceholder: "AIza...",
    modelPlaceholder: "gemini-2.5-flash",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/"
  },
  {
    id: "xai",
    label: "xAI",
    description: "xAI Chat Completions API.",
    docsUrl: "https://docs.x.ai",
    keyPlaceholder: "xai-...",
    modelPlaceholder: "grok-4",
    baseUrl: "https://api.x.ai/v1/"
  },
  {
    id: "azure",
    label: "Microsoft Azure",
    description:
      "Azure OpenAI v1 API. Enter the deployment name as the Model ID.",
    docsUrl:
      "https://learn.microsoft.com/azure/ai-foundry/openai/api-version-lifecycle",
    keyPlaceholder: "Azure API key",
    modelPlaceholder: "gpt-4.1-mini deployment",
    extraField: "endpoint",
    modelHelp: "Use the Azure model deployment name."
  },
  {
    id: "bedrock",
    label: "AWS Bedrock",
    description:
      "Bedrock Runtime OpenAI-compatible Chat Completions with a Bedrock API key.",
    docsUrl:
      "https://docs.aws.amazon.com/bedrock/latest/userguide/inference-chat-completions.html",
    keyPlaceholder: "Bedrock API key",
    modelPlaceholder: "openai.gpt-oss-120b-1:0",
    extraField: "region",
    modelHelp:
      "Use a model or inference profile ID supported by bedrock-runtime Chat Completions."
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    description: "OpenRouter unified model gateway.",
    docsUrl: "https://openrouter.ai/models",
    keyPlaceholder: "sk-or-v1-...",
    modelPlaceholder: "openai/gpt-4.1-mini",
    baseUrl: "https://openrouter.ai/api/v1/"
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    description: "DeepSeek Chat Completions API.",
    docsUrl: "https://api-docs.deepseek.com",
    keyPlaceholder: "sk-...",
    modelPlaceholder: "deepseek-chat",
    baseUrl: "https://api.deepseek.com/v1/"
  },
  {
    id: "modellix",
    label: "Modellix",
    description:
      "Modellix LLM gateway. Model IDs use the provider/name format.",
    docsUrl: "https://docs.modellix.ai/llm/overview",
    keyPlaceholder: "mdlx-...",
    modelPlaceholder: "openai/gpt-5.5",
    modelHelp: "Use a full Modellix model ID such as provider/name.",
    baseUrl: "https://llm.modellix.ai/v1/"
  },
  {
    id: "custom",
    label: "Custom",
    description:
      "Any HTTPS OpenAI-compatible Chat Completions endpoint. The API key is optional.",
    docsUrl: "https://platform.openai.com/docs/api-reference/chat",
    keyPlaceholder: "Optional API key",
    modelPlaceholder: "your-model-id",
    keyOptional: true,
    extraField: "baseUrl",
    modelHelp: "Use the exact model ID expected by your endpoint."
  }
]

export const PROVIDERS: Record<ProviderId, ProviderDefinition> =
  PROVIDER_LIST.reduce(
    (acc, provider) => {
      acc[provider.id] = provider
      return acc
    },
    {} as Record<ProviderId, ProviderDefinition>
  )

export function isProviderId(value: unknown): value is ProviderId {
  return typeof value === "string" && value in PROVIDERS
}

function parseHttpsUrl(value: string): URL {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error("Enter a valid URL beginning with https://.")
  }

  if (url.protocol !== "https:") {
    throw new Error("Only HTTPS URLs are supported.")
  }
  if (url.username || url.password) {
    throw new Error("URLs must not contain embedded credentials.")
  }
  if (url.search || url.hash) {
    throw new Error("URLs must not contain a query string or hash.")
  }

  return url
}

function withTrailingSlash(pathname: string) {
  const trimmed = pathname.replace(/\/+$/, "")
  return `${trimmed}/`
}

export function normalizeCustomBaseUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) throw new Error("Base URL is required.")
  const url = parseHttpsUrl(trimmed)
  return `${url.origin}${withTrailingSlash(url.pathname)}`
}

export function normalizeAzureEndpoint(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) throw new Error("Resource endpoint is required.")
  const url = parseHttpsUrl(trimmed)
  const path = url.pathname.replace(/\/+$/, "")

  if (path.includes("/openai/deployments")) {
    throw new Error(
      "Enter the Azure resource endpoint, not a deployment URL."
    )
  }
  if (path && path !== "/" && path !== "/openai/v1") {
    throw new Error(
      "Enter the resource root or its /openai/v1 endpoint."
    )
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

export function buildBedrockBaseUrl(region: string): string {
  const normalized = region.trim()
  if (!isValidAwsRegion(normalized)) {
    throw new Error("Enter a valid AWS region such as us-east-1.")
  }
  return `https://bedrock-runtime.${normalized}.amazonaws.com/openai/v1/`
}

export function buildProviderBaseUrl(
  providerId: ProviderId,
  config: ProviderConfig
): string {
  switch (providerId) {
    case "custom":
      return normalizeCustomBaseUrl(config.baseUrl || "")
    case "azure":
      return normalizeAzureEndpoint(config.endpoint || "")
    case "bedrock":
      return buildBedrockBaseUrl(config.region || "")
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
  config: ProviderConfig
): string[] {
  const provider = PROVIDERS[providerId]
  const errors: string[] = []

  if (!config.model.trim()) {
    errors.push("Model ID is required.")
  }
  if (!provider.keyOptional && !config.apiKey.trim()) {
    errors.push("API key is required.")
  }

  try {
    buildProviderBaseUrl(providerId, config)
  } catch (error) {
    errors.push(
      error instanceof Error ? error.message : "Endpoint configuration is invalid."
    )
  }

  return errors
}
