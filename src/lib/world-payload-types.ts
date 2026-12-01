import type { ResolvedAccess } from "@/lib/access"
import type {
  Bookmark,
  ChapterGuide,
  EpisodeGuide,
  World,
  WorldAtmosphere,
} from "@/lib/types"

export type UnlockedWorldView = {
  characters: World["characters"]
  places: World["places"]
  timeline: World["timeline"]
  confusionNodes: World["confusionNodes"]
  chapterGuides: ChapterGuide[]
  episodeGuides: EpisodeGuide[]
}

/** Shape returned by POST /api/world — safe to import on the client. */
export type WorldClientPayload = {
  workId: string
  depth: boolean
  access: ResolvedAccess
  atmosphere: WorldAtmosphere | null
  silhouetteSrc?: string
  placeFogSrc?: string
  layerLabels?: Record<string, string>
  chapterGuides: ChapterGuide[]
  episodeGuides: EpisodeGuide[]
  world: World | null
  unlocked: UnlockedWorldView
  totals: { characters: number; places: number }
  companionPrompts: string[]
  confusionPrompts: string[]
  dossierSummary: string
}

export type { Bookmark }
