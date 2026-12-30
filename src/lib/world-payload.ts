import "server-only"
import { openGuideWorld } from "./free-series-world"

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
import { heroEditionAt } from "./worlds/hero-of-our-time"
import { warReading, warWitnesses } from "@/lib/worlds/war-reading"
import { warCheck, warGlossary, warThemes, warHistory } from "@/lib/worlds/war-and-peace"
import { openAnnaFocus } from "@/lib/worlds/anna-focus"
import { openCrimeFocus } from "@/lib/worlds/crime-focus"
import { openSoulsFocus } from "@/lib/worlds/souls-focus"
import { openMasterFocus } from "@/lib/worlds/master-book-focus"
import { openOneginScenes } from "@/lib/worlds/onegin-scenes"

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
    const guideWorld = openGuideWorld(workId, bookmark)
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
      ...(guideWorld && { guideWorld }),
      episodeGuides: [],
      world: null,
      unlocked: emptyUnlockedWorld(),
      totals: { characters: 0, places: 0 },
      companionPrompts: guideWorld ? guideWorld.confusionNodes.slice(-3).reverse().map(scene => scene.title) : thin,
      confusionPrompts: [],
      dossierSummary: guideWorld ? "В путеводителе подсказки открываются по мере просмотра." : work?.hasWorld
        ? "Курируемый мир закрыт доступом — откройте его в каталоге или на странице планов."
        : "Тонкий слой: закладка и заметки есть, курируемого мира пока нет.",
      education: null,
    }
  }

  const unlocked = getUnlockedWorld(workId, bookmark)
  const clientWorld = redactWorldForBookmark(world, bookmark)
  const chapterGuides = redactChapterGuides(world.chapterGuides, bookmark)
  const episodeGuides = clientWorld.episodeGuides ?? []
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
  const warPage = workId === "war-and-peace" && bookmark.kind === "chapter"
    ? warReading(bookmark.index) : undefined
  const annaFocus = workId === "anna-karenina" && bookmark.kind === "chapter"
    ? openAnnaFocus(bookmark.index) : undefined
  const oneginScenes = workId === "eugene-onegin" && bookmark.kind === "chapter"
    ? openOneginScenes(bookmark.index) : undefined
  const crimeFocus = workId === "crime-and-punishment" && bookmark.kind === "chapter"
    ? openCrimeFocus(bookmark.index) : undefined
  const soulsFocus = workId === "dead-souls" && bookmark.kind === "chapter"
    ? openSoulsFocus(bookmark.index) : undefined
  const masterFocus = workId === "master-and-margarita" && bookmark.kind === "chapter"
    ? openMasterFocus(bookmark.index) : undefined
  if (annaFocus && education) {
    // Even the title and the chapter number of a later parallel can give away a motif.
    if (education.study) {
      education.study.parallels = education.study.parallels.filter(pair => !pair.a.locked && !pair.b.locked)
    }
    const current = unlocked.confusionNodes.at(-1)
    if (current?.discussionQuestion) {
      education.compositionStudio.prompts.unshift({
        id: current.id, title: current.title, unlockedAt: current.unlockedAt,
        schoolQuestion: current.discussionQuestion,
        scaffold: ["Чьими глазами показана сцена?", "Какая деталь поддерживает ваш ответ?",
          "Как ещё можно понять эту деталь?", "Что изменилось в вашем первом впечатлении?"],
      })
    }
  }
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
    ...(workId === "hero-of-our-time" && bookmark.kind === "chapter" && { heroEdition: heroEditionAt(bookmark.index) }),
    ...(workId === "war-and-peace" && bookmark.kind === "chapter" && {
      warReading: warPage, warWitnesses: warWitnesses(bookmark.index),
      warHistory: warHistory(bookmark.index),
      warThemes: warThemes(bookmark.index), warCheck: warCheck(bookmark.index), warGlossary: warGlossary(bookmark.index),
    }),
    ...(annaFocus && { annaFocus }),
    ...(crimeFocus && { crimeFocus }),
    ...(soulsFocus && { soulsFocus }),
    ...(masterFocus && { masterFocus }),
    ...(oneginScenes && { oneginScenes }),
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
    companionPrompts: warPage
      ? [warPage.question, warPage.second?.question ?? "Какую деталь этой главы легко пропустить?", "Помоги мне найти опору для ответа в тексте"]
      : (annaFocus?.at(-1)?.question ?? crimeFocus?.at(-1)?.question)
      ? [annaFocus?.at(-1)?.question ?? crimeFocus!.at(-1)!.question, "Какую деталь этой главы легко пропустить?", "Что здесь сказано вслух, а что осталось при себе?"]
      : annaFocus && guide?.hint
        ? [guide.hint, "Какую деталь этой главы легко пропустить?", "Помоги увидеть сцену глазами другого героя"]
        : companionPrompts(work, bookmark),
    confusionPrompts: confusionPrompts(work, bookmark),
    dossierSummary,
    education,
  }
}
