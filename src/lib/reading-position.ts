import type { StudyDebate } from "./literary-study"

export function parseReadingPosition(raw: string | null): { selectedId: string; drafts: Record<string, string> } {
  if (!raw) return { selectedId: "", drafts: {} }
  const data: unknown = JSON.parse(raw)
  if (!data || typeof data !== "object" || Array.isArray(data)) return { selectedId: "", drafts: {} }
  const item = data as Record<string, unknown>
  const validId = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9-]{1,100}$/.test(value)
  const entries = item.drafts && typeof item.drafts === "object" && !Array.isArray(item.drafts) ? Object.entries(item.drafts) : []
  return {
    selectedId: validId(item.selectedId) ? item.selectedId : "",
    drafts: Object.fromEntries(entries.filter(([key, value]) => validId(key) && typeof value === "string")),
  }
}

/** Copy only sources attached to the currently open debate. Never include other draft questions. */
export function readingPositionNote(debate: StudyDebate, text: string) {
  const sources = [debate.source, ...debate.positions.flatMap(position => position.attribution ? [position.attribution] : [])]
    .filter((source, index, all) => all.findIndex(item => item.url === source.url) === index)
  return [`Моё прочтение: ${debate.question}`, "", text.trim(), "", "Опора для проверки:", ...sources.map(source => `${source.label}\n${source.url}`)].join("\n")
}
