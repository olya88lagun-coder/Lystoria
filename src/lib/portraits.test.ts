import { describe, expect, it } from "vitest"
import {
  CHERNOBYL_PORTRAIT_STYLE,
  LOCKED_SILHOUETTE_PATH,
  MOTIF_PATHS,
  portraitColors,
  portraitStyleForWorld,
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

  it("gives Chernobyl its own cool ash portrait chrome", () => {
    expect(portraitStyleForWorld("chernobyl")).toEqual(CHERNOBYL_PORTRAIT_STYLE)
    expect(CHERNOBYL_PORTRAIT_STYLE.rim).toMatch(/rgba/)
  })
})
