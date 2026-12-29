import type { AgentAction } from "@/lib/agent/loop"
import { formatSkillMarkdown, type SkillRecord } from "@/lib/skills"

export const SKILL_ACTION_PREFIX = "skill__"

export function createSkillActions(skills: SkillRecord[]): AgentAction[] {
  return skills
    .filter((skill) => skill.enabled && skill.title.trim())
    .map((skill) => ({
      name: `${SKILL_ACTION_PREFIX}${skill.id}`,
      serverName: "Skill",
      toolName: skill.title,
      description:
        `Load the SKILL.md instructions for "${skill.title}".` +
        (skill.description ? ` ${skill.description}` : ""),
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: async () => ({
        text: formatSkillMarkdown(skill)
      })
    }))
}
