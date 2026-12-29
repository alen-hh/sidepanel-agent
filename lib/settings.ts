import {
  isLanguagePreference,
  type LanguagePreference
} from "@/lib/i18n"
import {
  DEFAULT_OPENROUTER_MODEL,
  isProviderId,
  type ProviderConfig,
  type ProviderId
} from "@/lib/llm/providers"
import {
  createDefaultMcpSettings,
  normalizeMcpSettings
} from "@/lib/mcp/servers"
import type { McpSettings } from "@/lib/mcp/types"

export const GENERAL_SETTINGS_KEY = "generalSettings"
export const LLM_SETTINGS_KEY = "llmSettings"
export const MCP_SETTINGS_KEY = "mcpSettings"
export const LEGACY_API_KEYS_KEY = "apiKeys"

export type FollowUpBehavior = "queue" | "interrupt"

export interface GeneralSettings {
  version: 1
  autoReadPageContext: boolean
  language: LanguagePreference
  followUpBehavior: FollowUpBehavior
  asrApiKey: string
  systemPrompt: string
}

export interface LlmSettings {
  version: 2
  provider: ProviderId
  providers: Partial<Record<ProviderId, ProviderConfig>>
}

export interface AppSettings {
  general: GeneralSettings
  llm: LlmSettings
  mcp: McpSettings
}

interface LegacyApiKeys {
  openrouterKey?: string
  openrouterModel?: string
  tavilyKey?: string
}

function storageGet(keys: string[]): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(keys, (result) => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve(result as Record<string, unknown>)
    })
  })
}

function storageSet(values: Record<string, unknown>): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set(values, () => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve()
    })
  })
}

function storageRemove(key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.remove(key, () => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve()
    })
  })
}

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

export function createDefaultGeneralSettings(): GeneralSettings {
  return {
    version: 1,
    autoReadPageContext: true,
    language: "auto",
    followUpBehavior: "queue",
    asrApiKey: "",
    systemPrompt: ""
  }
}

export function normalizeGeneralSettings(value: unknown): GeneralSettings {
  if (!value || typeof value !== "object") {
    return createDefaultGeneralSettings()
  }

  const raw = value as Record<string, unknown>
  const language = raw.language
  return {
    version: 1,
    autoReadPageContext:
      typeof raw.autoReadPageContext === "boolean"
        ? raw.autoReadPageContext
        : true,
    language:
      language === "auto" || isLanguagePreference(language) ? language : "auto",
    followUpBehavior:
      raw.followUpBehavior === "interrupt" ? "interrupt" : "queue",
    asrApiKey: cleanString(raw.asrApiKey),
    systemPrompt:
      typeof raw.systemPrompt === "string" ? raw.systemPrompt.trim() : ""
  }
}

function normalizeProviderConfig(value: unknown): ProviderConfig {
  const raw =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {}
  return {
    apiKey: cleanString(raw.apiKey),
    model: cleanString(raw.model),
    ...(typeof raw.baseUrl === "string"
      ? { baseUrl: raw.baseUrl.trim() }
      : {}),
    ...(typeof raw.endpoint === "string"
      ? { endpoint: raw.endpoint.trim() }
      : {}),
    ...(typeof raw.region === "string" ? { region: raw.region.trim() } : {})
  }
}

export function createDefaultLlmSettings(): LlmSettings {
  return {
    version: 2,
    provider: "openrouter",
    providers: {}
  }
}

export function normalizeLlmSettings(value: unknown): LlmSettings {
  if (!value || typeof value !== "object") {
    return createDefaultLlmSettings()
  }

  const raw = value as Record<string, unknown>
  const providers: Partial<Record<ProviderId, ProviderConfig>> = {}
  const rawProviders =
    raw.providers && typeof raw.providers === "object"
      ? (raw.providers as Record<string, unknown>)
      : {}

  for (const [key, config] of Object.entries(rawProviders)) {
    if (!isProviderId(key)) continue
    const normalized = normalizeProviderConfig(config)
    if (key === "custom") {
      providers[key] = {
        apiKey: normalized.apiKey,
        model: normalized.model,
        ...(normalized.baseUrl ? { baseUrl: normalized.baseUrl } : {})
      }
    } else if (key === "azure") {
      providers[key] = {
        apiKey: normalized.apiKey,
        model: normalized.model,
        ...(normalized.endpoint ? { endpoint: normalized.endpoint } : {})
      }
    } else if (key === "bedrock") {
      providers[key] = {
        apiKey: normalized.apiKey,
        model: normalized.model,
        ...(normalized.region ? { region: normalized.region } : {})
      }
    } else {
      providers[key] = {
        apiKey: normalized.apiKey,
        model: normalized.model
      }
    }
  }

  return {
    version: 2,
    provider: isProviderId(raw.provider) ? raw.provider : "openrouter",
    providers
  }
}

function parseLegacyApiKeys(value: unknown): LegacyApiKeys | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Record<string, unknown>
  return {
    openrouterKey: cleanString(raw.openrouterKey),
    openrouterModel: cleanString(raw.openrouterModel),
    tavilyKey: cleanString(raw.tavilyKey)
  }
}

function createMigratedLlmSettings(legacy: LegacyApiKeys): LlmSettings {
  const settings = createDefaultLlmSettings()
  if (!legacy.openrouterKey && !legacy.openrouterModel) return settings

  settings.provider = "openrouter"
  settings.providers.openrouter = {
    apiKey: legacy.openrouterKey || "",
    model: legacy.openrouterModel || DEFAULT_OPENROUTER_MODEL
  }
  return settings
}

export async function loadAppSettings(): Promise<AppSettings> {
  const stored = await storageGet([
    GENERAL_SETTINGS_KEY,
    LLM_SETTINGS_KEY,
    MCP_SETTINGS_KEY,
    LEGACY_API_KEYS_KEY
  ])
  const legacy = parseLegacyApiKeys(stored[LEGACY_API_KEYS_KEY])

  let general: GeneralSettings
  let llm: LlmSettings
  let mcp: McpSettings
  const writes: Record<string, unknown> = {}

  if (stored[GENERAL_SETTINGS_KEY]) {
    general = normalizeGeneralSettings(stored[GENERAL_SETTINGS_KEY])
  } else {
    general = createDefaultGeneralSettings()
    writes[GENERAL_SETTINGS_KEY] = general
  }

  if (stored[LLM_SETTINGS_KEY]) {
    llm = normalizeLlmSettings(stored[LLM_SETTINGS_KEY])
  } else {
    llm = legacy ? createMigratedLlmSettings(legacy) : createDefaultLlmSettings()
    writes[LLM_SETTINGS_KEY] = llm
  }

  if (stored[MCP_SETTINGS_KEY]) {
    mcp = normalizeMcpSettings(stored[MCP_SETTINGS_KEY])
  } else {
    mcp = createDefaultMcpSettings(legacy?.tavilyKey || "")
    writes[MCP_SETTINGS_KEY] = mcp
  }

  if (Object.keys(writes).length > 0) {
    await storageSet(writes)
  }

  if (stored[LEGACY_API_KEYS_KEY] && legacy) {
    await storageRemove(LEGACY_API_KEYS_KEY)
  }

  return { general, llm, mcp }
}

export async function saveGeneralSettings(
  settings: GeneralSettings
): Promise<GeneralSettings> {
  const normalized = normalizeGeneralSettings(settings)
  await storageSet({ [GENERAL_SETTINGS_KEY]: normalized })
  return normalized
}

export async function saveLlmSettings(
  settings: LlmSettings
): Promise<LlmSettings> {
  const normalized = normalizeLlmSettings(settings)
  await storageSet({ [LLM_SETTINGS_KEY]: normalized })
  return normalized
}

export async function saveMcpSettings(
  settings: McpSettings
): Promise<McpSettings> {
  const normalized = normalizeMcpSettings(settings)
  await storageSet({ [MCP_SETTINGS_KEY]: normalized })
  return normalized
}

export function subscribeSettings(listener: (settings: AppSettings) => void) {
  const handler = (
    changes: { [key: string]: chrome.storage.StorageChange },
    area: string
  ) => {
    if (area !== "sync") return
    if (
      !changes[GENERAL_SETTINGS_KEY] &&
      !changes[LLM_SETTINGS_KEY] &&
      !changes[MCP_SETTINGS_KEY]
    ) {
      return
    }

    storageGet([
      GENERAL_SETTINGS_KEY,
      LLM_SETTINGS_KEY,
      MCP_SETTINGS_KEY
    ])
      .then((stored) => {
        listener({
          general: normalizeGeneralSettings(stored[GENERAL_SETTINGS_KEY]),
          llm: normalizeLlmSettings(stored[LLM_SETTINGS_KEY]),
          mcp: normalizeMcpSettings(stored[MCP_SETTINGS_KEY])
        })
      })
      .catch(() => {
        // Ignore storage read failures in passive listeners.
      })
  }

  chrome.storage.onChanged.addListener(handler)
  return () => chrome.storage.onChanged.removeListener(handler)
}
