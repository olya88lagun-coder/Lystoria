import { describe, expect, it } from "vitest"
import { compareBookmarks, formatBookmark, isUnlocked } from "@/lib/bookmark"
import type { Bookmark } from "@/lib/types"

const ch = (index: number, label = `Глава ${index}`): Bookmark => ({
  kind: "chapter",
  index,
  label,
})

it("orders chapter bookmarks by index", () => {
  expect(compareBookmarks(ch(2), ch(5))).toBeLessThan(0)
  expect(isUnlocked(ch(3), ch(5))).toBe(true)
  expect(isUnlocked(ch(6), ch(5))).toBe(false)
})

it("formats episode bookmarks", () => {
  expect(
    formatBookmark({ kind: "episode", season: 1, episode: 4, label: "S01E04" })
  ).toContain("S01E04")
})

it("treats moment unlocks as label equality only for unlock checks", () => {
  const moment = { kind: "moment" as const, label: "после варьете" }
  expect(isUnlocked(moment, moment)).toBe(true)
  expect(isUnlocked({ kind: "moment", label: "другое" }, moment)).toBe(false)
})