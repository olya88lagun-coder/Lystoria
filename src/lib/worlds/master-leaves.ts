import "server-only"

import type { CompositionPrompt } from "@/lib/classic-education"
import type { ConfusionNode } from "@/lib/types"
import type { OpenLeaf } from "./master-leaf"
import { leaves1 } from "./master-leaves-1"
import { leaves2 } from "./master-leaves-2"
import { leaves3 } from "./master-leaves-3"
import { masterReflection } from "./master-reflections"

const leaves: OpenLeaf[] = [...leaves1, ...leaves2, ...leaves3].map(leaf => {
  const { placeId, question } = masterReflection(leaf.chapter)!
  return { ...leaf, placeId, pathQuestion: question }
})

export function openMasterLeaves(through: number) {
  return leaves.filter(leaf => leaf.chapter <= through)
}

function gate(index: number) {
  return { kind: "chapter" as const, index, label: index === 33 ? "Эпилог" : `Глава ${index}` }
}

export function writingPrompt(leaf: OpenLeaf): CompositionPrompt {
  const unlockedAt = gate(leaf.chapter)
  return {
    id: `leaf-${leaf.chapter}`, unlockedAt,
    title: `${unlockedAt.label} · ${leaf.title}`, schoolQuestion: leaf.question,
    scaffold: [leaf.task, leaf.hint, `Сравните два прочтения: «${leaf.readings[0].label}» и «${leaf.readings[1].label}». Какое ближе вам?`],
  }
}

// Keep the original longer discussions; add a grounded local reply for every missing chapter.
export function withChapterTopics(existing: ConfusionNode[]): ConfusionNode[] {
  const covered = new Set(existing.map(topic => topic.unlockedAt.kind === "chapter" && topic.unlockedAt.index))
  const extra = leaves.filter(leaf => !covered.has(leaf.chapter)).map(leaf => ({
    id: `leaf-${leaf.chapter}`, unlockedAt: gate(leaf.chapter), title: leaf.question,
    summary: `${leaf.observation}\n\n${leaf.readings.map(r => r.argument).join("\n\n")}`,
    discussionQuestion: leaf.task,
  }))
  return [...existing, ...extra].sort((a, b) =>
    (a.unlockedAt.kind === "chapter" ? a.unlockedAt.index : 0) -
    (b.unlockedAt.kind === "chapter" ? b.unlockedAt.index : 0))
}
