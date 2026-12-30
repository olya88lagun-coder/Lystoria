import type { ResolvedAccess } from "@/lib/access"
import type { AnnaFocus } from "@/lib/anna-focus-types"
import type { CrimeFocus } from "@/lib/crime-focus-types"
import type { SoulsFocus } from "@/lib/souls-focus-types"
import type { MasterFocus } from "@/lib/master-book-focus-types"
import type { OneginScene } from "@/lib/onegin-scene-types"
import type { ClassicEducation } from "@/lib/classic-education"
import type { OpenLeaf } from "@/lib/worlds/master-leaf"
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

export type ReadingChoice = { label: string; response: string }

/** A discussion starter, not a quiz: neither reading has a score. */
export type ChapterReflection = {
  chapter: number
  placeId: string
  question: string
  context: string
  choices: [ReadingChoice, ReadingChoice]
}

/** Shape returned by POST /api/world — safe to import on the client. */
export type WorldClientPayload = {
  workId: string
  guideWorld?: World
  reflection?: ChapterReflection
  leaves?: OpenLeaf[]
  heroEdition?: ReturnType<typeof import("./worlds/hero-of-our-time").heroEditionAt>
  warWitnesses?: (string | null)[]
  warReading?: ReturnType<typeof import("./worlds/war-reading").warReading>
  warHistory?: ReturnType<typeof import("./worlds/war-and-peace").warHistory>
  warThemes?: { n: number; title: string; passages: number[] }[]
  warGlossary?: { index: number; term: string; meaning: string }[]
  warCheck?: import("./types").UnderstandingQuestion[]
  annaFocus?: AnnaFocus[]
  crimeFocus?: CrimeFocus[]
  soulsFocus?: SoulsFocus[]
  masterFocus?: MasterFocus[]
  oneginScenes?: OneginScene[]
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
  /** Filtered classic-education package when this world has one. */
  education: ClassicEducation | null
}

export type { Bookmark }
