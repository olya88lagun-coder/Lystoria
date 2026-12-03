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

  it("opens cast and places by film minutes", () => {
    const night = getUnlockedWorld("harry-potter-film", min(5))
    expect(night.characters.map((c) => c.id)).toEqual([
      "dumbledore",
      "mcgonagall",
    ])

    const early = getUnlockedWorld("harry-potter-film", min(10))
    expect(early.characters.map((c) => c.id)).toEqual([
      "dumbledore",
      "mcgonagall",
      "vernon",
      "petunia",
      "dudley",
      "harry",
    ])
    expect(early.places).toEqual([])

    const platform = getUnlockedWorld("harry-potter-film", min(55))
    expect(platform.characters.map((c) => c.id)).toEqual(
      expect.arrayContaining([
        "molly",
        "arthur",
        "percy",
        "fred",
        "george",
        "ginny",
        "ron",
      ])
    )

    const full = getUnlockedWorld("harry-potter-film", min(90))
    expect(full.characters).toHaveLength(21)
    expect(full.characters.map((c) => c.id)).toContain("oliver-wood")
    expect(full.characters.map((c) => c.id)).toContain("nearly-headless-nick")
    expect(full.places.map((p) => p.id)).toEqual([
      "diagon-alley",
      "hogwarts",
      "great-hall",
    ])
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
    expect(world.characters).toHaveLength(21)
    expect(paths.every(Boolean)).toBe(true)
    for (const path of paths) {
      expect(existsSync(join(root, "content/media", path!.slice(1)))).toBe(true)
    }
  })
})
