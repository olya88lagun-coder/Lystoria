import { describe, expect, it } from "vitest"
import {
  LOCKED_SILHOUETTE_PATH,
  MOTIF_PATHS,
  portraitColors,
} from "@/lib/portraits"

describe("portrait style kit", () => {
  it("maps accents to fills", () => {
    expect(portraitColors({ description: "x", accent: "ochre", motif: "cloak" }).fill).toMatch(
      /^#/
    )
    expect(portraitColors(undefined).fill).toMatch(/^#/)
  })

  it("keeps a shared locked silhouette and motif paths", () => {
    expect(LOCKED_SILHOUETTE_PATH.length).toBeGreaterThan(20)
    expect(Object.keys(MOTIF_PATHS)).toEqual(
      expect.arrayContaining(["cloak", "cat", "quill", "spectacles"])
    )
  })
})
