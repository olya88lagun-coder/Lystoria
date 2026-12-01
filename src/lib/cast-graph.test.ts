import { describe, expect, it } from "vitest"
import {
  buildCastGraph,
  shortCharacterLabel,
  unlockedCharacters,
  unlockedRelations,
} from "@/lib/cast-graph"
import { masterAndMargaritaWorld } from "@/lib/worlds/master-and-margarita"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

describe("cast graph unlock", () => {
  it("opens early Moscow cast by chapter 1", () => {
    const chars = unlockedCharacters(masterAndMargaritaWorld.characters, ch(1))
    const ids = chars.map((c) => c.id)
    expect(ids).toEqual(
      expect.arrayContaining(["berlioz", "ivan", "woland", "korovyev", "behemoth"])
    )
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
      ch(19)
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

  it("builds a stable circular layout for unlocked nodes", () => {
    const graph = buildCastGraph(masterAndMargaritaWorld, ch(2), 400)
    expect(graph.nodes.length).toBeGreaterThanOrEqual(7)
    expect(graph.edges.length).toBeGreaterThan(0)
    expect(graph.lockedCharacters).toBeGreaterThan(0)
    const woland = graph.nodes.find((n) => n.id === "woland")
    expect(woland?.x).toBeGreaterThan(0)
    expect(woland?.y).toBeGreaterThan(0)
  })

  it("shortens long names for graph labels", () => {
    expect(shortCharacterLabel("Маргарита Николаевна")).toBe("Маргарита")
  })
})
