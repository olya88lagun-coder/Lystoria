import { describe, expect, it } from "vitest"
import { BRAND_MASCOT_SRC, BRAND_NAME } from "@/lib/brand"

describe("Listoria brand", () => {
  it("uses Listoria name and fox mascot path", () => {
    expect(BRAND_NAME).toBe("Листория")
    expect(BRAND_MASCOT_SRC).toMatch(/brand\/listoria-fox\.jpg$/)
  })
})
