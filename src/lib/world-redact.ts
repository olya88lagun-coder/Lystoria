import "server-only"
import { janeCharacterAt } from "./worlds/jane-eyre"
import { edenCharacterAt } from "./worlds/east-of-eden"

import { isUnlocked } from "@/lib/bookmark"
import {
  redactChapterGuides,
  redactEpisodeGuides,
} from "@/lib/guide-redact"
import { getSeriesShell, scopeAnthologyWorld, selectSeriesUnderstandingCheck } from "@/lib/series-shell"
import type { Bookmark, Character, Place, TimelineEvent, World } from "@/lib/types"

/** Locked cast node — silhouette only, no spoiler identity. */
function redactCharacter(character: Character, bookmark: Bookmark): Character {
  if (isUnlocked(character.unlockedAt, bookmark)) return character
  return {
    id: character.id,
    name: "",
    unlockedAt: character.unlockedAt,
  }
}

function redactPlace(place: Place, bookmark: Bookmark): Place {
  if (isUnlocked(place.unlockedAt, bookmark)) return place
  return {
    id: place.id,
    name: "",
    unlockedAt: place.unlockedAt,
    layer: place.layer,
    map: place.map,
  }
}

function redactTimelineEvent(
  event: TimelineEvent,
  bookmark: Bookmark
): TimelineEvent {
  if (isUnlocked(event.unlockedAt, bookmark)) return event
  return {
    id: event.id,
    label: "",
    axis: event.axis,
    unlockedAt: event.unlockedAt,
  }
}

/**
 * Client-safe world slice for an owned grant: only unlocked story content
 * keeps names, notes, portraits and relation text. Locked nodes stay as
 * silhouette / fog placeholders so the UI can show “ещё в тени”.
 */
export function redactWorldForBookmark(
  source: World,
  bookmark: Bookmark
): World {
  const world = scopeAnthologyWorld(source, bookmark)
  const characters = world.characters.map((c) => {
    const visible = redactCharacter(c, bookmark)
    if (world.workId === "harry-potter-book" && visible.id === "quirrell" && visible.portrait &&
        bookmark.kind === "chapter" && bookmark.index >= 5 && bookmark.index < 7) {
      return { ...visible, portrait: { ...visible.portrait,
        imageSrc: "/portraits/harry-potter-book/quirrell-pub.webp",
        description: "Бледный молодой человек с тревожным взглядом. В пабе он заметно нервничает.",
      } }
    }
    if (world.workId === "jane-eyre") return janeCharacterAt(visible, bookmark)
    return world.workId === "east-of-eden" ? edenCharacterAt(visible, bookmark) : visible
  })
  const openIds = new Set(
    characters.filter((c) => c.name).map((c) => c.id)
  )
  const openPlaces = new Set(world.places.filter(p => isUnlocked(p.unlockedAt, bookmark)).map(p => p.id))
  const anna = world.workId === "anna-karenina"
  const previewAtStart = world.workId === "nineteen-eighty-four" && bookmark.kind === "chapter" && bookmark.index === 0
  const isHarryBookOpening = world.workId === "harry-potter-book" && bookmark.kind === "chapter" && bookmark.index === 0
  const openingPreviewCopy: Record<number, { alt: string; description: string }> = isHarryBookOpening ? {
    1: {
      alt: "Тихая улица с одинаковыми домами",
      description: "Первая иллюстрация. Подробности откроются после первой главы.",
    },
  } : previewAtStart ? {
    1: {
      alt: "Тусклая комната с окном и небольшим столом",
      description: "Первая иллюстрация читательского маршрута. Подробности сцены откроются после отметки главы.",
    },
    10: {
      alt: "Двое встречаются в зелёной долине среди деревьев",
      description: "Иллюстрация одной из следующих сцен. Её подробности откроются после отметки соответствующей главы.",
    },
    25: {
      alt: "Словарь и корректурные листы на письменном столе",
      description: "Иллюстрация приложения. Её подробности откроются после отметки приложения.",
    },
  } : {}

  return {
    workId: world.workId,
    atmosphere: world.atmosphere,
    silhouetteSrc: world.silhouetteSrc,
    placeFogSrc: world.placeFogSrc,
    layerLabels: world.layerLabels,
    chapterGuides: redactChapterGuides(world.chapterGuides, bookmark),
    ...(world.chapterIllustrations
      ? {
          chapterIllustrations: world.chapterIllustrations
            .filter((illustration) =>
              isUnlocked(illustration.unlockedAt, bookmark) ||
              Boolean(openingPreviewCopy[illustration.index])
            )
            .map((illustration) => {
              const safePreview = openingPreviewCopy[illustration.index]
              return safePreview ? { ...illustration, ...safePreview } : illustration
            }),
        }
      : {}),
    episodeGuides: redactEpisodeGuides(world.episodeGuides, bookmark, getSeriesShell(world.workId)?.episodeScenes),
    characters,
    relations: world.relations.filter(
      (relation) =>
        isUnlocked(relation.unlockedAt, bookmark) &&
        openIds.has(relation.from) &&
        openIds.has(relation.to)
    ),
    places: anna ? world.places.filter(p => openPlaces.has(p.id)) : world.places.map(p => redactPlace(p, bookmark)),
    timeline: (anna ? world.timeline.filter(e => isUnlocked(e.unlockedAt, bookmark)) : world.timeline).map((e) => {
      const event = redactTimelineEvent(e, bookmark)
      return {
        ...event,
        ...(event.characterIds ? { characterIds: event.characterIds.filter(id => openIds.has(id)) } : {}),
        ...(event.placeIds ? { placeIds: event.placeIds.filter(id => openPlaces.has(id)) } : {}),
      }
    }),
    confusionNodes: world.confusionNodes.filter((node) =>
      isUnlocked(node.unlockedAt, bookmark)
    ),
    ...((): Pick<World, "understandingCheck"> => {
      const check = selectSeriesUnderstandingCheck(world, bookmark)
      return check ? { understandingCheck: check } : {}
    })(),
  }
}
