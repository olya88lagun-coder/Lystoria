import { isUnlocked } from "@/lib/bookmark"
import { chapterFromBookmark } from "@/lib/unlock-hint"
import type {
  Bookmark,
  Place,
  PlaceLayer,
  TimelineEvent,
  World,
} from "@/lib/types"

export type AtlasPlacePin = Place & {
  unlocked: boolean
  x: number
  y: number
  layer: PlaceLayer
}

/** Scene context never includes material beyond the current reading boundary. */
export function getPlaceContext(world: World, placeId: string, bookmark: Bookmark) {
  const place = world.places.find(p => p.id === placeId)
  if (!place || !isUnlocked(place.unlockedAt, bookmark)) return { events: [], characters: [] }
  const events = world.timeline.filter(e => e.placeIds?.includes(placeId) && isUnlocked(e.unlockedAt, bookmark))
  const people = new Set(events.flatMap(e => e.characterIds ?? []))
  const characters = world.characters.filter(c => people.has(c.id) && Boolean(c.name) && isUnlocked(c.unlockedAt, bookmark))
  return { events, characters }
}

export type AtlasTimelineRail = {
  axis: PlaceLayer
  label: string
  events: TimelineEvent[]
  lockedCount: number
  nextUnlockChapter: number | null
  nextUnlockLabel: string | null
}

export function layerLabel(world: World, layer: PlaceLayer): string {
  return world.layerLabels?.[layer] ?? layer
}

export function collectAxes(world: World): PlaceLayer[] {
  const fromLabels = Object.keys(world.layerLabels ?? {})
  const fromPlaces = world.places.map((p) => p.layer ?? "main")
  const fromTimeline = world.timeline.map((e) => e.axis ?? "main")
  return [...new Set([...fromLabels, ...fromPlaces, ...fromTimeline])]
}

export function buildAtlasPins(
  world: World,
  bookmark: Bookmark
): AtlasPlacePin[] {
  return world.places.map((place, index) => {
    const layer = place.layer ?? "main"
    const fallbackX = 20 + (index % 4) * 18
    const fallbackY = 24 + (index % 5) * 14
    return {
      ...place,
      layer,
      unlocked: isUnlocked(place.unlockedAt, bookmark),
      x: place.map?.x ?? fallbackX,
      y: place.map?.y ?? fallbackY,
    }
  })
}

export function nextTimelineUnlockChapter(
  events: TimelineEvent[],
  bookmark: Bookmark
): number | null {
  const locked = events
    .filter((event) => !isUnlocked(event.unlockedAt, bookmark))
    .map((event) => chapterFromBookmark(event.unlockedAt))
    .filter((n): n is number => n != null)
    .sort((a, b) => a - b)
  return locked[0] ?? null
}

function nextTimelineUnlockLabel(
  events: TimelineEvent[],
  bookmark: Bookmark
): string | null {
  const locked = events
    .filter((event) => !isUnlocked(event.unlockedAt, bookmark))
    .sort((a, b) => {
      const ac = chapterFromBookmark(a.unlockedAt)
      const bc = chapterFromBookmark(b.unlockedAt)
      if (ac != null && bc != null) return ac - bc
      if (a.unlockedAt.kind === "episode" && b.unlockedAt.kind === "episode") {
        if (a.unlockedAt.season !== b.unlockedAt.season) {
          return a.unlockedAt.season - b.unlockedAt.season
        }
        return a.unlockedAt.episode - b.unlockedAt.episode
      }
      return 0
    })
  const next = locked[0]
  if (!next) return null
  if (next.unlockedAt.kind === "episode") {
    return `S${String(next.unlockedAt.season).padStart(2, "0")}E${String(next.unlockedAt.episode).padStart(2, "0")}`
  }
  const chapter = chapterFromBookmark(next.unlockedAt)
  return chapter ? `гл. ${chapter}` : null
}

export function buildAtlasRails(
  world: World,
  bookmark: Bookmark
): AtlasTimelineRail[] {
  return collectAxes(world).map((axis) => {
    const all = world.timeline.filter((event) => (event.axis ?? "main") === axis)
    const events = all.filter((event) => isUnlocked(event.unlockedAt, bookmark))
    return {
      axis,
      label: layerLabel(world, axis),
      events,
      lockedCount: all.length - events.length,
      nextUnlockChapter: nextTimelineUnlockChapter(all, bookmark),
      nextUnlockLabel: nextTimelineUnlockLabel(all, bookmark),
    }
  })
}
