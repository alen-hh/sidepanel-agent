import OpenAI from "openai"

import {
  buildProviderBaseUrl,
  getProviderHeaders,
  type ProviderConfig,
  type ProviderId
} from "@/lib/llm/providers"

export function createLlmClient(
  providerId: ProviderId,
  config: ProviderConfig
) {
  const hasApiKey = Boolean(config.apiKey.trim())
  const apiKey = config.apiKey.trim() || "sidepanel-agent-no-key"
  const headers: Record<string, string | null> = {
    ...(getProviderHeaders(providerId) || {})
  }
  if (providerId === "custom" && !hasApiKey) {
    headers.Authorization = null
  }

  return new OpenAI({
    apiKey,
    baseURL: buildProviderBaseUrl(providerId, config),
    dangerouslyAllowBrowser: true,
    defaultHeaders: headers
  })
}
