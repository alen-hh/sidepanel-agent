import { useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  Bot,
  CheckCircle,
  Eye,
  EyeOff,
  Github,
  Loader2,
  Plus,
  RefreshCw,
  Server,
  Settings,
  Trash2,
  Wrench
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  normalizeAzureEndpoint,
  normalizeCustomBaseUrl,
  PROVIDER_LIST,
  PROVIDERS,
  validateProviderConfig,
  type ProviderConfig,
  type ProviderId
} from "@/lib/llm/providers"
import { McpManager } from "@/lib/mcp/manager"
import {
  createMcpServerId,
  describeMcpError,
  getMcpServerName,
  TAVILY_API_KEY_URL,
  TAVILY_DOCS_URL,
  TAVILY_MCP_URL,
  validateMcpServerConfig
} from "@/lib/mcp/servers"
import type {
  KeyValueEntry,
  McpServerConfig,
  McpSettings,
  McpTool,
  RemoteMcpConfig,
  SupportedMcpVersion
} from "@/lib/mcp/types"
import {
  loadAppSettings,
  saveLlmSettings,
  saveMcpSettings
} from "@/lib/settings"

import "globals.css"

type ProviderDrafts = Partial<Record<ProviderId, ProviderConfig>>

interface ConnectionState {
  loading: boolean
  error?: string
  protocolVersion?: SupportedMcpVersion
  tools?: McpTool[]
  connectedAt?: number
}

function emptyProviderConfig(): ProviderConfig {
  return { apiKey: "", model: "" }
}

function getDraft(drafts: ProviderDrafts, id: ProviderId): ProviderConfig {
  return drafts[id] || emptyProviderConfig()
}

function normalizeProviderForSave(
  id: ProviderId,
  config: ProviderConfig
): ProviderConfig {
  const base: ProviderConfig = {
    apiKey: config.apiKey.trim(),
    model: config.model.trim()
  }
  if (id === "custom") {
    return { ...base, baseUrl: normalizeCustomBaseUrl(config.baseUrl || "") }
  }
  if (id === "azure") {
    return {
      ...base,
      endpoint: normalizeAzureEndpoint(config.endpoint || "")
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
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="pr-9"
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        title={visible ? "Hide" : "Show"}>
        {visible ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </div>
  )
}

function KeyValueEditor({
  title,
  kind,
  entries,
  onChange
}: {
  title: string
  kind: "header" | "query"
  entries: KeyValueEntry[]
  onChange: (entries: KeyValueEntry[]) => void
}) {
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
      <div className="flex items-center justify-between">
        <Label>{title}</Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addRow}>
          <Plus className="h-3.5 w-3.5" />
          Add {kind}
        </Button>
      </div>
      {entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No {title.toLowerCase()} configured.
        </p>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                aria-label={`${title} name ${index + 1}`}
                placeholder={kind === "header" ? "Header name" : "Query name"}
                value={entry.name}
                onChange={(event) =>
                  updateRow(index, { name: event.target.value })
                }
                className="w-2/5"
              />
              <Input
                aria-label={`${title} value ${index + 1}`}
                placeholder="Value"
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
                title="Remove">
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
  if (tools.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No tools reported by this server.
      </p>
    )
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
  connection
}: {
  connection?: ConnectionState
}) {
  if (!connection) {
    return <span className="text-xs text-muted-foreground">Not connected</span>
  }
  if (connection.loading) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Connecting…
      </span>
    )
  }
  if (connection.error) {
    return (
      <span className="inline-flex max-w-full items-start gap-1.5 text-xs text-red-600 dark:text-red-400">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span className="break-words">{connection.error}</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
      <CheckCircle className="h-3.5 w-3.5" />
      Connected · MCP {connection.protocolVersion} ·{" "}
      {connection.tools?.length ?? 0} tools
    </span>
  )
}

function McpServerCard({
  server,
  connection,
  errors,
  confirmingDelete,
  onToggle,
  onApiKeyChange,
  onRemoteChange,
  onRefresh,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete
}: {
  server: McpServerConfig
  connection?: ConnectionState
  errors: string[]
  confirmingDelete: boolean
  onToggle: (enabled: boolean) => void
  onApiKeyChange: (value: string) => void
  onRemoteChange: (
    patch: Partial<Pick<RemoteMcpConfig, "name" | "url" | "headers" | "query">>
  ) => void
  onRefresh: () => void
  onRequestDelete: () => void
  onCancelDelete: () => void
  onConfirmDelete: () => void
}) {
  const tavily = server.kind === "builtin-tavily" ? server : null
  const remote = server.kind === "remote" ? server : null
  const liveErrors = validateMcpServerConfig(server)
  const canEnable = tavily
    ? tavily.apiKey.trim().length > 0
    : liveErrors.length === 0
  const displayErrors = Array.from(new Set([...liveErrors, ...errors]))
  const refreshDisabled =
    !server.enabled ||
    Boolean(connection?.loading) ||
    !canEnable ||
    liveErrors.length > 0

  return (
    <div className="space-y-4 rounded-xl border p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
            {tavily ? (
              <Wrench className="h-4 w-4" />
            ) : (
              <Server className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="truncate">
                {getMcpServerName(server) || "New MCP server"}
              </span>
              {tavily && (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
                  Built-in
                </span>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {tavily
                ? TAVILY_MCP_URL
                : remote?.url || "HTTPS Streamable HTTP endpoint"}
            </p>
          </div>
        </div>
        <Switch
          checked={server.enabled}
          disabled={!canEnable && !server.enabled}
          onCheckedChange={onToggle}
          aria-label={`Enable ${getMcpServerName(server) || "MCP server"}`}
        />
      </div>

      {tavily && (
        <div className="space-y-2">
          <Label htmlFor={`tavily-api-key-${tavily.id}`}>
            Tavily API Key
          </Label>
          <p className="text-xs text-muted-foreground">
            Required to enable Tavily. Get one at{" "}
            <a
              href={TAVILY_API_KEY_URL}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-foreground">
              {displayUrl(TAVILY_API_KEY_URL)}
            </a>
            . Learn more at{" "}
            <a
              href={TAVILY_DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-foreground">
              {displayUrl(TAVILY_DOCS_URL)}
            </a>
          </p>
          <PasswordInput
            id={`tavily-api-key-${tavily.id}`}
            value={tavily.apiKey}
            placeholder="tvly-..."
            onChange={onApiKeyChange}
          />
          {!tavily.apiKey.trim() && (
            <p className="text-xs text-muted-foreground">
              Add an API key to enable this server.
            </p>
          )}
        </div>
      )}

      {remote && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`server-name-${remote.id}`}>Server Name</Label>
              <Input
                id={`server-name-${remote.id}`}
                value={remote.name}
                placeholder="My MCP server"
                onChange={(event) =>
                  onRemoteChange({ name: event.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`server-url-${remote.id}`}>Server URL</Label>
              <Input
                id={`server-url-${remote.id}`}
                value={remote.url}
                placeholder="https://example.com/mcp"
                onChange={(event) =>
                  onRemoteChange({ url: event.target.value })
                }
              />
            </div>
          </div>
          <KeyValueEditor
            title="Headers"
            kind="header"
            entries={remote.headers}
            onChange={(headers) => onRemoteChange({ headers })}
          />
          <KeyValueEditor
            title="Query Parameters"
            kind="query"
            entries={remote.query}
            onChange={(query) => onRemoteChange({ query })}
          />
        </div>
      )}

      {displayErrors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <ul className="list-disc space-y-1 pl-4">
            {displayErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
        <ConnectionSummary connection={connection} />
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={refreshDisabled}>
            {connection?.loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            {connection?.loading ? "Connecting…" : "Refresh tools"}
          </Button>
          {remote &&
            (confirmingDelete ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={onConfirmDelete}>
                  Confirm delete
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onCancelDelete}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRequestDelete}
                title="Delete server">
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            ))}
        </div>
      </div>

      {connection?.tools && (
        <div className="space-y-2 border-t pt-3">
          <div className="text-xs font-medium text-muted-foreground">
            Tools ({connection.tools.length})
          </div>
          <ToolList tools={connection.tools} />
        </div>
      )}
    </div>
  )
}

function OptionsPage() {
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [provider, setProvider] = useState<ProviderId>("openai")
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
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>(
    {}
  )
  const [connections, setConnections] = useState<
    Record<string, ConnectionState>
  >({})
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const managerRef = useRef<McpManager | null>(null)
  if (!managerRef.current) managerRef.current = new McpManager()

  const mcpLoadedRef = useRef(false)
  const lastSavedMcpRef = useRef("")
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const llmSavedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortsRef = useRef<Record<string, AbortController>>({})

  useEffect(() => {
    let cancelled = false

    loadAppSettings()
      .then((settings) => {
        if (cancelled) return
        setProvider(settings.llm.provider)
        setDrafts(settings.llm.providers)
        setSavedProviders(settings.llm.providers)
        setMcpSettings(settings.mcp)
        lastSavedMcpRef.current = JSON.stringify(settings.mcp)
        mcpLoadedRef.current = true
        setLoaded(true)

        const manager = managerRef.current
        if (!manager) return
        manager.setServers(settings.mcp.servers)

        const enabled = settings.mcp.servers.filter(
          (server) => server.enabled
        )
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
                  protocolVersion: connection.protocolVersion,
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
          error instanceof Error ? error.message : "Failed to load settings."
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
        .then(() => {
          lastSavedMcpRef.current = serialized
          setMcpSaveState("saved")
          setMcpSaveError(null)
        })
        .catch((error) => {
          setMcpSaveState("error")
          setMcpSaveError(
            error instanceof Error
              ? error.message
              : "Failed to save MCP settings."
          )
        })
    }, 400)

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [mcpSettings, loaded])

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      if (llmSavedTimerRef.current) clearTimeout(llmSavedTimerRef.current)
      const controllers = Object.values(abortsRef.current)
      abortsRef.current = {}
      for (const controller of controllers) controller.abort()
      void managerRef.current?.closeAll()
    }
  }, [])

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
    const errors = validateProviderConfig(provider, draft)
    if (errors.length > 0) {
      setLlmError(errors.join(" "))
      setLlmSaved(false)
      return
    }

    setLlmSaving(true)
    setLlmError(null)
    try {
      const normalized = normalizeProviderForSave(provider, draft)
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
      setLlmError(
        error instanceof Error ? error.message : "Failed to save settings."
      )
    } finally {
      setLlmSaving(false)
    }
  }

  const updateServerConfig = (
    id: string,
    updater: (server: McpServerConfig) => McpServerConfig,
    resetConnection = true
  ) => {
    setMcpSettings((prev) => ({
      version: 1,
      servers: prev.servers.map((server) =>
        server.id === id ? updater(server) : server
      )
    }))
    if (!resetConnection) return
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
  }

  const connectServer = async (server: McpServerConfig) => {
    const manager = managerRef.current
    if (!manager) return

    const errors = validateMcpServerConfig(server, { forEnable: true })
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
          protocolVersion: connection.protocolVersion,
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

  const handleToggleServer = (server: McpServerConfig, enabled: boolean) => {
    if (enabled) {
      const errors = validateMcpServerConfig(server, { forEnable: true })
      if (errors.length > 0) {
        setServerErrors((prev) => ({ ...prev, [server.id]: errors }))
        return
      }
    }

    const updated: McpServerConfig =
      server.kind === "builtin-tavily"
        ? { ...server, enabled }
        : { ...server, enabled }
    updateServerConfig(server.id, () => updated)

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

    void connectServer(updated)
  }

  const handleAddServer = () => {
    const server: RemoteMcpConfig = {
      id: createMcpServerId(),
      kind: "remote",
      name: "",
      url: "",
      enabled: false,
      headers: [],
      query: []
    }
    setMcpSettings((prev) => ({
      version: 1,
      servers: [...prev.servers, server]
    }))
  }

  const handleDeleteServer = (id: string) => {
    abortsRef.current[id]?.abort()
    managerRef.current?.invalidate(id)
    setMcpSettings((prev) => ({
      version: 1,
      servers: prev.servers.filter((server) => server.id !== id)
    }))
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
  }

  if (!loaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex h-screen items-center justify-center px-6">
        <div className="flex max-w-md items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="min-w-0">
            <div className="font-medium">Failed to load settings</div>
            <div className="mt-1 break-words">{loadError}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Settings</h1>
            <p className="text-xs text-muted-foreground">
              Configure LLM providers and MCP servers
            </p>
          </div>
        </div>
        <a
          href="https://github.com/alen-hh/sidepanel-agent"
          target="_blank"
          rel="noreferrer"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="GitHub">
          <Github className="h-5 w-5" />
        </a>
      </div>

      <div className="space-y-8">
        <section className="space-y-4 rounded-xl border p-6">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Bot className="h-4 w-4" />
            LLM Providers
          </div>

          <div className="space-y-2">
            <Label htmlFor="llm-provider">Provider</Label>
            <select
              id="llm-provider"
              value={provider}
              onChange={(event) =>
                handleProviderChange(event.target.value as ProviderId)
              }
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              {PROVIDER_LIST.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {definition.description}{" "}
              <a
                href={definition.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-foreground">
                Provider docs
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="llm-api-key">
              API Key{definition.keyOptional ? " (optional)" : ""}
            </Label>
            <PasswordInput
              id="llm-api-key"
              value={draft.apiKey}
              placeholder={definition.keyPlaceholder}
              onChange={(value) => updateDraft({ apiKey: value })}
            />
          </div>

          {definition.extraField === "baseUrl" && (
            <div className="space-y-2">
              <Label htmlFor="llm-base-url">Base URL</Label>
              <p className="text-xs text-muted-foreground">
                HTTPS OpenAI-compatible endpoint. The path is used exactly as
                entered; no suffix is added.
              </p>
              <Input
                id="llm-base-url"
                type="text"
                placeholder="https://example.com/v1/"
                value={draft.baseUrl || ""}
                onChange={(event) =>
                  updateDraft({ baseUrl: event.target.value })
                }
              />
            </div>
          )}

          {definition.extraField === "endpoint" && (
            <div className="space-y-2">
              <Label htmlFor="llm-endpoint">Resource Endpoint</Label>
              <p className="text-xs text-muted-foreground">
                Azure OpenAI resource endpoint, for example
                https://your-resource.openai.azure.com.
              </p>
              <Input
                id="llm-endpoint"
                type="text"
                placeholder="https://your-resource.openai.azure.com"
                value={draft.endpoint || ""}
                onChange={(event) =>
                  updateDraft({ endpoint: event.target.value })
                }
              />
            </div>
          )}

          {definition.extraField === "region" && (
            <div className="space-y-2">
              <Label htmlFor="llm-region">AWS Region</Label>
              <p className="text-xs text-muted-foreground">
                Region hosting bedrock-runtime, for example us-east-1.
              </p>
              <Input
                id="llm-region"
                type="text"
                placeholder="us-east-1"
                value={draft.region || ""}
                onChange={(event) =>
                  updateDraft({ region: event.target.value })
                }
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="llm-model">Model ID</Label>
            <p className="text-xs text-muted-foreground">
              {definition.modelHelp ||
                "The model identifier sent to this provider."}
            </p>
            <Input
              id="llm-model"
              type="text"
              placeholder={definition.modelPlaceholder}
              value={draft.model}
              onChange={(event) => updateDraft({ model: event.target.value })}
            />
          </div>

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
            {llmSaved ? "Saved" : llmSaving ? "Saving..." : "Save"}
          </Button>
        </section>

        <section className="space-y-4 rounded-xl border p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Wrench className="h-4 w-4" />
              MCP Servers
            </div>
            <div className="flex items-center gap-2 text-xs">
              {mcpSaveState === "saved" && (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  Saved
                </span>
              )}
              {mcpSaveState === "error" && (
                <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {mcpSaveError || "Failed to save MCP settings."}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Connect remote MCP servers over Streamable HTTP. Enabling a server
            authorizes the assistant to call all of its tools without
            per-call confirmation. Changes save automatically.
          </p>

          <div className="space-y-4">
            {mcpSettings.servers.map((server) => (
              <McpServerCard
                key={server.id}
                server={server}
                connection={connections[server.id]}
                errors={serverErrors[server.id] || []}
                confirmingDelete={confirmDeleteId === server.id}
                onToggle={(enabled) => handleToggleServer(server, enabled)}
                onApiKeyChange={(value) =>
                  updateServerConfig(server.id, (current) =>
                    current.kind === "builtin-tavily"
                      ? { ...current, apiKey: value }
                      : current
                  )
                }
                onRemoteChange={(patch) =>
                  updateServerConfig(server.id, (current) =>
                    current.kind === "remote"
                      ? { ...current, ...patch }
                      : current
                  )
                }
                onRefresh={() => void connectServer(server)}
                onRequestDelete={() => setConfirmDeleteId(server.id)}
                onCancelDelete={() => setConfirmDeleteId(null)}
                onConfirmDelete={() => handleDeleteServer(server.id)}
              />
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleAddServer}
            className="w-full">
            <Plus className="h-4 w-4" />
            Add MCP server
          </Button>
        </section>
      </div>
    </div>
  )
}

export default OptionsPage
