import { describe, expect, it } from "vitest"
import { mediaUrl } from "@/lib/media-url"

describe("mediaUrl", () => {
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
