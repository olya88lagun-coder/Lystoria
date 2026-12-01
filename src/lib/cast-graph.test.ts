import { describe, expect, it } from "vitest"
import {
  buildCastGraph,
  shortCharacterLabel,
  unlockedCharacters,
  unlockedRelations,
} from "@/lib/cast-graph"
import { chernobylWorld } from "@/lib/worlds/chernobyl"
import { masterAndMargaritaWorld } from "@/lib/worlds/master-and-margarita"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("cast graph unlock", () => {
  it("opens only pond cast by chapter 1 — no suite spoilers", () => {
    const chars = unlockedCharacters(masterAndMargaritaWorld.characters, ch(1))
    const ids = chars.map((c) => c.id)
    expect(ids).toEqual(expect.arrayContaining(["berlioz", "ivan", "woland"]))
    expect(ids).not.toContain("korovyev")
    expect(ids).not.toContain("behemoth")
    expect(ids).not.toContain("master")
    expect(ids).not.toContain("margarita")
  })

  it("hides relations until both ends and the edge unlock", () => {
    const early = unlockedRelations(
      masterAndMargaritaWorld.relations,
      masterAndMargaritaWorld.characters,
      ch(1)
    )
    expect(early.some((r) => r.from === "master" || r.to === "master")).toBe(
      false
    )

    const late = unlockedRelations(
      masterAndMargaritaWorld.relations,
      masterAndMargaritaWorld.characters,
      ch(22)
    )
    expect(
      late.some(
        (r) =>
          r.from === "woland" &&
          r.to === "margarita" &&
          r.relation === "приглашение на бал"
      )
    ).toBe(true)
  })

  it("keeps locked silhouettes on the graph without revealing names", () => {
    const graph = buildCastGraph(masterAndMargaritaWorld, ch(2), 400)
    expect(graph.nodes.length).toBe(masterAndMargaritaWorld.characters.length)
    expect(graph.unlockedCount).toBe(5)
    expect(graph.lockedCharacters).toBeGreaterThan(0)

    const locked = graph.nodes.filter((n) => !n.unlocked)
    expect(locked.length).toBe(graph.lockedCharacters)
    for (const node of locked) {
      expect(node.name).toBe("")
      expect(node.shortLabel).toBe("")
    }

    const woland = graph.nodes.find((n) => n.id === "woland")
    expect(woland?.unlocked).toBe(true)
    expect(woland?.portrait?.motif).toBe("cloak")
    expect(woland?.x).toBeGreaterThan(0)
  })

  it("shortens long names for graph labels", () => {
    expect(shortCharacterLabel("Маргарита Николаевна")).toBe("Маргарита")
  })
})

describe("curated portraits", () => {
  it("gives every Master and Margarita character a portrait brief and image", () => {
    for (const character of masterAndMargaritaWorld.characters) {
      expect(character.portrait?.description.length).toBeGreaterThan(12)
      expect(character.portrait?.accent).toBeTruthy()
      expect(character.portrait?.motif).toBeTruthy()
      expect(character.portrait?.imageSrc).toMatch(
        /^\/portraits\/master-and-margarita\/.+\.jpg$/
      )
    }
  })

  it("defines a closed-world atmosphere wash without requiring faces", () => {
    expect(masterAndMargaritaWorld.atmosphere?.imageSrc).toMatch(
      /^\/atmospheres\/.+\.jpg$/
    )
  })
})

describe("Chernobyl series exemplar visuals", () => {
  it("gives every Chernobyl character a portrait image", () => {
    for (const character of chernobylWorld.characters) {
      expect(character.portrait?.imageSrc).toMatch(
        /^\/portraits\/chernobyl\/.+\.jpg$/
      )
    }
    expect(chernobylWorld.atmosphere?.imageSrc).toMatch(/^\/atmospheres\/.+\.jpg$/)
    expect(chernobylWorld.places.every((p) => p.imageSrc)).toBe(true)
    expect(chernobylWorld.silhouetteSrc).toMatch(/chernobyl\/silhouette/)
    expect(chernobylWorld.placeFogSrc).toMatch(/places\/chernobyl\/fog/)
  })
})
