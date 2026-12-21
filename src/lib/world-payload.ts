import "server-only"

import { canUseClosedDepth, resolveWorldAccess } from "@/lib/access"
import type { StoredGrant } from "@/lib/access-server"
import {
  companionPrompts,
  confusionPrompts,
  DEFAULT_COMPANION,
} from "@/lib/work-prompts"
import type { Bookmark } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"
import {
  redactChapterGuides,
  redactEpisodeGuides,
} from "@/lib/guide-redact"
import { filterClassicEducation } from "@/lib/classic-education"
import { getWork } from "@/lib/works"
import {
  emptyUnlockedWorld,
  getClassicEducation,
  getUnlockedWorld,
  getWorld,
} from "@/lib/worlds"
import { redactWorldForBookmark } from "@/lib/world-redact"
import { masterReflection } from "@/lib/worlds/master-reflections"
import { openMasterLeaves, writingPrompt } from "@/lib/worlds/master-leaves"

export type { WorldClientPayload } from "@/lib/world-payload-types"

export function buildWorldPayload(
  workId: string,
  bookmark: Bookmark,
  grants: Record<string, StoredGrant>
): WorldClientPayload {
  const work = getWork(workId)
  const access = resolveWorldAccess(workId, grants)
  const depth = canUseClosedDepth(access)
  const world = getWorld(workId)

  if (!work || !world || !depth) {
    const thin =
      work && !work.hasWorld
        ? companionPrompts(work, bookmark)
        : [...DEFAULT_COMPANION]
    return {
      workId,
      depth: false,
      access,
      atmosphere: null,
      chapterGuides: [],
      episodeGuides: [],
      world: null,
      unlocked: emptyUnlockedWorld(),
      totals: { characters: 0, places: 0 },
      companionPrompts: thin,
      confusionPrompts: [],
      dossierSummary: work?.hasWorld
        ? "Курируемый мир закрыт доступом — откройте его в каталоге или на странице планов."
        : "Тонкий слой: закладка и заметки есть, курируемого мира пока нет.",
      education: null,
    }
  }

  const unlocked = getUnlockedWorld(workId, bookmark)
  const clientWorld = redactWorldForBookmark(world, bookmark)
  const chapterGuides = redactChapterGuides(world.chapterGuides, bookmark)
  const episodeGuides = redactEpisodeGuides(world.episodeGuides, bookmark)
  const guide =
    bookmark.kind === "chapter"
      ? chapterGuides.find((g) => g.index === bookmark.index)
      : bookmark.kind === "episode"
        ? episodeGuides.find(
            (g) =>
              g.season === bookmark.season && g.episode === bookmark.episode
          )
        : undefined

  const rawEducation = getClassicEducation(workId)
  const lastChapterIndex = world.chapterGuides?.length
    ? Math.max(...world.chapterGuides.map((g) => g.index))
    : undefined
  const education = rawEducation
    ? filterClassicEducation(rawEducation, bookmark, { lastChapterIndex })
    : null
  const leaves = workId === "master-and-margarita" && bookmark.kind === "chapter"
    ? openMasterLeaves(bookmark.index) : undefined
  if (education && leaves) {
    education.compositionStudio = {
      ...education.compositionStudio,
      prompts: [...leaves.map(writingPrompt).reverse(), ...education.compositionStudio.prompts],
    }
  }

  const dossierSummary = [
    bookmark.kind === "chapter" && bookmark.index === 0
      ? "Мир ещё закрыт — поставьте первую главу, и досье наполнится."
      : bookmark.kind === "episode" && bookmark.episode === 0
        ? "Мир ещё закрыт — отметьте первую серию, и досье наполнится."
        : [
            `Открыто героев: ${unlocked.characters.length} из ${world.characters.length}.`,
            `Мест: ${unlocked.places.length} из ${world.places.length}.`,
            education
              ? `Слов в словаре: ${education.glossary.length}.`
              : undefined,
            guide?.hint || undefined,
          ]
            .filter(Boolean)
            .join(" "),
  ].join("")

  return {
    workId,
    depth: true,
    ...(workId === "master-and-margarita" && bookmark.kind === "chapter"
      ? { reflection: masterReflection(bookmark.index), leaves }
      : {}),
    access,
    atmosphere: world.atmosphere ?? null,
    silhouetteSrc: world.silhouetteSrc,
    placeFogSrc: world.placeFogSrc,
    layerLabels: world.layerLabels,
    chapterGuides,
    episodeGuides,
    world: {
      ...clientWorld,
      chapterGuides,
      episodeGuides,
    },
    unlocked,
    totals: {
      characters: world.characters.length,
      places: world.places.length,
    },
    companionPrompts: companionPrompts(work, bookmark),
    confusionPrompts: confusionPrompts(work, bookmark),
    dossierSummary,
    education,
  }
}
