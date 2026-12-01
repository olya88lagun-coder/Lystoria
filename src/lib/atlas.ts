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

export type AtlasTimelineRail = {
  axis: PlaceLayer
  label: string
  events: TimelineEvent[]
  lockedCount: number
  nextUnlockChapter: number | null
}

const AXIS_LABEL: Record<PlaceLayer, string> = {
  moscow: "Москва",
  pilate: "Ершалаим",
}

export function buildAtlasPins(
  world: World,
  bookmark: Bookmark
): AtlasPlacePin[] {
  return world.places.map((place, index) => {
    const layer = place.layer ?? "moscow"
    const fallbackX = layer === "moscow" ? 25 + (index % 3) * 12 : 70 + (index % 2) * 10
    const fallbackY = 28 + (index % 4) * 16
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

export function buildAtlasRails(
  world: World,
  bookmark: Bookmark
): AtlasTimelineRail[] {
  const axes: PlaceLayer[] = ["moscow", "pilate"]
  return axes.map((axis) => {
    const all = world.timeline.filter((event) => (event.axis ?? "moscow") === axis)
    const events = all.filter((event) => isUnlocked(event.unlockedAt, bookmark))
    return {
      axis,
      label: AXIS_LABEL[axis],
      events,
      lockedCount: all.length - events.length,
      nextUnlockChapter: nextTimelineUnlockChapter(all, bookmark),
    }
  })
}
