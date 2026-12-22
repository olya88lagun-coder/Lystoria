import type { StudySource, LiteraryStudy } from "./literary-study"
import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark } from "@/lib/types"

/** Gate: either a chapter/episode bookmark, or only after the novel is finished. */
export type EducationGate =
  | { unlockedAt: Bookmark; requiresFinished?: false }
  | { requiresFinished: true; unlockedAt?: Bookmark }

export type GlossaryThemeId = "society" | "byt" | "poetics" | "duel"

export const GLOSSARY_THEME_LABELS: Record<GlossaryThemeId, string> = {
  society: "Свет и люди",
  byt: "Быт",
  poetics: "Поэтика",
  duel: "Дуэль и честь",
}

export type GlossaryEntry = EducationGate & {
  source?: StudySource
  id: string
  term: string
  meaning: string
  theme?: GlossaryThemeId
  context?: string
  whyItMatters?: string
  quote?: string
  readerPrompt?: string
}

export type CreationStory = EducationGate & {
  source?: StudySource
  id: string
  title: string
  body: string
}

export type EraGuideCard = EducationGate & {
  source?: StudySource
  id: string
  title: string
  body: string
  /** Optional place id to pin the card near an atlas location. */
  placeId?: string
}

export type PsychPortrait = EducationGate & {
  id: string
  characterId: string
  title: string
  wants: string
  fears: string
  contradiction: string
  choice: string
}

export type ClassicEssay = EducationGate & {
  id: string
  title: string
  schoolQuestion: string
  body: string
  readerPrompt: string
}

export type StanzaLesson = EducationGate & {
  id: string
  title: string
  summary: string
  sampleStanzas: { label: string; text: string; note: string }[]
  /** Optional verse for scroll/line reveal (public-domain text). */
  reveal?: { label: string; lines: string[]; note: string }
  opening?: { lines: string[]; observation: string; source: string; prompt: string }
}

/** Interactive letter artifact (public-domain excerpt). */
export type LetterArtifact = EducationGate & {
  id: string
  title: string
  lead: string
  lines: string[]
  footnote: string
}

export type ClassicActivity = EducationGate & {
  id: string
  title: string
  prompt: string
  kind: "notice" | "compare" | "argue" | "form"
  hint?: string
}

export type CompositionPrompt = EducationGate & {
  reading?: {
    chapter: number
    placeId: string
    locator: string
    source: string
    excerpt: string
    detail: string
    choices: [string, string][]
    personal: string
    tool: "form" | "voices" | "scenes" | "parallels" | "context"
    investigation?: {
      title: string
      evidence: { title: string; locator: string; observation: string; possibility: string; objection: string }[]
    }
  }
  id: string
  title: string
  schoolQuestion: string
  scaffold: string[]
}

export type CompositionStudio = {
  intro: string
  prompts: CompositionPrompt[]
}

export type QuizQuestion = {
  id: string
  prompt: string
  options: string[]
  /** 0-based index into options */
  correctIndex: number
  why: string
}

export type ClassicQuiz = {
  id: string
  requiresFinished: true
  title: string
  intro: string
  questions: QuizQuestion[]
}

export type MotiveOption = {
  id: string
  label: string
  hint?: string
}

/** Key scene with hypotheses — reader chooses, no right/wrong grade. */
export type MotiveScene = EducationGate & {
  id: string
  title: string
  sceneLabel: string
  prompt: string
  quote?: string
  motives: MotiveOption[]
}

export type CreationTimelineBeat = EducationGate & {
  id: string
  year: string
  title: string
  body: string
}

export type HeroRouteStop = EducationGate & {
  id: string
  label: string
  placeId: string
}

export type ClassicEducation = {
  study?: LiteraryStudy
  glossary: GlossaryEntry[]
  creationStory: CreationStory[]
  eraGuide: EraGuideCard[]
  psychPortraits: PsychPortrait[]
  essays: ClassicEssay[]
  stanzaLesson: StanzaLesson | null
  letterArtifact?: LetterArtifact | null
  activities: ClassicActivity[]
  compositionStudio: CompositionStudio
  quiz: ClassicQuiz | null
  motiveScenes?: MotiveScene[]
  creationTimeline?: CreationTimelineBeat[]
  heroRoute?: HeroRouteStop[]
}

export type EducationFilterOptions = {
  /** Explicit «прочитал целиком» / dossier status finished. */
  finished?: boolean
  /** Last chapter index for this work — bookmark at/after it counts as finished. */
  lastChapterIndex?: number
}

export function isWorkFinished(
  bookmark: Bookmark,
  options: EducationFilterOptions = {}
): boolean {
  if (options.finished) return true
  if (
    typeof options.lastChapterIndex === "number" &&
    bookmark.kind === "chapter" &&
    bookmark.index >= options.lastChapterIndex
  ) {
    return true
  }
  return false
}

export function isEducationItemOpen(
  gate: EducationGate,
  bookmark: Bookmark,
  options: EducationFilterOptions = {}
): boolean {
  const finished = isWorkFinished(bookmark, options)
  if (gate.requiresFinished) {
    return finished
  }
  if (gate.unlockedAt) {
    return isUnlocked(gate.unlockedAt, bookmark)
  }
  return false
}

function filterGateList<T extends EducationGate>(
  items: T[],
  bookmark: Bookmark,
  options: EducationFilterOptions
): T[] {
  return items.filter((item) => isEducationItemOpen(item, bookmark, options))
}

/** Client-safe education slice: only open glossary/essays/etc. Quiz omitted until finished. */
export function filterClassicEducation(
  education: ClassicEducation,
  bookmark: Bookmark,
  options: EducationFilterOptions = {}
): ClassicEducation {
  const finished = isWorkFinished(bookmark, options)
  const stanza =
    education.stanzaLesson &&
    isEducationItemOpen(education.stanzaLesson, bookmark, options)
      ? education.stanzaLesson
      : null
  const letter =
    education.letterArtifact &&
    isEducationItemOpen(education.letterArtifact, bookmark, options)
      ? education.letterArtifact
      : null

  return {
    study: education.study ? {
      parallels: filterGateList(education.study.parallels, bookmark, options).filter(item =>
        isUnlocked({ kind: "chapter", index: Math.min(item.a.chapter, item.b.chapter), label: "" }, bookmark)).map(item => ({
        ...item,
        a: isUnlocked({ kind: "chapter", index: item.a.chapter, label: "" }, bookmark) ? item.a : { locked: true as const, chapter: item.a.chapter },
        b: isUnlocked({ kind: "chapter", index: item.b.chapter, label: "" }, bookmark) ? item.b : { locked: true as const, chapter: item.b.chapter },
      })),
      scenes: filterGateList(education.study.scenes, bookmark, options).filter(scene => isUnlocked({ kind: "chapter", index: scene.chapter, label: "" }, bookmark)).map(scene => ({
        ...scene,
        interpretation: isUnlocked({ kind: "chapter", index: Math.max(scene.chapter, scene.interpretationChapter), label: "" }, bookmark) ? scene.interpretation : "",
      })),
      debates: filterGateList(education.study.debates, bookmark, options),
    } : undefined,
    glossary: filterGateList(education.glossary, bookmark, options),
    creationStory: filterGateList(education.creationStory, bookmark, options),
    eraGuide: filterGateList(education.eraGuide, bookmark, options),
    psychPortraits: filterGateList(
      education.psychPortraits,
      bookmark,
      options
    ),
    essays: filterGateList(education.essays, bookmark, options),
    stanzaLesson: stanza,
    letterArtifact: letter,
    activities: filterGateList(education.activities, bookmark, options),
    compositionStudio: {
      intro: education.compositionStudio.intro,
      prompts: filterGateList(
        education.compositionStudio.prompts,
        bookmark,
        options
      ),
    },
    quiz: finished ? education.quiz : null,
    motiveScenes: education.motiveScenes
      ? filterGateList(education.motiveScenes, bookmark, options)
      : undefined,
    creationTimeline: education.creationTimeline
      ? filterGateList(education.creationTimeline, bookmark, options)
      : undefined,
    heroRoute: education.heroRoute
      ? filterGateList(education.heroRoute, bookmark, options)
      : undefined,
  }
}
