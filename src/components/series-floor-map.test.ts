import { describe, expect, it } from "vitest"
import { getSeriesShell } from "@/lib/series-shell"
import { getWorld } from "@/lib/worlds"
import { redactWorldForBookmark } from "@/lib/world-redact"
import { existsSync } from "node:fs"
import path from "node:path"

describe("SeriesFloorMap data", () => {
  it("ships a floor-plan board for Severance and pins only named unlocked places", () => {
    const shell = getSeriesShell("severance")!
    expect(shell.floorPlanSrc).toBe("/places/severance/floor-plan.jpg")
    expect(
      existsSync(path.join(process.cwd(), "content/media/places/severance/floor-plan.jpg"))
    ).toBe(true)

    const early = redactWorldForBookmark(getWorld("severance")!, {
      kind: "episode",
      season: 1,
      episode: 1,
      label: "S01E01",
    })
    const openPins = early.places.filter((place) => place.name && place.map)
    expect(openPins.length).toBeGreaterThanOrEqual(3)
    expect(openPins.every((place) => place.map && place.map.x >= 0 && place.map.y <= 100)).toBe(
      true
    )
    expect(early.places.some((place) => !place.name && place.map)).toBe(true)
  })

  it("ships a floor-plan board for Chernobyl with plant / pripyat / power pins", () => {
    const shell = getSeriesShell("chernobyl")!
    expect(shell.floorPlanSrc).toBe("/places/chernobyl/floor-plan.jpg")
    expect(
      existsSync(path.join(process.cwd(), "content/media/places/chernobyl/floor-plan.jpg"))
    ).toBe(true)

    const places = getWorld("chernobyl")!.places.filter((place) => place.map)
    expect(places.map((place) => place.id).sort()).toEqual([
      "control-room",
      "hospital",
      "mine-tunnel",
      "moscow-office",
      "pripyat-bridge",
      "pripyat-yard",
      "reactor-roof",
      "trial-hall",
    ])
    expect(places.every((place) => place.map!.x > 5 && place.map!.x < 95)).toBe(true)
  })
})
