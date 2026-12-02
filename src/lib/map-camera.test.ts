import { describe, expect, it } from "vitest"
import { clampCamera, mapFrame, zoomCamera, panCamera } from "./map-camera"
describe("map camera", () => {
  it("keeps the world proportional in portrait and ultrawide viewports", () => {
    for (const [width, height] of [
      [390, 844],
      [1904, 510],
    ]) {
      const frame = mapFrame(width, height)
      expect(frame.width / frame.height).toBeCloseTo(width / height)
      const camera = zoomCamera({ x: 400, y: 100, zoom: 2 }, 3, 0.4, 0.5, frame)
      expect(camera.x + (0.4 * frame.width) / 3).toBeCloseTo(
        400 + (0.4 * frame.width) / 2
      )
    }
    const frame = mapFrame(390, 844)
    expect(clampCamera({ x: 900, y: 0, zoom: 1 }, frame).x).toBeCloseTo(
      1000 - frame.width
    )
  })
  it("keeps the point under the cursor stationary while zooming", () => {
    const camera = zoomCamera({ x: 0, y: 0, zoom: 1 }, 2, 0.8, 0.3)
    expect(camera.x + (0.8 * 1000) / camera.zoom).toBeCloseTo(800)
    expect(camera.y + (0.3 * 500) / camera.zoom).toBeCloseTo(150)
  })
  it("pans at the visible scale and stops at the world boundary", () => {
    expect(panCamera({ x: 200, y: 100, zoom: 2 }, 100, 50, 1000, 500)).toEqual({
      x: 150,
      y: 75,
      zoom: 2,
    })
    expect(clampCamera({ x: 999, y: -200, zoom: 2 })).toEqual({
      x: 500,
      y: 0,
      zoom: 2,
    })
  })
})
