import { describe, expect, it } from "vitest"
import { progressHintForState } from "@/lib/master-progress-copy"

describe("progressHintForState", () => {
  it("hides hint when a chapter is already set", () => {
    expect(
      progressHintForState({ chapter: 8, storeReady: true, unit: "chapter" })
    ).toBeNull()
  })

  it("shows hint when unread", () => {
    expect(
      progressHintForState({ chapter: 0, storeReady: true, unit: "chapter" })
    ).toMatch(/Укажите последнюю полностью прочитанную главу/)
  })

  it("returns null while store is loading", () => {
    expect(
      progressHintForState({ chapter: 0, storeReady: false, unit: "chapter" })
    ).toBeNull()
  })
})
