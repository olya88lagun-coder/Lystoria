import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { buildWorldPayload } from "./world-payload"
import { getClassicEducation, getWorld } from "./worlds"
import { filterClassicEducation } from "./classic-education"
import { SchoolReadingPath } from "@/components/school-book-chrome"
import { normalizeBookmarkForWork } from "./progress-server"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: index === 33 ? "Эпилог" : `Глава ${index}` })
function payload(id: string, index: number) { return buildWorldPayload(id, ch(index), { [id]: { access: "owned", source: "test" } }) }

describe("school literature boundaries", () => {
  it("keeps private literary datasets off locked-world responses", () => {
    // Use the full locked-world builder contract, independent of seeded guest access.
    const locked = buildWorldPayload("nineteen-eighty-four", ch(25), {})
    expect(locked.depth).toBe(false)
    expect(locked.education).toBeNull()
  })
  it("delivers the novel's epilogue as a separate reading unit", () => {
    expect(getWorld("master-and-margarita")?.chapterGuides?.at(-1)).toMatchObject({ index: 33, label: "Эпилог" })
    expect(normalizeBookmarkForWork("master-and-margarita", ch(33))).toMatchObject({ index: 33, label: "Эпилог" })
    expect(normalizeBookmarkForWork("master-and-margarita", ch(34))).toBeNull()
    expect(payload("master-and-margarita", 32).education?.quiz).toBeNull()
    expect(payload("master-and-margarita", 33).education?.quiz?.questions).toHaveLength(8)
  })
  it("keeps the epilogue's content out of chapter 32", () => {
    const early = payload("master-and-margarita", 32)
    expect(early.education?.study?.scenes.map(s => s.id)).not.toContain("epilogue")
    expect(early.education?.compositionStudio.prompts.map(s => s.id)).not.toContain("ending")
    expect(early.chapterGuides.find(g => g.index === 33)?.hint).toBe("")
  })
  it("does not leak a future interpretation in a currently open scene", () => {
    const scene = payload("eugene-onegin", 5).education?.study?.scenes.find(s => s.id === "dream")
    expect(scene).toBeTruthy()
    expect(scene?.interpretation).toBe("")
    expect(payload("eugene-onegin", 6).education?.study?.scenes.find(s => s.id === "dream")?.interpretation).toMatch(/дуэль/)
  })
  it("seals each future side even if its outer gate is accidentally early", () => {
    const raw = getClassicEducation("eugene-onegin")!
    const altered = { ...raw, study: { ...raw.study!, parallels: raw.study!.parallels.map(item => ({ ...item, unlockedAt: ch(1) })) } }
    const result = filterClassicEducation(altered, ch(3)).study!.parallels
    expect(result.length).toBeGreaterThan(0)
    expect(result.every(item => item.b.locked)).toBe(true)
    expect(JSON.stringify(result)).not.toMatch(/И предаюсь моей судьбе|Онегин пишет Татьяне/)
  })
  it("removes late scenes, questions and positions after moving backwards", () => {
    for (const id of ["eugene-onegin", "master-and-margarita"]) {
      const early = payload(id, 1).education!
      expect(early.study?.scenes.every(s => s.chapter <= 1)).toBe(true)
      expect(early.study?.parallels.every(item => item.b.locked)).toBe(true)
      expect(early.quiz).toBeNull()
      expect(JSON.stringify(early)).not.toMatch(/winter-clearing|final-answer|Память после объяснений|Фриду|Цена роли хозяйки/)
    }
  })
  it("has complete references and valid scene/interpretation ordering", () => {
    for (const id of ["eugene-onegin", "master-and-margarita"]) {
      const raw = getClassicEducation(id)!
      expect(raw.study?.scenes.length).toBeGreaterThanOrEqual(4)
      for (const scene of raw.study!.scenes) {
        expect(scene.interpretationChapter).toBeGreaterThanOrEqual(scene.chapter)
        expect(scene.source.url).toMatch(/^https:\/\//)
      }
      expect(raw.study!.debates.every(d => d.positions.length >= 2 && d.source.url.startsWith("https://"))).toBe(true)
    }
  })
  it("shows only structural chapter numbers before reading, including the epilogue", () => {
    const html = renderToStaticMarkup(<SchoolReadingPath workId="master-and-margarita" chapter={0} max={33} guides={[]} onChoose={() => {}} onExplore={() => {}} />)
    expect(html.match(/выбрать как прочитанную/g)).toHaveLength(33)
    expect(html).toContain("Эпилог")
    expect(html).not.toMatch(/Извлечение|Фрида|вечный приют|рукописи/)
  })
})
