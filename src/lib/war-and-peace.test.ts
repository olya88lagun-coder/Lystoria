import { expect, it } from "vitest"
import { existsSync } from "node:fs"
import { warChapters, warMark, chapterSource } from "./war-chapters"
import { buildWorldPayload } from "./world-payload"
import { warAndPeace } from "./worlds/war-and-peace"
import { guestFreeGrants } from "./guest-access"
import { catalogEntries, catalogReadinessLabel } from "./catalog"
import { filterCatalog } from "./catalog-search"
import { catalogScope } from "./catalog-story"
import { getWork } from "./works"

const id = "war-and-peace"
const open = (n: number) => buildWorldPayload(id, warMark(n), guestFreeGrants())

it("offers the complete illustrated edition in both filters", () => {
  for (const filters of [{ readyWorld: true }, { level: "world" as const }]) {
    const entries = filterCatalog(catalogEntries(), { ...filters, kind: "book", query: "Война и мир" })
    expect(entries.map(e => e.workId)).toEqual([id])
    expect(catalogReadinessLabel(entries[0])).toBe("Мир создан")
    expect(catalogScope(entries[0])).toBe("Четыре тома и эпилог · 361 глава")
  }
  expect(warChapters).toHaveLength(361)
  expect(warChapters[333].label).toBe("Эпилог · часть 1 · глава 1")
  expect(new Set(warChapters.map((_, i) => chapterSource(i + 1))).size).toBe(361)
  expect(warAndPeace.chapterGuides?.every(g => g.hint?.trim())).toBe(true)
  expect(warAndPeace.chapterGuides?.at(-1)?.hint).toContain("Коперник")
})

it("redacts the opening, forward jumps and a return from the epilogue for guests", () => {
  expect(open(0).unlocked.characters).toHaveLength(0)
  const full = open(361)
  expect(full.warCheck).toHaveLength(17)
  expect(full.warGlossary).toHaveLength(23)
  for (const question of full.warCheck!) {
    expect(question.options.filter(o => o.id === question.correctId)).toHaveLength(1)
    expect(question.options.every(o => o.feedback.trim())).toBe(true)
  }
  expect(full.unlocked.characters).toHaveLength(24)
  expect(full.world?.chapterIllustrations).toHaveLength(8)
  expect(full.world?.relations).toHaveLength(49)
  expect(JSON.stringify(open(337))).not.toContain("Пьер и Наташа женятся")
  expect(open(104).world?.chapterIllustrations).toHaveLength(3)
  const first = open(1)
  expect(first.unlocked.characters).toHaveLength(2)
  expect(first.warCheck).toHaveLength(1)
  expect(first.warGlossary?.map(g => g.term)).toEqual(["Фрейлина"])
  expect(first.world?.chapterIllustrations).toHaveLength(1)
  expect(first.chapterGuides[1].hint).toBe("")
  expect(JSON.stringify(first)).not.toMatch(/Безухов|Аустерлиц|Каратаев|p03\.webp|Коперник/)
  expect(open(0).warCheck).toEqual([])
  expect(JSON.stringify(open(2))).not.toContain("платье с плющом")
  expect(JSON.stringify(open(3))).toContain("платье с плющом")
})

it("keeps relationships reciprocal in the viewer, with both ends already introduced", () => {
  const people = new Map(warAndPeace.characters.map(c => [c.id,c.unlockedAt.kind === "chapter" ? c.unlockedAt.index : Infinity]))
  for (const r of warAndPeace.relations) {
    const n = r.unlockedAt.kind === "chapter" ? r.unlockedAt.index : 0
    for (const key of [r.from,r.to]) expect(people.get(key)).toBeLessThanOrEqual(n)
  }
  const paths = [getWork(id)?.coverSrc, "/places/war-and-peace/atlas.webp",
    ...warAndPeace.characters.map(c => c.portrait?.imageSrc),
    ...warAndPeace.chapterIllustrations!.map(a => a.src)]
  expect(new Set(paths).size).toBe(34)
  for (const path of paths) expect(existsSync("content/media" + path), path).toBe(true)
})
