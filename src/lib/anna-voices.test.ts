import { expect, it } from "vitest"
import { annaChapters, annaParts } from "./anna-chapters"
import { filterClassicEducation } from "./classic-education"
import { annaEducation } from "./worlds/anna-education"

const at = (index: number) => filterClassicEducation(annaEducation, {
  kind: "chapter", index, label: annaChapters[index - 1]?.label ?? "Начало",
}, { lastChapterIndex: 239 })

it("opens the two readings of the ball at I.23 and links to the chapter, not just the volume", () => {
  const ball = at(23).study!.debates.find(item => item.id === "ball-glance")
  expect(at(22).study!.debates.some(item => item.id === "ball-glance")).toBe(false)
  expect(ball?.source.url).toBe("https://tolstoy.ru/online/90/18/#h000009002023")
  expect(ball?.positions).toHaveLength(2)
})

it("offers an activity and a sourced disagreement in each part, including the last", () => {
  const { activities, study } = at(239)
  expect(study!.debates.length).toBeGreaterThanOrEqual(10)
  for (const { start, end } of annaParts) {
    const inPart = (index: number) => index >= start && index <= end
    expect(activities.some(({ unlockedAt }) => unlockedAt?.kind === "chapter" && inPart(unlockedAt.index))).toBe(true)
    expect(study!.debates.some(({ unlockedAt }) => unlockedAt?.kind === "chapter" && inPart(unlockedAt.index))).toBe(true)
  }
  for (const activity of activities) {
    const gate = activity.unlockedAt
    if (gate?.kind !== "chapter") throw new Error(`Missing chapter: ${activity.id}`)
    expect(at(gate.index - 1).activities).not.toContainEqual(activity)
    expect(at(gate.index).activities).toContainEqual(activity)
  }
  for (const debate of study!.debates) {
    const index = debate.unlockedAt?.kind === "chapter" ? debate.unlockedAt.index : 239
    expect(debate.source.label).toContain(annaChapters[index - 1].label)
    expect(new Set(debate.positions.map(position => position.argument)).size).toBeGreaterThanOrEqual(2)
    expect(at(index - 1).study!.debates.some(item => item.id === debate.id)).toBe(false)
  }
})

it("sources both sides of each pair and keeps the second observation behind its chapter", () => {
  const pairs = at(239).study!.parallels
  expect(new Set(pairs.map(pair => pair.id)).size).toBeGreaterThanOrEqual(11)
  for (const pair of pairs) {
    const index = Math.max(pair.a.chapter, pair.b.chapter)
    const earlier = at(index - 1).study!.parallels.find(item => item.id === pair.id)
    if (earlier) expect(earlier.b).toEqual({ locked: true, chapter: index })
    expect(at(index).study!.parallels).toContainEqual(pair)
    for (const side of [pair.a, pair.b]) {
      if (side.locked) throw new Error(`Locked after the end: ${pair.id}`)
      expect(side.source.label).toContain(annaChapters[side.chapter - 1].label)
    }
  }
})

it("pairs Levin's and Anna's perspectives on the same visit in VII.11–12", () => {
  const visit = at(201).study!.parallels.find(pair => pair.id === "after-visit")
  expect(visit?.a).toMatchObject({ chapter: 200, label: expect.stringContaining("Левин") })
  expect(visit?.b).toMatchObject({
    chapter: 201, label: expect.stringContaining("Анна"),
    source: { url: "https://tolstoy.ru/online/90/19/#h000007003012" },
  })
})

it.each([
  ["stiva", 5], ["nikolai", 24], ["seryozha", 151], ["varenka", 162],
] as const)("opens the portrait of %s only at its supporting scene", (characterId, index) => {
  const portrait = (chapter: number) => at(chapter).psychPortraits.find(item => item.characterId === characterId)
  expect(portrait(index - 1)).toBeUndefined()
  expect(portrait(index)?.unlockedAt).toEqual({ kind: "chapter", ...annaChapters[index - 1] })
})
