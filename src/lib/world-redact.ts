import "server-only"

import { isUnlocked } from "@/lib/bookmark"
import {
  redactChapterGuides,
  redactEpisodeGuides,
} from "@/lib/guide-redact"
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
  world: World,
  bookmark: Bookmark
): World {
  const characters = world.characters.map((c) => redactCharacter(c, bookmark))
  const openIds = new Set(
    characters.filter((c) => c.name).map((c) => c.id)
  )
  const openPlaces = new Set(world.places.filter(p => isUnlocked(p.unlockedAt, bookmark)).map(p => p.id))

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
              (world.workId === "nineteen-eighty-four" &&
                bookmark.kind === "chapter" &&
                bookmark.index === 0 &&
                illustration.index === 1)
            )
            .map((illustration) =>
              world.workId === "nineteen-eighty-four" &&
              bookmark.kind === "chapter" &&
              bookmark.index === 0 &&
              illustration.index === 1
                ? {
                    ...illustration,
                    alt: "Тусклая комната с окном и небольшим столом",
                    description: "Первая иллюстрация читательского маршрута. Подробности сцены откроются после отметки главы.",
                  }
                : illustration
            ),
        }
      : {}),
    episodeGuides: redactEpisodeGuides(world.episodeGuides, bookmark),
    characters,
    relations: world.relations.filter(
      (relation) =>
        isUnlocked(relation.unlockedAt, bookmark) &&
        openIds.has(relation.from) &&
        openIds.has(relation.to)
    ),
    places: world.places.map((p) => redactPlace(p, bookmark)),
    timeline: world.timeline.map((e) => {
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
    ...(world.understandingCheck && isUnlocked(world.understandingCheck.unlockedAt, bookmark)
      ? { understandingCheck: world.understandingCheck } : {}),
  }
}
