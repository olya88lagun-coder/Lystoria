import { isUnlocked } from "@/lib/bookmark"
import { getWork } from "@/lib/works"
import type { Bookmark, World } from "@/lib/types"
import { masterAndMargaritaWorld } from "@/lib/worlds/master-and-margarita"

export { getWork } from "@/lib/works"
export { works } from "@/lib/works"

const worldsByWorkId: Record<string, World> = {
  "master-and-margarita": masterAndMargaritaWorld,
}

export function getWorld(workId: string): World | undefined {
  const work = getWork(workId)
  if (!work?.hasWorld) {
    return undefined
  }
  return worldsByWorkId[workId]
}

export type UnlockedWorldView = {
  characters: World["characters"]
  places: World["places"]
  timeline: World["timeline"]
  confusionNodes: World["confusionNodes"]
  chapterGuides: NonNullable<World["chapterGuides"]>
}

export function getUnlockedWorld(
  workId: string,
  bookmark: Bookmark
): UnlockedWorldView {
  const world = getWorld(workId)
  if (!world) {
    return {
      characters: [],
      places: [],
      timeline: [],
      confusionNodes: [],
      chapterGuides: [],
    }
  }

  const chapterGuides =
    world.chapterGuides?.filter((guide) =>
      isUnlocked(
        { kind: "chapter", index: guide.index, label: guide.label },
        bookmark
      )
    ) ?? []

  return {
    characters: world.characters.filter((c) => isUnlocked(c.unlockedAt, bookmark)),
    places: world.places.filter((p) => isUnlocked(p.unlockedAt, bookmark)),
    timeline: world.timeline.filter((t) => isUnlocked(t.unlockedAt, bookmark)),
    confusionNodes: world.confusionNodes.filter((n) =>
      isUnlocked(n.unlockedAt, bookmark)
    ),
    chapterGuides,
  }
}