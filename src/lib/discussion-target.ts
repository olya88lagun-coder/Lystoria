import { isUnlocked } from "./bookmark"
import type { Bookmark, ChatMessage, World } from "./types"

export type DiscussionTarget = { kind: "character" | "place"; id: string }
export type DiscussionSubject = DiscussionTarget & { key: string; label: string; facts: string; prompts: string[] }

const masterTopics: Record<string, string[]> = {
  "character:berlioz": ["berlioz-certainty", "prediction-and-choice"],
  "character:ivan": ["ponds-strangeness", "ivan-not-believed"],
  "character:woland": ["who-is-woland", "prediction-and-choice", "variety-expose"],
  "character:pilate": ["pilate-choice", "pilate-indirect-orders", "pilate-release"],
  "character:yeshua": ["pilate-choice", "two-plots"],
  "character:korovyev": ["documents-and-fear", "retinue-role", "variety-expose"],
  "character:behemoth": ["retinue-role", "variety-expose"],
  "character:master": ["master-novel-line", "master-and-criticism", "manuscript-return", "peace-and-light"],
  "character:margarita": ["margarita-choice", "margarita-love-fear", "flight-and-mercy", "ball-endurance", "frida-request"],
  "place:patriarch-ponds": ["ponds-strangeness", "berlioz-certainty", "who-is-woland", "prediction-and-choice"],
  "place:moscow-day": ["ivan-not-believed", "documents-and-fear", "flight-and-mercy"],
  "place:herod-palace": ["pilate-choice", "two-plots", "pilate-indirect-orders"],
  "place:pilate-layer": ["two-plots", "pilate-choice", "levi-helplessness", "pilate-release"],
  "place:apartment": ["apartment-mystery", "retinue-role", "ball-endurance", "frida-request"],
  "place:variety-theatre": ["variety-expose"],
}

export function resolveDiscussionTarget(world: World | null | undefined, bookmark: Bookmark, target?: DiscussionTarget | null): DiscussionSubject | null {
  if (!world || !target) return null
  const entity = target.kind === "character" ? world.characters.find(c => c.id === target.id) : world.places.find(p => p.id === target.id)
  if (!entity?.name || !isUnlocked(entity.unlockedAt, bookmark)) return null
  const key = `${target.kind}:${entity.id}`
  const events = world.timeline.filter(e => isUnlocked(e.unlockedAt, bookmark) && (target.kind === "character" ? e.characterIds?.includes(entity.id) : e.placeIds?.includes(entity.id)))
  const ids = world.workId === "master-and-margarita" ? masterTopics[key] ?? [] : []
  const topics = ids.flatMap(id => world.confusionNodes.filter(n => n.id === id && isUnlocked(n.unlockedAt, bookmark)))
  const facts = [
    entity.name,
    "role" in entity ? entity.role : undefined,
    "note" in entity ? entity.note : undefined,
    ...events.map(e => e.label),
  ].filter((part): part is string => Boolean(part)).map(part => part.trim().replace(/[.!?]+$/, "")).join(". ")
  return { ...target, key, label: entity.name, facts,
    prompts: [...topics.map(n => n.title).slice(0, 3), `Что уже известно: ${entity.name}?`],
  }
}

export function discussionMessages(messages: ChatMessage[], workId: string, feature: "companion" | "explain", bookmark: Bookmark, key?: string) {
  return messages.filter(m => m.workId === workId && (m.feature ?? "companion") === feature && m.discussionKey === key && isUnlocked(m.bookmark, bookmark))
}
