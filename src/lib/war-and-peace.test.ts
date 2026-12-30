import { expect, it } from "vitest"
import { belongsTo, parseReadingNote, readingNote } from "./war-journal"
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
  expect(full.warCheck).toHaveLength(40)
  expect(full.warGlossary).toHaveLength(40)
  expect(full.warThemes).toHaveLength(14)
  expect(full.warHistory?.dates).toHaveLength(17)
  expect(full.warHistory?.threads).toHaveLength(3)
  expect(new Set(full.warCheck?.map(q => q.id)).size).toBe(40)
  for (const question of full.warCheck!) {
    expect(question.options.filter(o => o.id === question.correctId)).toHaveLength(1)
    expect(question.options.every(o => o.feedback.trim())).toBe(true)
  }
  expect(full.unlocked.characters).toHaveLength(24)
  expect(full.world?.chapterIllustrations).toHaveLength(44)
  expect(full.world?.relations).toHaveLength(67)
  expect(JSON.stringify(open(337))).not.toContain("Пьер и Наташа женятся")
  expect(open(104).world?.chapterIllustrations).toHaveLength(17)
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
  expect(new Set(paths).size).toBe(70)
  for (const path of paths) expect(existsSync("content/media" + path), path).toBe(true)
})

it("opens exactly the current reading and only earlier comparisons across all 361 chapters", () => {
  expect(open(0).warReading).toBeUndefined()
  expect(buildWorldPayload("anna-karenina", warMark(1), guestFreeGrants()).warReading).toBeUndefined()
  const lines = new Set<string>()
  const questions = new Set<string>()
  const observations = new Set<string>()
  const commentaries = new Set<string>()
  const extras = new Set<string>()
  const readings = new Map<number, { detail: string; question: string }>()
  const perspectives = new Set<string>()
  const artQuestions = new Set<string>()
  let previousPicture: string | undefined
  let previous: string | undefined
  for (let index = 1; index <= warChapters.length; index++) {
    const data = open(index)
    const step = data.warReading!
    expect(step?.chapter).toBe(index)
    expect(step.line.trim().length).toBeGreaterThan(10)
    lines.add(step.line)
    expect(new Set(step.views).size).toBe(2)
    expect(step.views.every(view => view.length > 3)).toBe(true)
    if (step.second) {
      const other = step.second
      expect(other.person).not.toBe(step.person)
      expect(data.unlocked.characters.find(c => c.id === other.person)?.portrait?.imageSrc).toBeTruthy()
      expect(other.question).not.toBe(step.question)
      expect(other.question).toMatch(/\?$/)
      expect(other.commentary.trim().length).toBeGreaterThan(90)
      expect(new Set(other.views).size).toBe(2)
      expect(other.line).not.toBe(step.line)
      extras.add(other.line)
    }
    if (step.perspectives) {
      expect(new Set(step.perspectives.map(v => v.name)).size).toBe(2)
      for (const view of step.perspectives) {
        if (view.character) expect(data.unlocked.characters.some(person => person.id === view.character)).toBe(true)
        expect(view.prompt.length).toBeGreaterThan(45)
        perspectives.add(view.prompt)
      }
    }
    expect(data.warWitnesses).toHaveLength(index)
    expect(data.warHistory?.dates.every(d => d.n <= index)).toBe(true)
    expect(data.warHistory?.threads.every(t => data.unlocked.characters.some(c => c.id === t.person) &&
      t.chapters.every(n => n <= index && data.unlocked.chapterGuides[n-1].hint))).toBe(true)
    expect(data.warThemes?.every(t => t.n <= index && t.passages.every(n => n <= t.n))).toBe(true)
    expect(data.warCheck?.every(q => Number(q.topicId) <= index)).toBe(true)
    expect(data.warGlossary?.every(g => g.index <= index)).toBe(true)
    expect(data.warWitnesses?.at(-1)).toBe(step.person ?? null)
    expect(step.detail.trim().length).toBeGreaterThan(20)
    expect(step.question.trim()).toMatch(/\?$/)
    expect(data.companionPrompts[0]).toBe(step.question)
    expect(data.unlocked.chapterGuides.at(-1)?.hint).not.toBe(step.question)
    if (step.person) {
      const person = data.unlocked.characters.find(p => p.id === step.person)
      expect(person?.portrait?.imageSrc, "Глава " + index).toBeTruthy()
      expect(step.person).not.toBe(previous)
    }
    const drawing = data.world?.chapterIllustrations?.find(a => a.index === step.illustration)
    if (step.illustration) expect(drawing?.index).toBeLessThanOrEqual(index)
    if (drawing && drawing.index < index) {
      expect(step.artQuestion).toMatch(/\?$/)
      artQuestions.add(step.artQuestion!)
    } else expect(step.artQuestion).toBeUndefined()
    const frame = drawing?.src ?? data.unlocked.characters.find(c => c.id === step.person)?.portrait?.imageSrc
    expect(frame, "Иллюстрация к главе " + index).toBeTruthy()
    expect(frame).not.toBe(previousPicture)
    previousPicture = frame
    previous = step.person
    if (step.recall) {
      const { chapter, ...earlier } = step.recall
      expect(chapter).toBeLessThan(index)
      expect(earlier).toEqual(readings.get(chapter))
    }
    readings.set(index, { detail: step.detail, question: step.question })
    questions.add(step.question)
    observations.add(step.detail)
    expect(step.commentary.trim().length).toBeGreaterThan(80)
    expect(step.commentary).not.toBe(step.detail)
    commentaries.add(step.commentary)
  }
  expect(perspectives.size).toBe(48)
  expect(artQuestions.size).toBe(55)
  expect(lines.size).toBe(361)
  expect(questions.size).toBe(361)
  expect(observations.size).toBe(361)
  expect(commentaries.size).toBe(361)
  expect(extras.size).toBe(24)
  expect(new Set([...lines, ...extras]).size).toBe(385)
  expect(JSON.stringify(open(265))).not.toContain(open(266).warReading!.second!.commentary)
  expect(open(8).warReading?.second?.person).toBe("p12")
  expect(JSON.stringify(open(8))).not.toContain("решения сына стать военным")
  expect(JSON.stringify(open(9))).toContain("решения сына стать военным")
  expect(open(147).warReading?.person).toBe("p09")
  expect(open(266).warReading?.commentary).toContain("с письмом матери")
  expect(open(53).warReading?.recall?.chapter).toBe(44)
  expect(open(211).warReading?.recall?.chapter).toBe(93)
  const end = open(361).warReading!
  expect(end.question).toContain("решению")
  expect(JSON.stringify(open(360))).not.toContain(end.question)
  expect(JSON.stringify(open(360))).not.toContain(end.line)
  const first = open(1)
  expect(first.warReading?.recall).toBeUndefined()
  expect(open(229).warReading?.perspectives?.map(v => v.name)).toEqual(["Малаша","Кутузов"])
  expect(JSON.stringify(open(228))).not.toContain(open(229).warReading!.perspectives![1].prompt)
  expect(JSON.stringify(first)).not.toContain(open(2).warReading!.question)
  expect(JSON.stringify(first)).not.toContain(end.detail)
  expect(JSON.stringify(first)).not.toContain(end.commentary)
  expect(JSON.stringify(open(360))).not.toContain(end.commentary)
  expect(JSON.stringify(first)).not.toContain(end.views[0])
})

it("keeps legacy answers and only groups a named perspective with its actual reader-selected hero", () => {
  const question = "Чем удивил князь?"
  const answer = "Он улыбнулся.\n\nСразу."
  expect(parseReadingNote(question + "\n\n" + answer)).toMatchObject({question,answer})
  const voice = "Андрей Болконский · На обратном пути"
  const entry = parseReadingNote(readingNote(question,answer,voice))
  expect(entry).toEqual({ question, answer, voice })
  expect(belongsTo("Андрей Болконский",voice)).toBe(true)
  expect(belongsTo("Пьер Безухов",voice)).toBe(false)
  const scene = readingNote(question,answer,undefined,"Князь Василий Курагин")
  expect(parseReadingNote(scene)).toEqual({question, answer, subject:"Князь Василий Курагин"})
  expect(parseReadingNote("Сочинение · Откуда этот взгляд?\n\nТезис")).toBeUndefined()
})

it("distinguishes the army crossing the Niemen from the lancers in the Viliya", () => {
  const data = open(165)
  const river = data.world?.chapterIllustrations?.find(item => item.index === 165)
  expect(river?.description).toContain("Вилии")
  expect(data.warReading?.detail).toMatch(/Немане.*мостам.*Вилии/)
  const question = data.warCheck?.find(item => item.topicId === "165")
  expect(question?.title).toContain("Вилию")
  expect(question?.options.find(option => option.id !== question.correctId)?.feedback).toContain("брод")
  expect(JSON.stringify(open(164))).not.toContain("Вилии")
  expect(JSON.stringify(open(14).warCheck)).not.toContain("браке Веры")
})
