import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { buildWorldPayload } from "./world-payload"
import { getClassicEducation } from "./worlds"
import { readingEdition, readingUnitLabel, readingUnitNumber } from "./reading-editions"
import { SchoolReadingPath } from "@/components/school-book-chrome"
import { SchoolAtlasMap } from "@/components/school-atlas-map"
import { SchoolParallels } from "@/components/school-parallels"
import { WorkActivitiesQuiz } from "@/components/work-activities-quiz"
import { SchoolSources } from "@/components/school-study"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: readingUnitLabel("crime-and-punishment", index) })
const crime = (index: number) => buildWorldPayload("crime-and-punishment", ch(index), { "crime-and-punishment": { access: "owned", source: "test" } })

describe("reusable reading edition", () => {
  it("preserves all 41 existing Crime bookmark indices with part-local display", () => {
    const groups = readingEdition("crime-and-punishment").groups
    expect(groups.map(group => [group.start, group.end])).toEqual([[1, 7], [8, 14], [15, 20], [21, 26], [27, 31], [32, 39], [40, 41]])
    expect(readingUnitLabel("crime-and-punishment", 33)).toBe("Часть VI · глава 2")
    expect(readingUnitNumber("crime-and-punishment", 33)).toBe(2)
    expect(readingUnitLabel("crime-and-punishment", 41)).toBe("Эпилог · глава 2")
    const html = renderToStaticMarkup(<SchoolReadingPath workId="crime-and-punishment" chapter={0} max={41} guides={[]} onChoose={() => {}} onExplore={() => {}} />)
    expect(html.match(/выбрать как прочитанную/g)).toHaveLength(41)
    expect(html).toContain("Часть VI · глава 2")
    expect(html).not.toContain("Соня")
  })
  it("does not serialize future excerpts, images or quiz at any boundary", () => {
    const raw = getClassicEducation("crime-and-punishment")!
    for (let index = 0; index <= 41; index++) {
      const open = crime(index).education!
      for (const scene of raw.study!.scenes) {
        if (scene.chapter > index) expect(open.study!.scenes.some(item => item.id === scene.id)).toBe(false)
        else if (scene.interpretationChapter > index) expect(open.study!.scenes.find(item => item.id === scene.id)?.interpretation).toBe("")
      }
      for (const parallel of open.study!.parallels) for (const side of [parallel.a, parallel.b]) {
        if (side.chapter > index) expect(Object.keys(side).sort()).toEqual(["chapter", "locked"])
      }
      if (index < 41) { expect(open.quiz).toBeNull(); expect(crime(index).world?.understandingCheck).toBeUndefined() }
    }
    expect(JSON.stringify(crime(1).education)).not.toMatch(/Лазарь|право имею|постепенного обновления|Часть V, глава IV/)
    expect(crime(40).education?.compositionStudio.prompts.map(item => item.id)).not.toContain("ending")
    expect(crime(41).world?.understandingCheck?.questions).toHaveLength(6)
    expect(crime(41).education?.quiz?.questions).toHaveLength(8)
  })
  it("keeps Moscow and Yershalaim off the Petersburg map", () => {
    const html = renderToStaticMarkup(<SchoolAtlasMap workId="crime-and-punishment" places={[]} labels={{}} onSelect={() => {}} />)
    expect(html).toContain("ПЕТЕРБУРГ")
    expect(html).not.toMatch(/МОСКВА|ЕРШАЛАИМ/)
  })
  it("labels an unopened parallel with its part and chapter, and supports real highlights", () => {
    const open = crime(1).education!
    const html = renderToStaticMarkup(<SchoolParallels workId="crime-and-punishment" parallels={open.study!.parallels} />)
    expect(html).toContain("Часть IV · глава 4")
    expect(html).not.toContain("после главы 24")
    for (const parallel of getClassicEducation("crime-and-punishment")!.study!.parallels) for (const side of [parallel.a, parallel.b]) {
      if (!side.locked && side.quote) expect(side.quote.text).toContain(side.quote.focus)
    }
  })
  it("keeps mixed understanding check and adds a finished fact quiz for practice parity", () => {
    const full = crime(41)
    expect(full.education?.quiz?.questions).toHaveLength(8)
    expect(full.world?.understandingCheck?.questions.filter(question => question.kind === "reflection")).toHaveLength(2)
    const withQuiz = renderToStaticMarkup(<WorkActivitiesQuiz education={full.education!} showQuiz />)
    expect(withQuiz).toContain("Задания к роману")
    expect(withQuiz).toContain("aria-label=\"Викторина\"")
    const activitiesOnly = renderToStaticMarkup(<WorkActivitiesQuiz education={full.education!} showQuiz={false} />)
    expect(activitiesOnly).toContain("Задания к роману")
    expect(activitiesOnly).not.toContain("aria-label=\"Викторина\"")
  })
  it("uses the right source for each edition", () => {
    const html = renderToStaticMarkup(<SchoolSources workId="crime-and-punishment" />)
    expect(html).toContain("ilibrary.ru/text/69/index.html")
    expect(html).not.toMatch(/Булгакова|Пушкина|m-bulgakov|rvb.ru/)
  })
  it("keeps the late Pharaoh metaphor out of the first seven chapters", () => {
    for (let index = 1; index < 8; index++) {
      const payload = buildWorldPayload("eugene-onegin", ch(index), { "eugene-onegin": { access: "owned", source: "test" } })
      expect(payload.education?.glossary.some(word => word.id === "pharaoh")).toBe(false)
    }
    expect(getClassicEducation("eugene-onegin")?.glossary.find(word => word.id === "theocrit")).toMatchObject({ term: "Феокрит", unlockedAt: { index: 1 } })
  })
})
