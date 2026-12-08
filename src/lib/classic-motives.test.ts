import { expect, it } from "vitest"
import { filterClassicEducation } from "@/lib/classic-education"
import { eugeneOneginEducation } from "@/lib/worlds/eugene-onegin-education"

const ch = (index: number) =>
  ({ kind: "chapter" as const, index, label: `Глава ${index}` })

it("unlocks motive scenes by chapter without grading metadata", () => {
  const early = filterClassicEducation(eugeneOneginEducation, ch(4), {
    lastChapterIndex: 8,
  })
  expect(early.motiveScenes?.map((scene) => scene.id)).toEqual([
    "motive-letter",
    "motive-refusal",
  ])
  for (const scene of early.motiveScenes ?? []) {
    expect(scene.motives.length).toBeGreaterThanOrEqual(3)
    expect(scene).not.toHaveProperty("correctId")
  }
})
