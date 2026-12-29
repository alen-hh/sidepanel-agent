import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useI18n } from "@/lib/i18n/react"
import {
  createEmptySkill,
  createMetadataEntryId,
  loadSkills,
  saveSkills,
  type SkillRecord
} from "@/lib/skills"
import {
  AlertCircle,
  CheckCircle,
  Plus,
  Sparkles,
  Trash2,
  X
} from "lucide-react"
import { marked } from "marked"
import { useEffect, useMemo, useState } from "react"

marked.setOptions({
  gfm: true,
  breaks: true
})

function SkillEditorModal({
  initialSkill,
  isNew,
  saving,
  error,
  onSave,
  onClose
}: {
  initialSkill: SkillRecord
  isNew: boolean
  saving: boolean
  error: string | null
  onSave: (skill: SkillRecord) => void
  onClose: () => void
}) {
  const { t } = useI18n()
  const [draft, setDraft] = useState<SkillRecord>(() => ({
    ...initialSkill,
    metadata: initialSkill.metadata.map((item) => ({ ...item }))
  }))
  const [bodyTab, setBodyTab] = useState<"write" | "preview">("write")
  const [validationError, setValidationError] = useState<string | null>(null)

  const previewHtml = useMemo(() => {
    if (bodyTab !== "preview" || !draft.body.trim()) return ""
    try {
      return marked.parse(draft.body) as string
    } catch {
      return ""
    }
  }, [bodyTab, draft.body])

  const handleSubmit = () => {
    const title = draft.title.trim()
    const description = draft.description.trim()
    if (!title) {
      setValidationError(t("skills.titleRequired"))
      return
    }
    if (!description) {
      setValidationError(t("skills.descriptionRequired"))
      return
    }
    setValidationError(null)
    onSave({
      ...draft,
      title,
      description,
      metadata: draft.metadata.filter(
        (entry) => entry.key.trim() || entry.value.trim()
      ),
      updatedAt: Date.now()
    })
  }

  const displayError = validationError || error

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}>
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-background shadow-xl">
        <div className="flex items-center justify-between border-b px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4" />
            {isNew ? t("skills.add") : t("skills.edit")}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={t("common.close")}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="space-y-1.5">
            <Label htmlFor="skill-title">{t("skills.titleLabel")}</Label>
            <Input
              id="skill-title"
              value={draft.title}
              onChange={(event) => {
                setDraft((prev) => ({ ...prev, title: event.target.value }))
                setValidationError(null)
              }}
              placeholder={t("skills.titlePlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="skill-description">
              {t("skills.descriptionLabel")}
            </Label>
            <Input
              id="skill-description"
              value={draft.description}
              onChange={(event) => {
                setDraft((prev) => ({
                  ...prev,
                  description: event.target.value
                }))
                setValidationError(null)
              }}
              placeholder={t("skills.descriptionPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{t("skills.metadataLabel")}</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-2 text-xs"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    metadata: [
                      ...prev.metadata,
                      { id: createMetadataEntryId(), key: "", value: "" }
                    ]
                  }))
                }>
                <Plus className="h-3.5 w-3.5" />
                {t("skills.addMetadata")}
              </Button>
            </div>
            {draft.metadata.length > 0 && (
              <div className="space-y-2">
                {draft.metadata.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2">
                    <Input
                      value={entry.key}
                      onChange={(event) =>
                        setDraft((prev) => ({
                          ...prev,
                          metadata: prev.metadata.map((item) =>
                            item.id === entry.id
                              ? { ...item, key: event.target.value }
                              : item
                          )
                        }))
                      }
                      placeholder={t("skills.metadataKeyPlaceholder")}
                      className="w-2/5 font-mono text-xs"
                    />
                    <Input
                      value={entry.value}
                      onChange={(event) =>
                        setDraft((prev) => ({
                          ...prev,
                          metadata: prev.metadata.map((item) =>
                            item.id === entry.id
                              ? { ...item, value: event.target.value }
                              : item
                          )
                        }))
                      }
                      placeholder={t("skills.metadataValuePlaceholder")}
                      className="flex-1 text-xs"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          metadata: prev.metadata.filter(
                            (item) => item.id !== entry.id
                          )
                        }))
                      }
                      aria-label={t("common.remove")}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{t("skills.bodyLabel")}</Label>
              <div className="inline-flex rounded-lg border bg-muted/40 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setBodyTab("write")}
                  className={
                    "rounded-md px-2.5 py-1 transition-colors " +
                    (bodyTab === "write"
                      ? "bg-background font-medium text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground")
                  }>
                  {t("skills.writeTab")}
                </button>
                <button
                  type="button"
                  onClick={() => setBodyTab("preview")}
                  className={
                    "rounded-md px-2.5 py-1 transition-colors " +
                    (bodyTab === "preview"
                      ? "bg-background font-medium text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground")
                  }>
                  {t("skills.previewTab")}
                </button>
              </div>
            </div>

            {bodyTab === "write" ? (
              <textarea
                value={draft.body}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, body: event.target.value }))
                }
                placeholder={t("skills.bodyPlaceholder")}
                rows={10}
                className="min-h-[220px] w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 font-mono text-xs leading-relaxed shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            ) : (
              <div className="min-h-[220px] rounded-lg border bg-muted/20 px-4 py-3 text-sm">
                {previewHtml ? (
                  <div
                    className="markdown-body min-w-0 break-words"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {t("skills.previewEmpty")}
                  </p>
                )}
              </div>
            )}
          </div>

          {displayError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 break-words">{displayError}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t px-5 py-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={handleSubmit}>
            {t("common.save")}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function SkillsSettingsSection() {
  const { t } = useI18n()
  const [skills, setSkills] = useState<SkillRecord[]>([])
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editorSkill, setEditorSkill] = useState<SkillRecord | null>(null)
  const [editorIsNew, setEditorIsNew] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    loadSkills()
      .then((items) => {
        if (cancelled) return
        setSkills(items)
        setLoaded(true)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : t("skills.saveError"))
        setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [t])

  const persist = async (nextSkills: SkillRecord[]) => {
    setSaving(true)
    setError(null)
    setSavedNotice(false)
    try {
      const saved = await saveSkills(nextSkills)
      setSkills(saved)
      setSavedNotice(true)
      window.setTimeout(() => setSavedNotice(false), 2000)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : t("skills.saveError"))
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSkill = async (skill: SkillRecord) => {
    const exists = skills.some((item) => item.id === skill.id)
    const next = exists
      ? skills.map((item) => (item.id === skill.id ? skill : item))
      : [skill, ...skills]
    const ok = await persist(next)
    if (ok) {
      setEditorSkill(null)
    }
  }

  const handleToggle = (skillId: string, enabled: boolean) => {
    const next = skills.map((item) =>
      item.id === skillId ? { ...item, enabled, updatedAt: Date.now() } : item
    )
    void persist(next)
  }

  const handleDelete = (skillId: string) => {
    if (confirmDeleteId !== skillId) {
      setConfirmDeleteId(skillId)
      return
    }
    setConfirmDeleteId(null)
    const next = skills.filter((item) => item.id !== skillId)
    void persist(next)
  }

  return (
    <div
      role="tabpanel"
      id="settings-panel-skills"
      aria-labelledby="settings-tab-skills"
      className="max-w-3xl space-y-4">
      <section className="space-y-4 rounded-xl border p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              {t("skills.heading")}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("skills.description")}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditorIsNew(true)
              setEditorSkill(createEmptySkill())
              setError(null)
            }}>
            <Plus className="h-4 w-4" />
            {t("skills.add")}
          </Button>
        </div>

        {!loaded ? (
          <p className="text-xs text-muted-foreground">{t("common.loading")}</p>
        ) : skills.length === 0 ? (
          <div className="rounded-lg border border-dashed px-4 py-8 text-center text-xs text-muted-foreground">
            {t("skills.empty")}
          </div>
        ) : (
          <div className="space-y-2.5">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-start justify-between gap-3 rounded-lg border bg-muted/15 p-3.5">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-medium">
                      {skill.title}
                    </span>
                    {skill.metadata.length > 0 && (
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        {skill.metadata.length} meta
                      </span>
                    )}
                  </div>
                  {skill.description && (
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {skill.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Switch
                    checked={skill.enabled}
                    onCheckedChange={(checked) =>
                      handleToggle(skill.id, checked)
                    }
                    aria-label={t("skills.enableSkill", { skill: skill.title })}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 text-xs"
                    onClick={() => {
                      setEditorIsNew(false)
                      setEditorSkill(skill)
                      setError(null)
                    }}>
                    {t("common.configure")}
                  </Button>
                  <Button
                    type="button"
                    variant={
                      confirmDeleteId === skill.id ? "destructive" : "ghost"
                    }
                    size={confirmDeleteId === skill.id ? "sm" : "icon"}
                    className={
                      confirmDeleteId === skill.id
                        ? "h-8 px-2 text-xs"
                        : "h-8 w-8 text-muted-foreground hover:text-destructive"
                    }
                    onClick={() => handleDelete(skill.id)}
                    title={t("common.delete")}
                    aria-label={t("common.delete")}>
                    {confirmDeleteId === skill.id ? (
                      t("skills.deleteConfirm")
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
            {t("common.saved")}
          </span>
        )}

        {error && !editorSkill && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="min-w-0 break-words">{error}</span>
          </div>
        )}
      </section>

      {editorSkill && (
        <SkillEditorModal
          initialSkill={editorSkill}
          isNew={editorIsNew}
          saving={saving}
          error={error}
          onSave={(skill) => void handleSaveSkill(skill)}
          onClose={() => {
            setEditorSkill(null)
            setError(null)
          }}
        />
      )}
    </div>
  )
}
