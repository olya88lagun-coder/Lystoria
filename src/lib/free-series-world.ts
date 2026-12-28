import "server-only"
import { openDarkScenes } from "./dark-scenes"
import { cases } from "./sherlock-scenes"
import { episodeAt, guideCast } from "./free-series-cast"
import { seasonCheck } from "./free-series-checks"
import { freeSeries } from "./free-series"
import type { Bookmark, World } from "./types"

type Detail = [picture: string, people: string[], place?: string]
const winden: Record<string, Detail> = {
  "1-1": ["forest", ["jonas", "mikkel"], "forest"],
  "1-2": ["plant", ["ulrich", "mikkel"], "plant"],
  "1-3": ["cave", ["mikkel", "ulrich"], "cave"],
  "1-4": ["elisabeth", ["elisabeth", "charlotte"]],
  "1-5": ["letter", ["jonas", "mikkel"]],
  "1-6": ["cave", ["jonas", "martha"], "cave"],
  "1-7": ["hospital", ["jonas", "mikkel"], "hospital"],
  "1-8": ["ulrich", ["ulrich"]],
  "1-9": ["winden", ["ulrich"]],
  "1-10": ["bunker", ["jonas"], "bunker"],
  "2-1": ["plant", ["jonas"]],
  "2-2": ["mikkel", ["jonas", "mikkel"]],
  "2-3": ["claudia", ["claudia"]],
  "2-4": ["hall", ["jonas"], "hall"],
  "2-5": ["forest", ["ulrich", "mikkel"], "forest"],
  "2-6": ["letter", ["jonas"], "house"],
  "2-7": ["claudia", ["claudia"]],
  "2-8": ["house", ["jonas", "martha"], "house"],
  "3-1": ["winden", ["martha", "jonas"]],
  "3-2": ["factory", ["martha", "jonas"], "factory"],
  "3-3": ["martha", ["jonas", "martha"]],
  "3-4": ["clock", ["martha", "jonas"]],
  "3-5": ["plant", ["martha", "jonas"], "plant"],
  "3-6": ["jonas", ["jonas", "martha"], "house"],
  "3-7": ["shop", ["charlotte", "elisabeth", "noah", "tannhaus"], "shop"],
  "3-8": ["road", ["jonas", "martha", "tannhaus"], "road"],
}

// Only the two public guides use this path. Closed series still require their own grant.
export function openGuideWorld(id: string, bookmark: Bookmark): World | undefined {
  if (id !== "sherlock" && id !== "dark") return
  const empty: World = { workId: id, characters: [], places: [], relations: [], episodeGuides: [], timeline: [], confusionNodes: [] }
  if (bookmark.kind !== "episode") return empty
  const season = freeSeries[id].seasons.find(s => s.season === bookmark.season)
  if (!season || !Number.isInteger(bookmark.episode) || bookmark.episode < 1 || bookmark.episode > season.episodeCount) return empty

  const scenes = id === "dark" ? openDarkScenes(bookmark).map(scene => {
    const [picture, people, place] = winden[`${scene.season}-${scene.episode}`]
    return { ...scene, picture, people, place, title: scene.label, prompt: undefined,
      label: `Серия ${scene.episode} · ${scene.label}` }
  }) : cases.filter(s =>
    s.season < bookmark.season || (s.season === bookmark.season && s.episode <= bookmark.episode))
  const world: World = { ...empty, ...guideCast(id, bookmark) }
  for (const scene of scenes) {
    const { season, episode, hint, question, reading } = scene
    const key = `${season}-${episode}`
    const unlockedAt = episodeAt([season, episode])
    const { picture, people: characterIds, place, label } = scene
    world.episodeGuides!.push({ season, episode, hint, label })
    world.timeline.push({ id: key, label: scene.title, axis: "story",
      characterIds, placeIds: place ? [place] : [], unlockedAt })
    world.confusionNodes.push({ id: key, title: question, summary: reading,
      discussionQuestion: scene.prompt,
      imageSrc: `/places/${id}/${picture}.webp`, unlockedAt })
  }
  if (bookmark.episode === season.episodeCount) world.understandingCheck = seasonCheck(id, bookmark)
  return world
}
