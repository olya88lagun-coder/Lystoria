import { existsSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

describe("media layout", () => {
  it("keeps curated artwork outside Next public/", () => {
    const root = process.cwd()
    expect(existsSync(join(root, "content/media/portraits"))).toBe(true)
    expect(existsSync(join(root, "content/media/places"))).toBe(true)
    expect(existsSync(join(root, "content/media/atmospheres"))).toBe(true)
    expect(existsSync(join(root, "content/media/covers"))).toBe(true)

    expect(existsSync(join(root, "public/portraits"))).toBe(false)
    expect(existsSync(join(root, "public/places"))).toBe(false)
    expect(existsSync(join(root, "public/atmospheres"))).toBe(false)
    expect(existsSync(join(root, "public/covers"))).toBe(false)
  })
})
