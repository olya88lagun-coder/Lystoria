import { describe, expect, it } from "vitest"
import { readingEdition } from "@/lib/reading-editions"
import { buildWorldPayload } from "@/lib/world-payload"
import { getUnlockedWorld, getWorld } from "@/lib/worlds"
import { flowersForAlgernonChapterLabel } from "@/lib/flowers-for-algernon-chapters"

const id = "flowers-for-algernon"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: flowersForAlgernonChapterLabel(index) })
const read = (index: number) => buildWorldPayload(id, ch(index), { [id]: { access: "owned", source: "test" } })

describe("Algernon report boundaries", () => {
  it("keeps scenes and portraits with the right reports", () => {
    const world = getWorld(id)!
    expect(world.characters).toHaveLength(15)
    expect(world.characters.every(c => c.portrait?.imageSrc?.endsWith(".webp"))).toBe(true)
    expect(new Set(world.chapterGuides?.map(g => g.hint)).size).toBe(17)
    expect(readingEdition(id).chapterCovers?.map(c => c.index)).toEqual([1, 4, 8, 15, 17])
    for (const [key, n] of [["algernon", 4], ["fanny", 8], ["fay", 14], ["matt", 14], ["rose", 16], ["norma", 16]] as const) {
      const visible = (at: number) => getUnlockedWorld(id, ch(at)).characters.some(c => c.id === "c-" + key)
      expect(visible(n - 1)).toBe(false)
      expect(visible(n)).toBe(true)
    }
  })

  it("links only available people and places in each report", () => {
    for (let n = 1; n <= 17; n++) {
      const current = getUnlockedWorld(id, ch(n))
      expect(current.timeline).toHaveLength(n)
      for (const event of current.timeline) {
        for (const key of event.characterIds ?? []) expect(current.characters.some(c => c.id === key)).toBe(true)
        for (const key of event.placeIds ?? []) expect(current.places.some(p => p.id === key)).toBe(true)
      }
    }
  })

  it("opens both quizzes only on the last report, including on a return to 16", () => {
    expect(read(17).education?.quiz?.questions).toHaveLength(8)
    expect(read(17).world?.understandingCheck?.questions).toHaveLength(6)
    expect(read(16).world?.understandingCheck).toBeUndefined()
    expect(read(16).education?.quiz).toBeNull()
  })
})
