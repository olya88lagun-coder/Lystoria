import { describe, expect, it } from "vitest"
import { mediaUrl } from "@/lib/media-url"

describe("mediaUrl", () => {
  it("refreshes the six replaced portraits without invalidating other media", () => {
    for (const id of ["pulcheria", "katerina", "lizaveta", "lebezyatnikov", "nikolai", "svidrigailov"]) {
      const path = `portraits/crime-and-punishment/${id}.webp`
      const url = `/api/media/${path}?v=195`
      expect(mediaUrl(path)).toBe(url)
      expect(mediaUrl("/" + path)).toBe(url)
      expect(mediaUrl(url)).toBe(url)
    }
    const unchanged = "/portraits/crime-and-punishment/sonya.webp"
    expect(mediaUrl(unchanged)).toBe("/api/media" + unchanged)
  })

  it("refreshes replaced Onegin art and keeps the unchanged plates cached", () => {
    for (const path of ["/portraits/eugene-onegin/lenskii.webp", "/places/eugene-onegin/scenes/viii-answer.webp"]) {
      expect(mediaUrl(path)).toBe(`/api/media${path}?v=onegin-2`)
    }
    const path = "/places/eugene-onegin/scenes/i-road.webp"
    expect(mediaUrl(path)).toBe(`/api/media${path}`)
  })

  it("prefixes public paths with /api/media", () => {
    expect(mediaUrl("/portraits/beartown/ana.jpg")).toBe(
      "/api/media/portraits/beartown/ana.jpg"
    )
  })

  it("leaves absolute and data urls alone", () => {
    expect(mediaUrl("https://cdn.example/a.jpg")).toBe("https://cdn.example/a.jpg")
    expect(mediaUrl("data:image/png;base64,xx")).toBe("data:image/png;base64,xx")
  })
})

it("refreshes Jane Eyre portraits independently of the cover and scenes", () => {
  expect(mediaUrl("/portraits/nineteen-eighty-four/winston.webp")).toBe("/api/media/portraits/nineteen-eighty-four/winston.webp?v=orwell-2")
  expect(mediaUrl("/portraits/harry-potter-book/petunia.webp")).toBe("/api/media/portraits/harry-potter-book/petunia.webp?v=potter-book-2")
  expect(mediaUrl("/portraits/harry-potter-book/harry.webp")).toBe("/api/media/portraits/harry-potter-book/harry.webp")
  expect(mediaUrl("/portraits/jane-eyre/jane.webp")).toBe("/api/media/portraits/jane-eyre/jane.webp?v=jane-2")
  expect(mediaUrl("/places/jane-eyre/header.webp")).toBe("/api/media/places/jane-eyre/header.webp")
})
