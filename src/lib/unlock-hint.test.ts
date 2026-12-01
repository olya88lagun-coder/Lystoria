import { describe, expect, it } from "vitest"
import { chapterFromBookmark, unlockHint } from "@/lib/unlock-hint"

describe("unlockHint", () => {
  it("names the chapter for book unlocks", () => {
    expect(
      unlockHint({ kind: "chapter", index: 19, label: "Глава 19" })
    ).toBe("откроется с главы 19")
  })

  it("extracts chapter numbers for atlas rails", () => {
    expect(
      chapterFromBookmark({ kind: "chapter", index: 8, label: "Глава 8" })
    ).toBe(8)
  })
})
