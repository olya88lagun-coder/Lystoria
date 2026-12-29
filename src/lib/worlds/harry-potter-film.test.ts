import { existsSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { companionPrompts } from "@/lib/work-prompts"
import { getUnlockedWorld, getWork, getWorld } from "@/lib/worlds"

const min = (minutes: number) =>
  ({
    kind: "timecode" as const,
    seconds: minutes * 60,
    label: `${minutes} мин`,
  })

describe("Harry Potter film closed world", () => {
  it("marks the first film as a free closed world with a header and cover", () => {
    const work = getWork("harry-potter-film")
    const world = getWorld("harry-potter-film")
    expect(work?.title).toBe("Гарри Поттер и философский камень")
    expect(work?.kind).toBe("film")
    expect(work?.hasWorld).toBe(true)
    expect(work?.coverSrc).toBe("/brand/covers/harry-potter-film.webp")
    expect(work?.headerSrc).toBe("/places/harry-potter-film/header.webp")
    expect(world?.atmosphere?.imageSrc).toBe(work?.headerSrc)
  })

  it("opens the first film only after explicit full viewing, independent of runtime guesses", () => {
    for (const bookmark of [min(5),min(90),min(152),min(500)]) {
      const partial = getUnlockedWorld("harry-potter-film", bookmark)
      expect(partial.characters).toEqual([])
      expect(partial.confusionNodes).toEqual([])
      expect(partial.timeline).toEqual([])
    }
    const full=getUnlockedWorld("harry-potter-film",{kind:"timecode",seconds:9120,label:"Фильм просмотрен"})
    expect(full.characters).toHaveLength(20)
    expect(full.characters.map(c=>c.id)).not.toContain("arthur")
    expect(full.places.map(p=>p.id)).toEqual(["diagon-alley","hogwarts","great-hall","mirror","chess"])
    expect(full.confusionNodes.map(node => node.id)).toEqual([
      "letter", "choice", "troll", "snape", "mirror", "fluffy", "trio", "stone", "lily", "neville",
    ])
    expect(full.timeline.map(event => event.id)).toEqual(full.confusionNodes.map(node => node.id))
  })

  it("serves companion chips after Diagon Alley without later spoilers", () => {
    const work = getWork("harry-potter-film")!
    const prompts = companionPrompts(work, min(45))
    expect(prompts.some((prompt) => prompt.includes("Косом переулке"))).toBe(
      true
    )
  })

  it("ships the connected illustrations including Dursleys, Weasleys, Wood and Nick", () => {
    const world = getWorld("harry-potter-film")!
    const root = process.cwd()
    const paths = [
      getWork("harry-potter-film")!.coverSrc!,
      getWork("harry-potter-film")!.headerSrc!,
      ...world.characters.map((character) => character.portrait?.imageSrc),
      ...world.places.map((place) => place.imageSrc),
    ]
    expect(world.characters).toHaveLength(20)
    expect(paths.every(Boolean)).toBe(true)
    for (const path of paths) {
      expect(existsSync(join(root, "content/media", path!.slice(1)))).toBe(true)
    }
  })
})
