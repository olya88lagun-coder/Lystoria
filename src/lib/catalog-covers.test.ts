import { existsSync, statSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"
import { works } from "./works"

it("ships a real cover for every catalog work", () => {
  for (const work of works) {
    expect(work.coverSrc, work.id).toBeTruthy()
    const path = join(process.cwd(), "content/media", work.coverSrc!)
    expect(existsSync(path), work.id).toBe(true)
    expect(statSync(path).size, work.id).toBeGreaterThan(1000)
  }
})
