import { SkillsSettingsSection } from "@/components/skills-settings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  LOCALE_META,
  LOCALE_OPTIONS,
  resolveLocale,
  type LanguagePreference,
  type Translator
} from "@/lib/i18n"
import { I18nProvider, useI18n, useTranslator } from "@/lib/i18n/react"
import {
  getProviderLabel,
  normalizeAzureEndpoint,
  normalizeCustomBaseUrl,
  PROVIDER_LIST,
  PROVIDERS,
  validateProviderConfig,
  type ProviderConfig,
  type ProviderId
} from "@/lib/llm/providers"
import { getBuiltinProvider } from "@/lib/mcp/builtin/registry"
import { getBuiltinRemoteProvider } from "@/lib/mcp/builtin/remote"
import { McpManager } from "@/lib/mcp/manager"
import { BASE_SYSTEM_PROMPT } from "@/lib/prompt"
import {
  createMcpServerId,
  describeMcpError,
  EXA_API_KEY_URL,
  EXA_DOCS_URL,
  getMcpServerDescription,
  getMcpServerName,
  getMcpServerUrl,
  isBuiltinMcpConfig,
  normalizeMcpServerConfig,
  TAVILY_API_KEY_URL,
  TAVILY_DOCS_URL,
  validateMcpServerConfig
} from "@/lib/mcp/servers"
import type {
  BuiltinMcpConfig,
  KeyValueEntry,
  McpServerConfig,
  McpSettings,
  McpTool,
  RemoteMcpConfig
} from "@/lib/mcp/types"
import {
  createDefaultGeneralSettings,
  loadAppSettings,
  saveGeneralSettings,
  saveLlmSettings,
  saveMcpSettings,
  type FollowUpBehavior,
  type GeneralSettings
} from "@/lib/settings"
import anthropicLogo from "data-base64:~assets/logos/llm-providers/anthropic.png"
import azureLogo from "data-base64:~assets/logos/llm-providers/azure.png"
import bedrockLogo from "data-base64:~assets/logos/llm-providers/bedrock.png"
import deepseekLogo from "data-base64:~assets/logos/llm-providers/deepseek.png"
import geminiLogo from "data-base64:~assets/logos/llm-providers/gemini.png"
import modellixLogo from "data-base64:~assets/logos/llm-providers/modellix.png"
import openaiLogo from "data-base64:~assets/logos/llm-providers/openai.png"
import openrouterLogo from "data-base64:~assets/logos/llm-providers/openrouter.png"
import xaiLogo from "data-base64:~assets/logos/llm-providers/xai.png"
import decisionMakerMcpLogo from "data-base64:~assets/logos/mcp-servers/decision-maker.png"
import deepseekMcpLogo from "data-base64:~assets/logos/mcp-servers/deepseek.png"
import exaLogo from "data-base64:~assets/logos/mcp-servers/exa.png"
import mediaGenerationDocsMcpLogo from "data-base64:~assets/logos/mcp-servers/media-generation-docs.png"
import mediaGenerationMcpLogo from "data-base64:~assets/logos/mcp-servers/media-generation.png"
import tavilyLogo from "data-base64:~assets/logos/mcp-servers/tavily.png"
import {
  AlertCircle,
  Bot,
  Brain,
  Check,
  CheckCircle,
  ChevronDown,
  Coffee,
  Command,
  Eye,
  EyeOff,
  Github,
  Loader2,
  Mic,
  Plus,
  RefreshCw,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
  X
} from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode
} from "react"

import "globals.css"

type ProviderDrafts = Partial<Record<ProviderId, ProviderConfig>>
type SettingsTab = "general" | "agent" | "llm" | "mcp" | "skills"
const SETTINGS_TABS: SettingsTab[] = ["general", "agent", "llm", "mcp", "skills"]

function isWelcomeFromLocation(): boolean {
  return window.location.hash.replace(/^#/, "") === "welcome"
}

function getSettingsTabFromLocation(): SettingsTab | null {
  const fromHash = window.location.hash.replace(/^#/, "")
  if (fromHash === "welcome") return "llm"
  if (SETTINGS_TABS.includes(fromHash as SettingsTab)) {
    return fromHash as SettingsTab
  }
  const fromQuery = new URLSearchParams(window.location.search).get("tab")
  if (fromQuery && SETTINGS_TABS.includes(fromQuery as SettingsTab)) {
    return fromQuery as SettingsTab
  }
  return null
}
type LogoSize = "sm" | "md" | "lg"

interface ConnectionState {
  loading: boolean
  error?: string
  tools?: McpTool[]
  connectedAt?: number
}

interface EditorVerification {
  serverId: string
  tools: McpTool[]
  connectedAt: number
}

const LOGO_SIZE_CLASSES: Record<LogoSize, string> = {
  sm: "h-5 w-5 rounded-md p-0.5",
  md: "h-8 w-8 rounded-lg p-1",
  lg: "h-10 w-10 rounded-xl p-1.5"
}

const LOGO_ICON_CLASSES: Record<LogoSize, string> = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5"
}

const PROVIDER_LOGOS: Partial<Record<ProviderId, string>> = {
  anthropic: anthropicLogo,
  azure: azureLogo,
  bedrock: bedrockLogo,
  deepseek: deepseekLogo,
  gemini: geminiLogo,
  modellix: modellixLogo,
  openai: openaiLogo,
  openrouter: openrouterLogo,
  xai: xaiLogo
}

const MCP_LOGOS: Record<string, string> = {
  "deepseek-tools": deepseekMcpLogo,
  exa: exaLogo,
  "modellix-decision": decisionMakerMcpLogo,
  "modellix-docs": mediaGenerationDocsMcpLogo,
  "modellix-media-generation": mediaGenerationMcpLogo,
  tavily: tavilyLogo
}

function emptyProviderConfig(id: ProviderId): ProviderConfig {
  return { apiKey: "", model: PROVIDERS[id]?.defaultModel || "" }
}

function getDraft(drafts: ProviderDrafts, id: ProviderId): ProviderConfig {
  return drafts[id] || emptyProviderConfig(id)
}

function normalizeProviderForSave(
  id: ProviderId,
  config: ProviderConfig,
  t: Translator
): ProviderConfig {
  const base: ProviderConfig = {
    apiKey: config.apiKey.trim(),
    model: config.model.trim()
  }
  if (id === "custom") {
    return { ...base, baseUrl: normalizeCustomBaseUrl(config.baseUrl || "", t) }
  }
  if (id === "azure") {
    return {
      ...base,
      endpoint: normalizeAzureEndpoint(config.endpoint || "", t)
    }
  }
  if (id === "bedrock") {
    return { ...base, region: (config.region || "").trim() }
  }
  return base
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "")
}

function setServerEnabled(
  server: McpServerConfig,
  enabled: boolean
): McpServerConfig {
  if (server.kind === "builtin-tavily") return { ...server, enabled }
  if (server.kind === "builtin-exa") return { ...server, enabled }
  return { ...server, enabled }
}

function cloneServerConfig(config: McpServerConfig): McpServerConfig {
  if (config.kind === "remote") {
    return {
      ...config,
      headers: config.headers.map((entry) => ({ ...entry })),
      query: config.query.map((entry) => ({ ...entry }))
    }
  }
  return { ...config }
}

function LogoTile({
  src,
  size = "md",
  fallback
}: {
  src?: string
  size?: LogoSize
  fallback: ReactNode
}) {
  return (
    <span
      className={
        "flex shrink-0 items-center justify-center overflow-hidden border bg-white " +
        LOGO_SIZE_CLASSES[size]
      }>
      {src ? (
        <img src={src} alt="" className="h-full w-full object-contain" />
      ) : (
        fallback
      )}
    </span>
  )
}

function ProviderLogo({
  providerId,
  size = "sm"
}: {
  providerId: ProviderId
  size?: LogoSize
}) {
  return (
    <LogoTile
      src={PROVIDER_LOGOS[providerId]}
      size={size}
      fallback={
        <Bot className={LOGO_ICON_CLASSES[size] + " text-muted-foreground"} />
      }
    />
  )
}

function McpLogo({
  server,
  size = "md"
}: {
  server: McpServerConfig
  size?: LogoSize
}) {
  const src = server.kind === "remote" ? undefined : MCP_LOGOS[server.id]
  return (
    <LogoTile
      src={src}
      size={size}
      fallback={
        <Server
          className={LOGO_ICON_CLASSES[size] + " text-muted-foreground"}
        />
      }
    />
  )
}

function RecommendedBadge() {
  const { t } = useI18n()
  return (
    <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-primary">
      {t("llm.recommended")}
    </span>
  )
}

function DiscountBadge() {
  const { t } = useI18n()
  return (
    <span className="shrink-0 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-emerald-700 dark:text-emerald-400">
      {t("llm.discount")}
    </span>
  )
}

function ProviderSelect({
  value,
  onChange
}: {
  value: ProviderId
  onChange: (providerId: ProviderId) => void
}) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const index = PROVIDER_LIST.findIndex((item) => item.id === value)
    setHighlightedIndex(index >= 0 ? index : 0)
  }, [open, value])

  const chooseProvider = (providerId: ProviderId) => {
    onChange(providerId)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault()
        setOpen(true)
      }
      return
    }

    if (event.key === "Escape") {
      event.preventDefault()
      setOpen(false)
      buttonRef.current?.focus()
      return
    }
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setHighlightedIndex((current) => (current + 1) % PROVIDER_LIST.length)
      return
    }
    if (event.key === "ArrowUp") {
      event.preventDefault()
      setHighlightedIndex(
        (current) => (current - 1 + PROVIDER_LIST.length) % PROVIDER_LIST.length
      )
      return
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      const item = PROVIDER_LIST[highlightedIndex]
      if (item) chooseProvider(item.id)
    }
  }

  const activeOptionId = open
    ? "provider-option-" + PROVIDER_LIST[highlightedIndex]?.id
    : undefined

  return (
    <div ref={rootRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        id="llm-provider"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="llm-provider-listbox"
        aria-activedescendant={activeOptionId}
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
        <ProviderLogo providerId={value} size="sm" />
        <span className="truncate">{getProviderLabel(value, t)}</span>
        {PROVIDERS[value].recommended && <RecommendedBadge />}
        {PROVIDERS[value].discount && <DiscountBadge />}
        <ChevronDown
          className={
            "ms-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform " +
            (open ? "rotate-180" : "")
          }
        />
      </button>

      {open && (
        <ul
          id="llm-provider-listbox"
          role="listbox"
          aria-label={t("llm.providerAriaLabel")}
          className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
          {PROVIDER_LIST.map((item, index) => {
            const isSelected = item.id === value
            const isHighlighted = index === highlightedIndex
            return (
              <li
                key={item.id}
                id={"provider-option-" + item.id}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => chooseProvider(item.id)}
                className={
                  "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm " +
                  (isHighlighted ? "bg-muted" : "")
                }>
                <ProviderLogo providerId={item.id} size="sm" />
                <span className="min-w-0 flex-1 truncate">
                  {getProviderLabel(item.id, t)}
                </span>
                {item.recommended && <RecommendedBadge />}
                {item.discount && <DiscountBadge />}
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

interface FormFieldLink {
  href: string
  label: string
}

interface BuiltinKeyFormDescriptor {
  id: string
  label: string
  optional: boolean
  description: string
  links: FormFieldLink[]
  placeholder: string
}

function builtinNeedsApiKey(builtin: BuiltinMcpConfig) {
  if (builtin.kind === "builtin-tavily") return true
  if (builtin.kind === "builtin-local") {
    return Boolean(getBuiltinProvider(builtin.providerId)?.requiresApiKey)
  }
  if (builtin.kind === "builtin-remote") {
    return Boolean(getBuiltinRemoteProvider(builtin.providerId)?.requiresApiKey)
  }
  return false
}

function describeBuiltinKeyForm(
  builtin: BuiltinMcpConfig,
  t: Translator
): BuiltinKeyFormDescriptor | null {
  if (builtin.kind === "builtin-tavily") {
    return {
      id: "tavily-api-key",
      label: t("mcp.tavilyApiKeyLabel"),
      optional: false,
      description: t("validation.tavilyKeyRequired"),
      links: [
        { href: TAVILY_API_KEY_URL, label: t("mcp.getApiKey") },
        { href: TAVILY_DOCS_URL, label: t("mcp.tavilyDocs") }
      ],
      placeholder: t("mcp.tavilyKeyPlaceholder")
    }
  }
  if (builtin.kind === "builtin-exa") {
    return {
      id: "exa-api-key",
      label: t("mcp.exaApiKeyLabel"),
      optional: true,
      description: t("mcp.exaHelp"),
      links: [
        { href: EXA_API_KEY_URL, label: t("mcp.getApiKey") },
        { href: EXA_DOCS_URL, label: t("mcp.exaDocs") }
      ],
      placeholder: t("mcp.exaKeyPlaceholder")
    }
  }
  if (builtin.kind === "builtin-remote") {
    const provider = getBuiltinRemoteProvider(builtin.providerId)
    if (!provider || !provider.requiresApiKey) return null
    return {
      id: `${provider.id}-api-key`,
      label: t(provider.apiKeyLabelKey),
      optional: false,
      description: t(provider.apiKeyHelpKey),
      links: [
        { href: provider.apiKeyUrl, label: t("mcp.getApiKey") },
        { href: provider.docsUrl, label: t(provider.docsLabelKey) }
      ],
      placeholder: t(provider.apiKeyPlaceholderKey)
    }
  }
  const provider = getBuiltinProvider(builtin.providerId)
  if (!provider) return null
  return {
    id: `${provider.id}-api-key`,
    label: t(provider.apiKeyLabelKey),
    optional: !provider.requiresApiKey,
    description: t(provider.apiKeyHelpKey),
    links: [
      { href: provider.apiKeyUrl, label: t("mcp.getApiKey") },
      { href: provider.docsUrl, label: t(provider.docsLabelKey) }
    ],
    placeholder: t(provider.apiKeyPlaceholderKey)
  }
}

function FormField({
  id,
  label,
  description,
  links,
  children
}: {
  id: string
  label: ReactNode
  description?: ReactNode
  links?: FormFieldLink[]
  children: ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      {children}
      {links && links.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
          {links.map((link, index) => (
            <span key={link.href} className="inline-flex items-center gap-1.5">
              {index > 0 && <span aria-hidden="true">·</span>}
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-foreground">
                {link.label}
              </a>
            </span>
          ))}
        </p>
      )}
    </div>
  )
}

function PasswordInput({
  id,
  value,
  placeholder,
  onChange
}: {
  id: string
  value: string
  placeholder: string
  onChange: (value: string) => void
}) {
  const { t } = useI18n()
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="pe-9"
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        title={visible ? t("common.hide") : t("common.show")}>
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}

function KeyValueEditor({
  kind,
  entries,
  onChange
}: {
  kind: "header" | "query"
  entries: KeyValueEntry[]
  onChange: (entries: KeyValueEntry[]) => void
}) {
  const { t } = useI18n()
  const title = kind === "header" ? t("mcp.headersTitle") : t("mcp.queryTitle")
  const addLabel = kind === "header" ? t("mcp.addHeader") : t("mcp.addQuery")
  const emptyLabel = kind === "header" ? t("mcp.noHeaders") : t("mcp.noQuery")
  const namePlaceholder =
    kind === "header"
      ? t("mcp.headerNamePlaceholder")
      : t("mcp.queryNamePlaceholder")

  const addRow = () => onChange([...entries, { name: "", value: "" }])
  const updateRow = (index: number, patch: Partial<KeyValueEntry>) =>
    onChange(
      entries.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...patch } : entry
      )
    )
  const removeRow = (index: number) =>
    onChange(entries.filter((_, entryIndex) => entryIndex !== index))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>{title}</Label>
        <Button type="button" variant="ghost" size="sm" onClick={addRow}>
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </Button>
      </div>
      {entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">{emptyLabel}</p>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                aria-label={title + " " + (index + 1)}
                placeholder={namePlaceholder}
                value={entry.name}
                onChange={(event) =>
                  updateRow(index, { name: event.target.value })
                }
                className="w-2/5"
              />
              <Input
                aria-label={title + " " + (index + 1) + " value"}
                placeholder={t("mcp.valuePlaceholder")}
                value={entry.value}
                onChange={(event) =>
                  updateRow(index, { value: event.target.value })
                }
                className="flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeRow(index)}
                title={t("common.remove")}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ToolList({ tools }: { tools: McpTool[] }) {
  const { t } = useI18n()
  if (tools.length === 0) {
    return <p className="text-xs text-muted-foreground">{t("mcp.noTools")}</p>
  }

  return (
    <ul className="space-y-2">
      {tools.map((tool) => (
        <li key={tool.name} className="rounded-lg border bg-muted/40 px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
            <Wrench className="h-3 w-3 shrink-0 text-muted-foreground" />
            <span className="break-all">{tool.name}</span>
            {tool.title && (
              <span className="font-normal text-muted-foreground">
                · {tool.title}
              </span>
            )}
          </div>
          {tool.description && (
            <p
              className="mt-1 line-clamp-3 whitespace-pre-wrap break-words text-xs text-muted-foreground"
              title={tool.description}>
              {tool.description}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

function ConnectionSummary({
  connection,
  compact = false
}: {
  connection?: ConnectionState
  compact?: boolean
}) {
  const { t } = useI18n()
  if (!connection) {
    return (
      <span className="text-xs text-muted-foreground">
        {t("common.notConnected")}
      </span>
    )
  }
  if (connection.loading) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        {t("common.connecting")}
      </span>
    )
  }
  if (connection.error) {
    return (
      <span className="inline-flex max-w-full items-start gap-1.5 text-xs text-red-600 dark:text-red-400">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span className={compact ? "line-clamp-2 break-words" : "break-words"}>
          {connection.error}
        </span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
      <CheckCircle className="h-3.5 w-3.5 shrink-0" />
      {t("common.connectedTools", {
        count: connection.tools?.length ?? 0
      })}
    </span>
  )
}

function McpServerTile({
  server,
  connection,
  errors,
  onToggle,
  onRefresh,
  onConfigure
}: {
  server: McpServerConfig
  connection?: ConnectionState
  errors: string[]
  onToggle: (enabled: boolean) => void
  onRefresh: () => void
  onConfigure: () => void
}) {
  const { t } = useI18n()
  const builtin = isBuiltinMcpConfig(server) ? server : null
  const keyForm = builtin ? describeBuiltinKeyForm(builtin, t) : null
  const liveErrors = validateMcpServerConfig(server, { t })
  const enableErrors = validateMcpServerConfig(server, {
    forEnable: true,
    t
  })
  const canEnable = builtin
    ? enableErrors.length === 0
    : liveErrors.length === 0
  const displayErrors = Array.from(new Set([...liveErrors, ...errors]))
  const refreshDisabled =
    !server.enabled ||
    Boolean(connection?.loading) ||
    liveErrors.length > 0 ||
    !canEnable
  const serverUrl = getMcpServerUrl(server)
  const name = getMcpServerName(server) || t("common.newMcpServer")
  const description = getMcpServerDescription(server, t)

  return (
    <div className="flex min-h-[176px] flex-col gap-3 rounded-xl border p-4 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <McpLogo server={server} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-medium">{name}</span>
              {builtin && (
                <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
                  {t("common.builtIn")}
                </span>
              )}
            </div>
            <p
              className="truncate text-xs text-muted-foreground"
              title={serverUrl}>
              {displayUrl(serverUrl)}
            </p>
          </div>
        </div>
        <Switch
          checked={server.enabled}
          disabled={!canEnable && !server.enabled}
          onCheckedChange={onToggle}
          aria-label={
            getMcpServerName(server)
              ? t("mcp.enableServer", { server: getMcpServerName(server) })
              : t("mcp.enableServerGeneric")
          }
        />
      </div>

      {description && (
        <p
          className="line-clamp-2 text-xs text-muted-foreground"
          title={description}>
          {description}
        </p>
      )}

      <div className="min-h-0 flex-1 space-y-1.5">
        <ConnectionSummary connection={connection} compact />
        {builtin && keyForm && !builtin.apiKey.trim() && (
          <p
            className={
              "text-xs " +
              (builtinNeedsApiKey(builtin)
                ? "text-amber-600 dark:text-amber-400"
                : "text-muted-foreground")
            }>
            {builtinNeedsApiKey(builtin)
              ? t("mcp.addApiKeyToEnable")
              : t("mcp.apiKeyOptional")}
          </p>
        )}
        {displayErrors.length > 0 && (
          <p
            className="line-clamp-2 break-words text-xs text-red-600 dark:text-red-400"
            title={displayErrors.join(" ")}>
            {displayErrors[0]}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 border-t pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onConfigure}
          className="flex-1">
          {t("common.configure")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRefresh}
          disabled={refreshDisabled}
          title={t("mcp.refreshToolsTitle")}>
          {connection?.loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          {t("common.refresh")}
        </Button>
      </div>
    </div>
  )
}

function McpServerEditor({
  server,
  savedServer,
  dirty,
  connection,
  verificationTools,
  errors,
  submitError,
  verifying,
  confirmingDelete,
  onClose,
  onToggle,
  onApiKeyChange,
  onRemoteChange,
  onConfirm,
  onRefreshSaved,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete
}: {
  server: McpServerConfig
  savedServer: McpServerConfig | null
  dirty: boolean
  connection?: ConnectionState
  verificationTools?: McpTool[]
  errors: string[]
  submitError: string | null
  verifying: boolean
  confirmingDelete: boolean
  onClose: () => void
  onToggle: (enabled: boolean) => void
  onApiKeyChange: (value: string) => void
  onRemoteChange: (
    patch: Partial<
      Pick<
        RemoteMcpConfig,
        "name" | "url" | "description" | "headers" | "query"
      >
    >
  ) => void
  onConfirm: () => void
  onRefreshSaved: () => void
  onRequestDelete: () => void
  onCancelDelete: () => void
  onConfirmDelete: () => void
}) {
  const { t } = useI18n()
  const builtin = isBuiltinMcpConfig(server) ? server : null
  const remote = server.kind === "remote" ? server : null
  const builtinForm = builtin ? describeBuiltinKeyForm(builtin, t) : null
  const liveErrors = validateMcpServerConfig(server, { t })
  const canEnable = builtin
    ? validateMcpServerConfig(server, { forEnable: true, t }).length === 0
    : liveErrors.length === 0
  const displayErrors = Array.from(new Set([...liveErrors, ...errors]))
  const savedErrors = savedServer
    ? validateMcpServerConfig(savedServer, { forEnable: true, t })
    : []
  const refreshDisabled =
    dirty ||
    !savedServer ||
    !savedServer.enabled ||
    Boolean(connection?.loading) ||
    savedErrors.length > 0
  const confirmDisabled = verifying || (Boolean(savedServer) && !dirty)
  const name = getMcpServerName(server) || t("common.newMcpServer")
  const displayedTools = !dirty
    ? connection?.tools ?? verificationTools
    : undefined

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mcp-editor-title"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-background shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <McpLogo server={server} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="mcp-editor-title"
                  className="truncate text-base font-semibold">
                  {name}
                </h2>
                {builtin && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
                    {t("common.builtIn")}
                  </span>
                )}
              </div>
              <p
                className="truncate text-xs text-muted-foreground"
                title={getMcpServerUrl(server)}>
                {displayUrl(getMcpServerUrl(server))}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            title={t("common.close")}
            aria-label={t("mcp.closeEditorAria")}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-5 overflow-y-auto px-6 py-5">
          {builtin && builtinForm && (
            <FormField
              id={builtinForm.id}
              label={
                <>
                  {builtinForm.label}
                  {builtinForm.optional && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      {t("mcp.optional")}
                    </span>
                  )}
                </>
              }
              description={builtinForm.description}
              links={builtinForm.links}>
              <PasswordInput
                id={builtinForm.id}
                value={builtin.apiKey}
                placeholder={builtinForm.placeholder}
                onChange={onApiKeyChange}
              />
            </FormField>
          )}

          {remote && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={"server-name-" + remote.id}>
                    {t("mcp.serverNameLabel")}
                  </Label>
                  <Input
                    id={"server-name-" + remote.id}
                    value={remote.name}
                    placeholder={t("mcp.serverNamePlaceholder")}
                    onChange={(event) =>
                      onRemoteChange({ name: event.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={"server-url-" + remote.id}>
                    {t("mcp.serverUrlLabel")}
                  </Label>
                  <Input
                    id={"server-url-" + remote.id}
                    value={remote.url}
                    placeholder={t("mcp.serverUrlPlaceholder")}
                    onChange={(event) =>
                      onRemoteChange({ url: event.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor={"server-description-" + remote.id}>
                  {t("mcp.serverDescriptionLabel")}
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    {t("mcp.optional")}
                  </span>
                </Label>
                <Input
                  id={"server-description-" + remote.id}
                  value={remote.description || ""}
                  placeholder={t("mcp.serverDescriptionPlaceholder")}
                  onChange={(event) =>
                    onRemoteChange({ description: event.target.value })
                  }
                />
              </div>
              <KeyValueEditor
                kind="header"
                entries={remote.headers}
                onChange={(headers) => onRemoteChange({ headers })}
              />
              <KeyValueEditor
                kind="query"
                entries={remote.query}
                onChange={(query) => onRemoteChange({ query })}
              />
            </div>
          )}

          {displayErrors.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              <ul className="list-disc space-y-1 ps-4">
                {displayErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {submitError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              <p className="whitespace-pre-wrap break-words">{submitError}</p>
            </div>
          )}

          <div className="space-y-3 border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Switch
                  checked={server.enabled}
                  disabled={!canEnable && !server.enabled}
                  onCheckedChange={onToggle}
                  aria-label={
                    getMcpServerName(server)
                      ? t("mcp.enableServer", {
                          server: getMcpServerName(server)
                        })
                      : t("mcp.enableServerGeneric")
                  }
                />
                <span className="text-xs text-muted-foreground">
                  {server.enabled ? t("common.enabled") : t("common.disabled")}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={onConfirm}
                  disabled={confirmDisabled}>
                  {verifying ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle className="h-3.5 w-3.5" />
                  )}
                  {verifying
                    ? t("mcp.verifying")
                    : savedServer && !dirty
                      ? t("mcp.noChanges")
                      : t("mcp.confirmVerify")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRefreshSaved}
                  disabled={refreshDisabled}
                  title={
                    dirty
                      ? t("mcp.refreshNeedsConfirm")
                      : t("mcp.refreshToolsTitle")
                  }>
                  {connection?.loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  {connection?.loading
                    ? t("common.connecting")
                    : t("mcp.refreshTools")}
                </Button>
                {remote &&
                  savedServer &&
                  (confirmingDelete ? (
                    <>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={onConfirmDelete}>
                        {t("common.confirmDelete")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onCancelDelete}>
                        {t("common.cancel")}
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={onRequestDelete}
                      title={t("mcp.deleteTitle")}>
                      <Trash2 className="h-3.5 w-3.5" />
                      {t("common.delete")}
                    </Button>
                  ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("mcp.confirmHint")}
            </p>
          </div>

          {!dirty && connection && (
            <ConnectionSummary connection={connection} />
          )}
          {!connection && verificationTools !== undefined && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="h-3.5 w-3.5 shrink-0" />
              {t("common.verifiedTools", {
                count: verificationTools.length
              })}
            </span>
          )}

          {displayedTools !== undefined && (
            <div className="space-y-2 border-t pt-4">
              <div className="text-xs font-medium text-muted-foreground">
                {t("common.toolsHeading", {
                  count: displayedTools.length
                })}
              </div>
              <ToolList tools={displayedTools} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function OptionsPage() {
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    () => getSettingsTabFromLocation() ?? "general"
  )
  const [showWelcome, setShowWelcome] = useState<boolean>(() =>
    isWelcomeFromLocation()
  )

  const handleOpenSidePanel = async () => {
    try {
      const currentWindow = await chrome.windows.getCurrent()
      if (currentWindow.id !== undefined && chrome.sidePanel?.open) {
        await chrome.sidePanel.open({ windowId: currentWindow.id })
      }
    } catch {
      // Some browsers restrict programmatic sidePanel.open without gesture context.
    }
  }

  useEffect(() => {
    const handleHashChange = () => {
      const tab = getSettingsTabFromLocation()
      if (tab) setActiveTab(tab)
    }
    window.addEventListener("hashchange", handleHashChange)
    return () => window.removeEventListener("hashchange", handleHashChange)
  }, [])

  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>(
    createDefaultGeneralSettings()
  )
  const [generalSaveState, setGeneralSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle")
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [asrApiKeyDraft, setAsrApiKeyDraft] = useState("")
  const [asrKeyVisible, setAsrKeyVisible] = useState(false)
  const [asrSaving, setAsrSaving] = useState(false)
  const [asrSaved, setAsrSaved] = useState(false)
  const [asrError, setAsrError] = useState<string | null>(null)
  const [systemPromptDraft, setSystemPromptDraft] =
    useState(BASE_SYSTEM_PROMPT)
  const [agentSaving, setAgentSaving] = useState(false)
  const [agentSaved, setAgentSaved] = useState(false)
  const [agentError, setAgentError] = useState<string | null>(null)

  const [provider, setProvider] = useState<ProviderId>("openrouter")
  const [drafts, setDrafts] = useState<ProviderDrafts>({})
  const [savedProviders, setSavedProviders] = useState<ProviderDrafts>({})
  const [llmSaving, setLlmSaving] = useState(false)
  const [llmSaved, setLlmSaved] = useState(false)
  const [llmError, setLlmError] = useState<string | null>(null)

  const [mcpSettings, setMcpSettings] = useState<McpSettings>({
    version: 1,
    servers: []
  })
  const [mcpSaveState, setMcpSaveState] = useState<"idle" | "saved" | "error">(
    "idle"
  )
  const [mcpSaveError, setMcpSaveError] = useState<string | null>(null)
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>({})
  const [connections, setConnections] = useState<
    Record<string, ConnectionState>
  >({})
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [editingServerId, setEditingServerId] = useState<string | null>(null)
  const [editorDraft, setEditorDraft] = useState<McpServerConfig | null>(null)
  const [editorSubmitError, setEditorSubmitError] = useState<string | null>(
    null
  )
  const [editorVerification, setEditorVerification] =
    useState<EditorVerification | null>(null)
  const [editorConfirming, setEditorConfirming] = useState(false)

  const locale = resolveLocale(generalSettings.language)
  const { t } = useTranslator(locale)

  const managerRef = useRef<McpManager | null>(null)
  if (!managerRef.current) managerRef.current = new McpManager()

  const mcpLoadedRef = useRef(false)
  const lastSavedMcpRef = useRef("")
  const mcpSettingsRef = useRef<McpSettings>({ version: 1, servers: [] })
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const llmSavedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const generalSavedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const abortsRef = useRef<Record<string, AbortController>>({})
  const verifyAbortRef = useRef<AbortController | null>(null)
  const editorSessionRef = useRef(0)

  useEffect(() => {
    let cancelled = false

    loadAppSettings()
      .then((settings) => {
        if (cancelled) return
        setGeneralSettings(settings.general)
        setAsrApiKeyDraft(settings.general.asrApiKey || "")
        setSystemPromptDraft(
          settings.general.systemPrompt || BASE_SYSTEM_PROMPT
        )
        setProvider(settings.llm.provider)
        setDrafts(settings.llm.providers)
        setSavedProviders(settings.llm.providers)
        setMcpSettings(settings.mcp)
        mcpSettingsRef.current = settings.mcp
        lastSavedMcpRef.current = JSON.stringify(settings.mcp)
        mcpLoadedRef.current = true
        setLoaded(true)

        const manager = managerRef.current
        if (!manager) return
        manager.setServers(settings.mcp.servers)

        const enabled = settings.mcp.servers.filter((server) => server.enabled)
        if (enabled.length === 0) return

        setConnections((prev) => {
          const next = { ...prev }
          for (const server of enabled) {
            next[server.id] = { loading: true }
          }
          return next
        })

        manager
          .discoverEnabled()
          .then((result) => {
            if (cancelled) return
            setConnections((prev) => {
              const next = { ...prev }
              for (const connection of result.servers) {
                next[connection.serverId] = {
                  loading: false,
                  tools: connection.tools,
                  connectedAt: connection.connectedAt
                }
              }
              for (const failure of result.failures) {
                next[failure.serverId] = {
                  loading: false,
                  error: failure.error
                }
              }
              return next
            })
          })
          .catch(() => {})
      })
      .catch((error) => {
        if (cancelled) return
        setLoadError(
          error instanceof Error
            ? error.message
            : t("common.failedToLoadSettings")
        )
        setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    managerRef.current?.setServers(mcpSettings.servers)
  }, [mcpSettings, loaded])

  useEffect(() => {
    if (!loaded || !mcpLoadedRef.current) return
    const serialized = JSON.stringify(mcpSettings)
    if (serialized === lastSavedMcpRef.current) return

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    setMcpSaveState("idle")
    saveTimerRef.current = setTimeout(() => {
      saveMcpSettings(mcpSettings)
        .then((saved) => {
          lastSavedMcpRef.current = JSON.stringify(saved)
          setMcpSaveState("saved")
          setMcpSaveError(null)
        })
        .catch((error) => {
          setMcpSaveState("error")
          setMcpSaveError(
            error instanceof Error ? error.message : t("mcp.saveError")
          )
        })
    }, 400)

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [mcpSettings, loaded, t])

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      if (llmSavedTimerRef.current) clearTimeout(llmSavedTimerRef.current)
      if (generalSavedTimerRef.current) {
        clearTimeout(generalSavedTimerRef.current)
      }
      verifyAbortRef.current?.abort()
      const controllers = Object.values(abortsRef.current)
      abortsRef.current = {}
      for (const controller of controllers) controller.abort()
      void managerRef.current?.closeAll()
    }
  }, [])

  const handleGeneralChange = async (patch: Partial<GeneralSettings>) => {
    if (generalSaveState === "saving") return
    const next = { ...generalSettings, ...patch }
    setGeneralSaveState("saving")
    setGeneralError(null)
    try {
      const saved = await saveGeneralSettings(next)
      setGeneralSettings(saved)
      setGeneralSaveState("saved")
      if (generalSavedTimerRef.current) {
        clearTimeout(generalSavedTimerRef.current)
      }
      generalSavedTimerRef.current = setTimeout(
        () => setGeneralSaveState("idle"),
        2000
      )
    } catch (error) {
      setGeneralSaveState("error")
      setGeneralError(
        error instanceof Error ? error.message : t("general.saveError")
      )
    }
  }

  const handleSaveAsrKey = async () => {
    setAsrSaving(true)
    setAsrSaved(false)
    setAsrError(null)
    try {
      const saved = await saveGeneralSettings({
        ...generalSettings,
        asrApiKey: asrApiKeyDraft.trim()
      })
      setGeneralSettings(saved)
      setAsrApiKeyDraft(saved.asrApiKey)
      setAsrSaved(true)
    } catch (error) {
      setAsrError(
        error instanceof Error ? error.message : t("general.saveError")
      )
    } finally {
      setAsrSaving(false)
    }
  }

  const handleSaveAgent = async () => {
    setAgentSaving(true)
    setAgentSaved(false)
    setAgentError(null)
    try {
      const saved = await saveGeneralSettings({
        ...generalSettings,
        systemPrompt: systemPromptDraft.trim()
      })
      setGeneralSettings(saved)
      setSystemPromptDraft(saved.systemPrompt || BASE_SYSTEM_PROMPT)
      setAgentSaved(true)
    } catch (error) {
      setAgentError(
        error instanceof Error ? error.message : t("general.saveError")
      )
    } finally {
      setAgentSaving(false)
    }
  }

  const definition = PROVIDERS[provider]
  const draft = getDraft(drafts, provider)

  const handleProviderChange = (next: ProviderId) => {
    setProvider(next)
    setLlmError(null)
    setLlmSaved(false)
  }

  const updateDraft = (patch: Partial<ProviderConfig>) => {
    setDrafts((prev) => ({
      ...prev,
      [provider]: { ...getDraft(prev, provider), ...patch }
    }))
    setLlmError(null)
    setLlmSaved(false)
  }

  const handleSaveLlm = async () => {
    if (llmSaving) return
    const errors = validateProviderConfig(provider, draft, t)
    if (errors.length > 0) {
      setLlmError(errors.join(" "))
      setLlmSaved(false)
      return
    }

    setLlmSaving(true)
    setLlmError(null)
    try {
      const normalized = normalizeProviderForSave(provider, draft, t)
      const saved = await saveLlmSettings({
        version: 2,
        provider,
        providers: { ...savedProviders, [provider]: normalized }
      })
      setSavedProviders(saved.providers)
      setDrafts((prev) => ({ ...prev, [provider]: normalized }))
      setLlmSaved(true)
      if (llmSavedTimerRef.current) clearTimeout(llmSavedTimerRef.current)
      llmSavedTimerRef.current = setTimeout(() => setLlmSaved(false), 2000)
    } catch (error) {
      setLlmSaved(false)
      setLlmError(error instanceof Error ? error.message : t("llm.saveError"))
    } finally {
      setLlmSaving(false)
    }
  }

  const connectServer = async (server: McpServerConfig) => {
    const manager = managerRef.current
    if (!manager) return

    const errors = validateMcpServerConfig(server, {
      forEnable: true,
      t
    })
    if (errors.length > 0) {
      setServerErrors((prev) => ({ ...prev, [server.id]: errors }))
      setConnections((prev) => ({
        ...prev,
        [server.id]: { loading: false, error: errors[0] }
      }))
      return
    }

    setServerErrors((prev) => {
      if (!(server.id in prev)) return prev
      const next = { ...prev }
      delete next[server.id]
      return next
    })

    abortsRef.current[server.id]?.abort()
    const controller = new AbortController()
    abortsRef.current[server.id] = controller
    setConnections((prev) => ({
      ...prev,
      [server.id]: { loading: true }
    }))

    try {
      const connection = await manager.refreshTools(server, controller.signal)
      if (controller.signal.aborted) return
      setConnections((prev) => ({
        ...prev,
        [server.id]: {
          loading: false,
          tools: connection.tools,
          connectedAt: connection.connectedAt
        }
      }))
    } catch (error) {
      if (controller.signal.aborted) return
      setConnections((prev) => ({
        ...prev,
        [server.id]: { loading: false, error: describeMcpError(error) }
      }))
    } finally {
      if (abortsRef.current[server.id] === controller) {
        delete abortsRef.current[server.id]
      }
    }
  }

  const applyMcpSettings = (next: McpSettings) => {
    mcpSettingsRef.current = next
    setMcpSettings(next)
  }

  const handleToggleServer = (server: McpServerConfig, enabled: boolean) => {
    if (enabled) {
      const errors = validateMcpServerConfig(server, {
        forEnable: true,
        t
      })
      if (errors.length > 0) {
        setServerErrors((prev) => ({ ...prev, [server.id]: errors }))
        return
      }
    }

    const updated = setServerEnabled(server, enabled)
    const prev = mcpSettingsRef.current
    applyMcpSettings({
      version: 1,
      servers: prev.servers.map((current) =>
        current.id === server.id ? updated : current
      )
    })

    setServerErrors((prev) => {
      if (!(server.id in prev)) return prev
      const next = { ...prev }
      delete next[server.id]
      return next
    })

    if (!enabled) {
      abortsRef.current[server.id]?.abort()
      managerRef.current?.invalidate(server.id)
      setConnections((prev) => {
        if (!(server.id in prev)) return prev
        const next = { ...prev }
        delete next[server.id]
        return next
      })
      return
    }

    setConnections((prev) => {
      if (!(server.id in prev)) return prev
      const next = { ...prev }
      delete next[server.id]
      return next
    })
    void connectServer(updated)
  }

  const resetEditorState = () => {
    verifyAbortRef.current?.abort()
    verifyAbortRef.current = null
    editorSessionRef.current += 1
    setEditorConfirming(false)
    setEditorDraft(null)
    setEditorSubmitError(null)
    setEditorVerification(null)
    setEditingServerId(null)
    setConfirmDeleteId(null)
  }

  const openEditor = (server: McpServerConfig) => {
    verifyAbortRef.current?.abort()
    verifyAbortRef.current = null
    editorSessionRef.current += 1
    setEditingServerId(server.id)
    setEditorDraft(cloneServerConfig(server))
    setEditorSubmitError(null)
    setEditorVerification(null)
    setEditorConfirming(false)
    setConfirmDeleteId(null)
  }

  const handleAddServer = () => {
    const server: RemoteMcpConfig = {
      id: createMcpServerId(),
      kind: "remote",
      name: "",
      url: "",
      description: "",
      enabled: false,
      headers: [],
      query: []
    }
    verifyAbortRef.current?.abort()
    verifyAbortRef.current = null
    editorSessionRef.current += 1
    setEditingServerId(server.id)
    setEditorDraft(server)
    setEditorSubmitError(null)
    setEditorVerification(null)
    setEditorConfirming(false)
    setConfirmDeleteId(null)
  }

  const closeEditor = () => {
    resetEditorState()
  }

  const updateEditorDraft = (
    updater: (current: McpServerConfig) => McpServerConfig
  ) => {
    setEditorDraft((current) => (current ? updater(current) : current))
    setEditorSubmitError(null)
    setEditorVerification(null)
    setConfirmDeleteId(null)
  }

  const handleConfirmEditor = async () => {
    const draftServer = editorDraft
    if (!draftServer || editorConfirming) return
    const manager = managerRef.current
    if (!manager) return

    const session = editorSessionRef.current
    const normalized = normalizeMcpServerConfig(draftServer)
    const localErrors = validateMcpServerConfig(normalized, {
      forVerify: true,
      t
    })
    if (localErrors.length > 0) {
      setEditorSubmitError(localErrors.join(" "))
      return
    }

    verifyAbortRef.current?.abort()
    const controller = new AbortController()
    verifyAbortRef.current = controller
    setEditorConfirming(true)
    setEditorSubmitError(null)
    setEditorVerification(null)

    let phase: "verify" | "save" = "verify"
    try {
      const verification = await manager.verifyConfig(
        normalized,
        controller.signal
      )
      if (controller.signal.aborted || session !== editorSessionRef.current) {
        return
      }

      phase = "save"
      const previous = mcpSettingsRef.current
      const exists = previous.servers.some(
        (server) => server.id === normalized.id
      )
      const configToSave = setServerEnabled(normalized, true)
      const nextServers = exists
        ? previous.servers.map((server) =>
            server.id === normalized.id ? configToSave : server
          )
        : [...previous.servers, configToSave]
      const nextSettings: McpSettings = {
        version: 1,
        servers: nextServers
      }

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
        saveTimerRef.current = null
      }

      const saved = await saveMcpSettings(nextSettings)
      mcpSettingsRef.current = saved
      lastSavedMcpRef.current = JSON.stringify(saved)
      setMcpSettings(saved)
      setMcpSaveState("saved")
      setMcpSaveError(null)

      const savedConfig =
        saved.servers.find((server) => server.id === normalized.id) ||
        configToSave
      managerRef.current?.invalidate(savedConfig.id)

      setServerErrors((prev) => {
        if (!(savedConfig.id in prev)) return prev
        const next = { ...prev }
        delete next[savedConfig.id]
        return next
      })

      if (savedConfig.enabled) {
        setConnections((prev) => ({
          ...prev,
          [savedConfig.id]: {
            loading: false,
            tools: verification.tools,
            connectedAt: verification.connectedAt
          }
        }))
      } else {
        setConnections((prev) => {
          if (!(savedConfig.id in prev)) return prev
          const next = { ...prev }
          delete next[savedConfig.id]
          return next
        })
      }

      if (session === editorSessionRef.current) {
        setEditorDraft(savedConfig)
        setEditorVerification({
          serverId: savedConfig.id,
          tools: verification.tools,
          connectedAt: verification.connectedAt
        })
        setEditorSubmitError(null)
        setEditorConfirming(false)
        setConfirmDeleteId(null)
      }
    } catch (error) {
      if (controller.signal.aborted || session !== editorSessionRef.current) {
        return
      }
      const prefix =
        phase === "save" ? t("mcp.saveError") : t("mcp.verifyFailed")
      setEditorSubmitError(prefix + " " + describeMcpError(error))
      setEditorConfirming(false)
    } finally {
      if (verifyAbortRef.current === controller) {
        verifyAbortRef.current = null
      }
      if (session === editorSessionRef.current) {
        setEditorConfirming(false)
      }
    }
  }

  const handleDeleteServer = (id: string) => {
    abortsRef.current[id]?.abort()
    managerRef.current?.invalidate(id)
    const prev = mcpSettingsRef.current
    applyMcpSettings({
      version: 1,
      servers: prev.servers.filter((server) => server.id !== id)
    })
    setConnections((prev) => {
      if (!(id in prev)) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
    setServerErrors((prev) => {
      if (!(id in prev)) return prev
      const next = { ...prev }
      delete next[id]
      return next
    })
    setConfirmDeleteId(null)
    if (editingServerId === id) {
      resetEditorState()
    }
  }

  const editorSavedServer = editingServerId
    ? mcpSettings.servers.find((server) => server.id === editingServerId) ||
      null
    : null
  const editorDirty = editorDraft
    ? JSON.stringify(editorDraft) !== JSON.stringify(editorSavedServer)
    : false

  if (!loaded) {
    return (
      <I18nProvider locale={locale}>
        <div className="flex h-screen items-center justify-center">
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        </div>
      </I18nProvider>
    )
  }

  if (loadError) {
    return (
      <I18nProvider locale={locale}>
        <div className="flex h-screen items-center justify-center px-6">
          <div className="flex max-w-md items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0">
              <div className="font-medium">
                {t("common.failedToLoadSettings")}
              </div>
              <div className="mt-1 break-words">{loadError}</div>
            </div>
          </div>
        </div>
      </I18nProvider>
    )
  }

  return (
    <I18nProvider locale={locale}>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">{t("settings.title")}</h1>
              <p className="text-xs text-muted-foreground">
                {t("settings.subtitle")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="https://ko-fi.com/I4A32DC5Y3"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ea723f] px-3 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#d96432]"
              title="Buy me a coffee">
              <Coffee className="h-4 w-4" />
              <span>Buy me a coffee</span>
            </a>
            <a
              href="https://github.com/alen-hh/sidepanel-agent"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#24292f] px-3 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#1b1f23]"
              title="Star on GitHub">
              <Github className="h-4 w-4" />
              <span>Star</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div
            role="tablist"
            aria-label={t("settings.tabsLabel")}
            className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-1 md:w-52 md:shrink-0">
            <button
              type="button"
              role="tab"
              id="settings-tab-general"
              aria-selected={activeTab === "general"}
              aria-controls="settings-panel-general"
              onClick={() => setActiveTab("general")}
              className={
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors " +
                (activeTab === "general"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground")
              }>
              <Settings className="h-4 w-4 shrink-0" />
              {t("tab.general")}
            </button>
            <button
              type="button"
              role="tab"
              id="settings-tab-agent"
              aria-selected={activeTab === "agent"}
              aria-controls="settings-panel-agent"
              onClick={() => setActiveTab("agent")}
              className={
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors " +
                (activeTab === "agent"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground")
              }>
              <Brain className="h-4 w-4 shrink-0" />
              {t("tab.agent")}
            </button>
            <button
              type="button"
              role="tab"
              id="settings-tab-llm"
              aria-selected={activeTab === "llm"}
              aria-controls="settings-panel-llm"
              onClick={() => setActiveTab("llm")}
              className={
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors " +
                (activeTab === "llm"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground")
              }>
              <Bot className="h-4 w-4 shrink-0" />
              {t("tab.llm")}
            </button>
            <button
              type="button"
              role="tab"
              id="settings-tab-mcp"
              aria-selected={activeTab === "mcp"}
              aria-controls="settings-panel-mcp"
              onClick={() => setActiveTab("mcp")}
              className={
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors " +
                (activeTab === "mcp"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground")
              }>
              <Wrench className="h-4 w-4 shrink-0" />
              {t("tab.mcp")}
            </button>
            <button
              type="button"
              role="tab"
              id="settings-tab-skills"
              aria-selected={activeTab === "skills"}
              aria-controls="settings-panel-skills"
              onClick={() => setActiveTab("skills")}
              className={
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors " +
                (activeTab === "skills"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground")
              }>
              <Sparkles className="h-4 w-4 shrink-0" />
              {t("tab.skills")}
            </button>
          </div>
          <div className="min-w-0 flex-1">
            {showWelcome && (
              <div className="mb-6 max-w-2xl rounded-xl border border-primary/20 bg-primary/5 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Sparkles className="h-4 w-4 text-primary" />
                      {t("welcome.title")}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {t("welcome.description")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowWelcome(false)}
                    className="shrink-0 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label={t("common.close")}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    {t("welcome.privacy")}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleOpenSidePanel()}>
                    {t("welcome.openSidepanel")}
                  </Button>
                </div>
              </div>
            )}

            {activeTab === "general" && (
              <div
                role="tabpanel"
                id="settings-panel-general"
                aria-labelledby="settings-tab-general"
                className="max-w-2xl space-y-6">
                <section className="space-y-6 rounded-xl border p-6">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Settings className="h-4 w-4" />
                    {t("general.heading")}
                  </div>

                  <div className="flex items-start justify-between gap-4 rounded-lg border bg-muted/20 p-4">
                    <div className="min-w-0 space-y-1">
                      <Label
                        htmlFor="auto-read-page"
                        className="text-sm font-medium">
                        {t("general.autoReadLabel")}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {t("general.autoReadDescription")}
                      </p>
                    </div>
                    <Switch
                      id="auto-read-page"
                      checked={generalSettings.autoReadPageContext}
                      disabled={generalSaveState === "saving"}
                      onCheckedChange={(checked) =>
                        void handleGeneralChange({
                          autoReadPageContext: checked
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="follow-up-behavior">
                      {t("general.followUpLabel")}
                    </Label>
                    <select
                      id="follow-up-behavior"
                      value={generalSettings.followUpBehavior}
                      disabled={generalSaveState === "saving"}
                      onChange={(event) =>
                        void handleGeneralChange({
                          followUpBehavior: event.target
                            .value as FollowUpBehavior
                        })
                      }
                      className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                      <option value="queue">
                        {t("general.followUpQueue")}
                      </option>
                      <option value="interrupt">
                        {t("general.followUpInterrupt")}
                      </option>
                    </select>
                    <p className="text-xs text-muted-foreground">
                      {t("general.followUpDescription")}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="interface-language">
                      {t("general.languageLabel")}
                    </Label>
                    <select
                      id="interface-language"
                      value={generalSettings.language}
                      disabled={generalSaveState === "saving"}
                      onChange={(event) =>
                        void handleGeneralChange({
                          language: event.target.value as LanguagePreference
                        })
                      }
                      className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                      <option value="auto">
                        {t("general.followBrowserLanguage")}
                      </option>
                      {LOCALE_OPTIONS.map((option) => (
                        <option key={option.locale} value={option.locale}>
                          {option.nativeName}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground">
                      {t("general.languageDescription")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("general.currentLanguage", {
                        language: LOCALE_META[locale].nativeName
                      })}
                    </p>
                  </div>

                  <div className="flex items-start justify-between gap-4 rounded-lg border bg-muted/20 p-4">
                    <div className="min-w-0 space-y-1">
                      <Label className="text-sm font-medium">
                        {t("sidepanel.keyboardShortcutsTitle")}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {t("general.shortcutsDescription")}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() =>
                        chrome.tabs.create({
                          url: "chrome://extensions/shortcuts"
                        })
                      }>
                      <Command className="h-3.5 w-3.5" />
                      {t("general.shortcutsOpen")}
                    </Button>
                  </div>

                  {generalSaveState === "saved" && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                      {t("common.saved")}
                    </span>
                  )}
                  {generalSaveState === "error" && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0 break-words">
                        {generalError || t("general.saveError")}
                      </span>
                    </div>
                  )}
                </section>

                <section className="space-y-4 rounded-xl border p-6">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Mic className="h-4 w-4" />
                    {t("general.voiceHeading")}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deepseek-asr-api-key">
                      {t("general.voiceApiKeyLabel")}
                    </Label>
                    <div className="relative">
                      <Input
                        id="deepseek-asr-api-key"
                        type={asrKeyVisible ? "text" : "password"}
                        value={asrApiKeyDraft}
                        onChange={(event) => {
                          setAsrApiKeyDraft(event.target.value)
                          setAsrSaved(false)
                          setAsrError(null)
                        }}
                        placeholder={t("general.voiceApiKeyPlaceholder")}
                        className="pr-10 font-mono text-xs"
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        onClick={() => setAsrKeyVisible((current) => !current)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                        aria-label={
                          asrKeyVisible ? t("common.hide") : t("common.show")
                        }>
                        {asrKeyVisible ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t("general.voiceApiKeyDescription")}{" "}
                      <a
                        href="https://api-docs.deepseek.com/zh-cn/api/asr/"
                        target="_blank"
                        rel="noreferrer noopener"
                        className="underline underline-offset-2 hover:text-foreground">
                        api-docs.deepseek.com
                      </a>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleSaveAsrKey()}
                      disabled={asrSaving}>
                      {asrSaving && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {t("common.save")}
                    </Button>
                    {asrSaved && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                        {t("common.saved")}
                      </span>
                    )}
                  </div>

                  {asrError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0 break-words">{asrError}</span>
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === "llm" && (
              <div
                role="tabpanel"
                id="settings-panel-llm"
                aria-labelledby="settings-tab-llm"
                className="max-w-2xl">
                <section className="space-y-4 rounded-xl border p-6">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Bot className="h-4 w-4" />
                    {t("llm.sectionTitle")}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="llm-provider">
                      {t("llm.providerLabel")}
                    </Label>
                    <ProviderSelect
                      value={provider}
                      onChange={handleProviderChange}
                    />
                  </div>

                  <div className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3">
                    <ProviderLogo providerId={provider} size="lg" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium">
                          {getProviderLabel(provider, t)}
                        </span>
                        {definition.recommended && <RecommendedBadge />}
                        {definition.discount && <DiscountBadge />}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {t(definition.descriptionKey)}{" "}
                        <a
                          href={definition.docsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline hover:text-foreground">
                          {t("llm.providerDocs")}
                        </a>
                      </p>
                    </div>
                  </div>

                  <FormField
                    id="llm-api-key"
                    label={
                      definition.keyOptional
                        ? t("llm.apiKeyOptional")
                        : t("llm.apiKeyLabel")
                    }
                    links={
                      definition.apiKeyUrl
                        ? [
                            {
                              href: definition.apiKeyUrl,
                              label: t("llm.getApiKey", {
                                provider: getProviderLabel(provider, t)
                              })
                            }
                          ]
                        : undefined
                    }>
                    <PasswordInput
                      id="llm-api-key"
                      value={draft.apiKey}
                      placeholder={definition.keyPlaceholder}
                      onChange={(value) => updateDraft({ apiKey: value })}
                    />
                  </FormField>

                  {definition.extraField === "baseUrl" && (
                    <FormField
                      id="llm-base-url"
                      label={t("llm.baseUrlLabel")}
                      description={t("llm.baseUrlHelp")}>
                      <Input
                        id="llm-base-url"
                        type="text"
                        placeholder="https://example.com/v1/"
                        value={draft.baseUrl || ""}
                        onChange={(event) =>
                          updateDraft({ baseUrl: event.target.value })
                        }
                      />
                    </FormField>
                  )}

                  {definition.extraField === "endpoint" && (
                    <FormField
                      id="llm-endpoint"
                      label={t("llm.azureEndpointLabel")}
                      description={t("llm.azureEndpointHelp")}>
                      <Input
                        id="llm-endpoint"
                        type="text"
                        placeholder="https://your-resource.openai.azure.com"
                        value={draft.endpoint || ""}
                        onChange={(event) =>
                          updateDraft({ endpoint: event.target.value })
                        }
                      />
                    </FormField>
                  )}

                  {definition.extraField === "region" && (
                    <FormField
                      id="llm-region"
                      label={t("llm.regionLabel")}
                      description={t("llm.regionHelp")}>
                      <Input
                        id="llm-region"
                        type="text"
                        placeholder="us-east-1"
                        value={draft.region || ""}
                        onChange={(event) =>
                          updateDraft({ region: event.target.value })
                        }
                      />
                    </FormField>
                  )}

                  <FormField
                    id="llm-model"
                    label={t("llm.modelLabel")}
                    description={
                      definition.modelHelpKey
                        ? t(definition.modelHelpKey)
                        : t("llm.modelHelpDefault")
                    }>
                    <Input
                      id="llm-model"
                      type="text"
                      placeholder={definition.modelPlaceholder}
                      value={draft.model}
                      onChange={(event) =>
                        updateDraft({ model: event.target.value })
                      }
                    />
                  </FormField>

                  {llmError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <div className="min-w-0 whitespace-pre-wrap break-words">
                        {llmError}
                      </div>
                    </div>
                  )}

                  <Button
                    type="button"
                    onClick={handleSaveLlm}
                    disabled={llmSaving}
                    className="w-full">
                    {llmSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : llmSaved ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : null}
                    {llmSaved
                      ? t("common.saved")
                      : llmSaving
                        ? t("common.saving")
                        : t("common.save")}
                  </Button>
                </section>
              </div>
            )}

            {activeTab === "agent" && (
              <div
                role="tabpanel"
                id="settings-panel-agent"
                aria-labelledby="settings-tab-agent"
                className="max-w-2xl">
                <section className="space-y-4 rounded-xl border p-6">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Brain className="h-4 w-4" />
                    {t("agent.heading")}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="agent-identity-prompt">
                      {t("agent.identityLabel")}
                    </Label>
                    <textarea
                      id="agent-identity-prompt"
                      value={systemPromptDraft}
                      onChange={(event) => {
                        setSystemPromptDraft(event.target.value)
                        setAgentSaved(false)
                        setAgentError(null)
                      }}
                      placeholder={t("agent.identityPlaceholder")}
                      rows={8}
                      className="min-h-[180px] w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-relaxed shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("agent.identityDescription")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleSaveAgent()}
                      disabled={agentSaving}>
                      {agentSaving && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {t("common.save")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSystemPromptDraft(BASE_SYSTEM_PROMPT)
                        setAgentSaved(false)
                        setAgentError(null)
                      }}
                      disabled={agentSaving}>
                      {t("agent.resetDefault")}
                    </Button>
                    {agentSaved && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                        {t("common.saved")}
                      </span>
                    )}
                  </div>

                  {agentError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0 break-words">{agentError}</span>
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === "skills" && <SkillsSettingsSection />}

            {activeTab === "mcp" && (
              <div
                role="tabpanel"
                id="settings-panel-mcp"
                aria-labelledby="settings-tab-mcp"
                className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <Wrench className="h-4 w-4" />
                        {t("mcp.heading")}
                      </span>
                      {mcpSaveState === "saved" && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                          {t("common.saved")}
                        </span>
                      )}
                      {mcpSaveState === "error" && (
                        <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {mcpSaveError || t("mcp.saveError")}
                        </span>
                      )}
                    </div>
                    <p className="max-w-3xl text-xs text-muted-foreground">
                      {t("mcp.description")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddServer}>
                    <Plus className="h-4 w-4" />
                    {t("mcp.addServer")}
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mcpSettings.servers.map((server) => (
                    <McpServerTile
                      key={server.id}
                      server={server}
                      connection={connections[server.id]}
                      errors={serverErrors[server.id] || []}
                      onToggle={(enabled) =>
                        handleToggleServer(server, enabled)
                      }
                      onRefresh={() => void connectServer(server)}
                      onConfigure={() => openEditor(server)}
                    />
                  ))}
                </div>
              </div>
            )}

            {editorDraft && editingServerId && (
              <McpServerEditor
                server={editorDraft}
                savedServer={editorSavedServer}
                dirty={editorDirty}
                connection={connections[editingServerId]}
                verificationTools={
                  editorVerification &&
                  editorVerification.serverId === editorDraft.id
                    ? editorVerification.tools
                    : undefined
                }
                errors={editorDirty ? [] : serverErrors[editingServerId] || []}
                submitError={editorSubmitError}
                verifying={editorConfirming}
                confirmingDelete={confirmDeleteId === editingServerId}
                onClose={closeEditor}
                onToggle={(enabled) =>
                  updateEditorDraft((current) => ({
                    ...current,
                    enabled
                  }))
                }
                onApiKeyChange={(value) =>
                  updateEditorDraft((current) =>
                    current.kind === "remote"
                      ? current
                      : { ...current, apiKey: value }
                  )
                }
                onRemoteChange={(patch) =>
                  updateEditorDraft((current) =>
                    current.kind === "remote"
                      ? { ...current, ...patch }
                      : current
                  )
                }
                onConfirm={() => void handleConfirmEditor()}
                onRefreshSaved={() => {
                  if (editorSavedServer) void connectServer(editorSavedServer)
                }}
                onRequestDelete={() => setConfirmDeleteId(editingServerId)}
                onCancelDelete={() => setConfirmDeleteId(null)}
                onConfirmDelete={() => handleDeleteServer(editingServerId)}
              />
            )}
          </div>
        </div>
      </div>
    </I18nProvider>
  )
}

export default OptionsPage
