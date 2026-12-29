export const SKILLS_STORAGE_KEY = "skills"

export interface SkillMetadataEntry {
  id: string
  key: string
  value: string
}

export interface SkillRecord {
  id: string
  title: string
  description: string
  metadata: SkillMetadataEntry[]
  body: string
  enabled: boolean
  createdAt: number
  updatedAt: number
}

function localGet(key: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([key], (result) => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve(result[key])
    })
  })
}

function localSet(values: Record<string, unknown>): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(values, () => {
      const error = chrome.runtime.lastError
      if (error) {
        reject(new Error(error.message))
        return
      }
      resolve()
    })
  })
}

export function createSkillId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "skill_" + crypto.randomUUID().slice(0, 8)
  }
  return "skill_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export function createMetadataEntryId(): string {
  return "meta_" + Math.random().toString(36).slice(2, 10)
}

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function normalizeMetadata(value: unknown): SkillMetadataEntry[] {
  if (!Array.isArray(value)) return []
  const result: SkillMetadataEntry[] = []
  for (const item of value) {
    if (!item || typeof item !== "object") continue
    const raw = item as Record<string, unknown>
    const key = cleanString(raw.key)
    const val = typeof raw.value === "string" ? raw.value : ""
    if (!key && !val) continue
    result.push({
      id: cleanString(raw.id) || createMetadataEntryId(),
      key,
      value: val
    })
  }
  return result
}

export function normalizeSkill(value: unknown): SkillRecord | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Record<string, unknown>
  const id = cleanString(raw.id) || createSkillId()
  const title = cleanString(raw.title)
  if (!title) return null
  const now = Date.now()
  return {
    id,
    title,
    description: cleanString(raw.description),
    metadata: normalizeMetadata(raw.metadata),
    body: typeof raw.body === "string" ? raw.body : "",
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : true,
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : now
  }
}

export function createEmptySkill(): SkillRecord {
  const now = Date.now()
  return {
    id: createSkillId(),
    title: "",
    description: "",
    metadata: [],
    body: "",
    enabled: true,
    createdAt: now,
    updatedAt: now
  }
}

function escapeYamlValue(value: string): string {
  if (/[:#\n\r"']|^\s|\s$/.test(value) || value === "") {
    return JSON.stringify(value)
  }
  return value
}

export function formatSkillMarkdown(skill: SkillRecord): string {
  const lines: string[] = [
    "---",
    `title: ${escapeYamlValue(skill.title.trim())}`,
    `description: ${escapeYamlValue(skill.description.trim())}`
  ]
  for (const entry of skill.metadata) {
    const key = entry.key.trim()
    if (!key) continue
    lines.push(`${key}: ${escapeYamlValue(entry.value)}`)
  }
  lines.push("---")
  const body = skill.body.trim()
  return body ? `${lines.join("\n")}\n\n${body}` : lines.join("\n")
}

export async function loadSkills(): Promise<SkillRecord[]> {
  const raw = await localGet(SKILLS_STORAGE_KEY)
  if (!Array.isArray(raw)) return []
  return raw
    .map((entry) => normalizeSkill(entry))
    .filter((skill): skill is SkillRecord => skill !== null)
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function saveSkills(skills: SkillRecord[]): Promise<SkillRecord[]> {
  const normalized = skills
    .map((entry) => normalizeSkill(entry))
    .filter((skill): skill is SkillRecord => skill !== null)
  await localSet({ [SKILLS_STORAGE_KEY]: normalized })
  return normalized
}

export function subscribeSkills(listener: (skills: SkillRecord[]) => void) {
  const handler = (
    changes: { [key: string]: chrome.storage.StorageChange },
    area: string
  ) => {
    if (area !== "local" || !changes[SKILLS_STORAGE_KEY]) return
    loadSkills()
      .then(listener)
      .catch(() => {
        // Ignore storage read failures in passive listeners.
      })
  }
  chrome.storage.onChanged.addListener(handler)
  return () => chrome.storage.onChanged.removeListener(handler)
}
