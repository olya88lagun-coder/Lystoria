import { describe, expect, it } from "vitest"
import { ritualForToday, unlockedMotifs } from "@/lib/rituals"

describe("rituals", () => {
  it("hides motifs until bookmark unlocks them", () => {
    const none = unlockedMotifs({
      "master-and-margarita": {
        kind: "chapter",
        index: 0,
        label: "Начало",
      },
    })
    expect(none).toHaveLength(0)

    const open = unlockedMotifs({
      "master-and-margarita": {
        kind: "chapter",
        index: 2,
        label: "Глава 2",
      },
    })
    expect(open.some((m) => m.word === "Совесть")).toBe(true)
    expect(open.some((m) => m.id === "mim-variety")).toBe(false)
  })

  it("picks a stable motif for a given day", () => {
    const bookmarks = {
      chernobyl: {
        kind: "episode" as const,
        season: 1,
        episode: 2,
        label: "S01E02",
      },
    }
    const a = ritualForToday(bookmarks, new Date("2026-12-01T12:00:00Z"))
    const b = ritualForToday(bookmarks, new Date("2026-12-01T23:00:00Z"))
    expect(a?.motif.id).toBe(b?.motif.id)
    expect(a?.work.id).toBe("chernobyl")
  })

  it("unlocks a Chernobyl motif for every episode beat", () => {
    const open = unlockedMotifs({
      chernobyl: {
        kind: "episode",
        season: 1,
        episode: 5,
        label: "S01E05",
      },
    })
    expect(open.map((m) => m.word).sort()).toEqual(
      ["Графит", "Доза", "Зарево", "Земля", "Правда"].sort()
    )
  })
})
