import { algernonEducation, algernonStudy } from "./algernon-education"
import { crimeEducation, crimeStudy } from "./crime-education"
import { annaEducation } from "./anna-education"
import { janeEducation, janeStudy } from "./jane-education"
import { littlePrinceEducation, littlePrinceStudy } from "./little-prince-education"
import { orwellEducation, orwellStudy } from "./orwell-education"
import { beartownEducation, beartownStudy } from "./beartown-education"
import { prideEducation, prideStudy } from "./pride-education"
import { reviewSchoolEducation } from "./school-education-review"
import { masterEducation, schoolStudies } from "./school-literature"
import "server-only"

import { scopeAnthologyWorld } from "@/lib/series-shell"
import { isUnlocked } from "@/lib/bookmark"
import { getWork } from "@/lib/works"
import type { Bookmark, EpisodeGuide, World } from "@/lib/types"
import { beartownWorld } from "@/lib/worlds/beartown"
import {
  potterCharacterAt,
  harryPotterBookEducation,
  harryPotterBookStudy,
  harryPotterBookWorld,
} from "@/lib/worlds/harry-potter-book"
import { prideAndPrejudiceWorld } from "@/lib/worlds/pride-and-prejudice"
import { chernobylWorld } from "@/lib/worlds/chernobyl"
import { severanceWorld } from "@/lib/worlds/severance"
import { trueDetectiveWorld } from "@/lib/worlds/true-detective"
import { friendsWorld } from "@/lib/worlds/friends"
import { harryWorld as harryPotterFilmWorld } from "@/lib/harry-potter-content"
import { littlePrinceWorld } from "@/lib/worlds/little-prince"
import { crimeWorld } from "@/lib/worlds/crime-and-punishment"
import { soulsWorld } from "@/lib/worlds/dead-souls"
import { soulsEducation, soulsStudy } from "@/lib/worlds/souls-education"
import { masterAndMargaritaWorld } from "@/lib/worlds/master-and-margarita"
import { prestigeWorld } from "@/lib/worlds/prestige"
import { edenCharacterAt, edenWorld } from "@/lib/worlds/east-of-eden"
import { orwellWorld } from "@/lib/worlds/nineteen-eighty-four"
import { arrivalWorld } from "@/lib/worlds/arrival"
import { janeCharacterAt, janeEyreWorld } from "@/lib/worlds/jane-eyre"
import { poetsWorld } from "@/lib/worlds/poets"
import { trumanWorld } from "@/lib/worlds/truman"
import { shawshankWorld } from "@/lib/worlds/shawshank"
import { shutterIslandWorld } from "@/lib/worlds/shutter-island"
import { flowersForAlgernonWorld } from "@/lib/worlds/flowers-for-algernon"
import { stalkerWorld } from "@/lib/worlds/stalker"
import {
  eugeneOneginWorld,
  getEugeneOneginEducation,
} from "@/lib/worlds/eugene-onegin"
import type { ClassicEducation } from "@/lib/classic-education"

import { heroWorld } from "./hero-of-our-time"
import { warAndPeace } from "./war-and-peace"
import { annaWorld } from "./anna-karenina"

const worldsByWorkId: Record<string, World> = {
  "anna-karenina": annaWorld,
  "hero-of-our-time": heroWorld,
  "war-and-peace": warAndPeace,
  "east-of-eden": edenWorld,
  "harry-potter-film": harryPotterFilmWorld,
  "harry-potter-book": harryPotterBookWorld,
  "master-and-margarita": masterAndMargaritaWorld,
  chernobyl: chernobylWorld,
  severance: severanceWorld,
  "true-detective": trueDetectiveWorld,
  beartown: beartownWorld,
  "pride-and-prejudice": prideAndPrejudiceWorld,
  friends: friendsWorld,
  "little-prince": littlePrinceWorld,
  "crime-and-punishment": crimeWorld,
  "dead-souls": soulsWorld,
  "the-prestige": prestigeWorld,
  "nineteen-eighty-four": orwellWorld,
  arrival: arrivalWorld,
  "jane-eyre": janeEyreWorld,
  "dead-poets-society": poetsWorld,
  "truman-show": trumanWorld,
  "shawshank-redemption": shawshankWorld,
  "shutter-island": shutterIslandWorld,
  "flowers-for-algernon": flowersForAlgernonWorld,
  stalker: stalkerWorld,
  "eugene-onegin": eugeneOneginWorld,
}

const educationByWorkId: Record<string, () => ClassicEducation> = {
  "harry-potter-book": () => harryPotterBookEducation,
  "eugene-onegin": getEugeneOneginEducation,
  "master-and-margarita": () => masterEducation,
  "crime-and-punishment": () => crimeEducation,
  "dead-souls": () => soulsEducation,
  "jane-eyre": () => janeEducation,
  "nineteen-eighty-four": () => orwellEducation,
  "flowers-for-algernon": () => algernonEducation,
  "little-prince": () => littlePrinceEducation,
  "pride-and-prejudice": () => prideEducation,
  beartown: () => beartownEducation,
}

export function getWorld(workId: string): World | undefined {
  const work = getWork(workId)
  if (!work?.hasWorld) {
    return undefined
  }
  return worldsByWorkId[workId]
}

export function getClassicEducation(
  workId: string
): ClassicEducation | undefined {
  if (workId === "anna-karenina") return annaEducation
  const loader = educationByWorkId[workId]
  return loader
    ? reviewSchoolEducation(workId, {
        ...loader(),
        study:
          workId === "crime-and-punishment"
            ? crimeStudy
            : workId === "dead-souls"
              ? soulsStudy
            : workId === "jane-eyre"
              ? janeStudy
              : workId === "nineteen-eighty-four"
                ? orwellStudy
                : workId === "flowers-for-algernon"
                  ? algernonStudy
                  : workId === "little-prince"
                    ? littlePrinceStudy
                    : workId === "pride-and-prejudice"
                      ? prideStudy
                      : workId === "beartown"
                        ? beartownStudy
                        : workId === "harry-potter-book"
                          ? harryPotterBookStudy
                          : schoolStudies[workId],
      })
    : undefined
}

export type UnlockedWorldView = {
  characters: World["characters"]
  places: World["places"]
  timeline: World["timeline"]
  confusionNodes: World["confusionNodes"]
  chapterGuides: NonNullable<World["chapterGuides"]>
  episodeGuides: EpisodeGuide[]
}

export function emptyUnlockedWorld(): UnlockedWorldView {
  return {
    characters: [],
    places: [],
    timeline: [],
    confusionNodes: [],
    chapterGuides: [],
    episodeGuides: [],
  }
}

export function getUnlockedWorld(
  workId: string,
  bookmark: Bookmark
): UnlockedWorldView {
  const source = getWorld(workId)
  if (!source) return emptyUnlockedWorld()
  const world = scopeAnthologyWorld(source, bookmark)

  const chapterGuides =
    world.chapterGuides?.filter((guide) =>
      isUnlocked(
        { kind: "chapter", index: guide.index, label: guide.label },
        bookmark
      )
    ) ?? []

  const episodeGuides =
    world.episodeGuides?.filter((guide) =>
      isUnlocked(
        {
          kind: "episode",
          season: guide.season,
          episode: guide.episode,
          label: guide.label,
        },
        bookmark
      )
    ) ?? []

  const characters = world.characters.filter((c) => isUnlocked(c.unlockedAt, bookmark))
  return {
    characters: workId === "harry-potter-book" ? characters.map(c => potterCharacterAt(c, bookmark))
      : workId === "jane-eyre" ? characters.map(c => janeCharacterAt(c, bookmark))
      : workId === "east-of-eden" ? characters.map(c => edenCharacterAt(c, bookmark)) : characters,
    places: world.places.filter((p) => isUnlocked(p.unlockedAt, bookmark)),
    timeline: world.timeline.filter((t) => isUnlocked(t.unlockedAt, bookmark)),
    confusionNodes: world.confusionNodes.filter((n) =>
      isUnlocked(n.unlockedAt, bookmark)
    ),
    chapterGuides,
    episodeGuides,
  }
}
