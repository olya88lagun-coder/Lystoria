import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { existsSync } from "node:fs"
import { WorkAtlas } from "./work-atlas"
import { buildWorldPayload } from "@/lib/world-payload"
import { getWork } from "@/lib/works"
import { getWorld } from "@/lib/worlds"

const state = vi.hoisted(() => ({ payload: null as unknown }))
vi.mock("@/lib/work-world-context", () => ({
  useWorkWorld: () => ({ ready: true, payload: state.payload }),
}))
const id = "harry-potter-book"
function render(index: number) {
  const bookmark = { kind: "chapter" as const, index, label: `Глава ${index}` }
  state.payload = buildWorldPayload(id, bookmark, { [id]: { access: "owned", source: "test" } })
  return renderToStaticMarkup(<WorkAtlas work={getWork(id)!} bookmark={bookmark} onCharacter={() => {}} onDiscuss={() => {}} />)
}

it("uses SchoolAtlasMap pins on the journey map art", () => {
  const early = render(1)
  expect(early).toContain("master-atlas")
  expect(early).toContain("school-atlas-map")
  expect(early).toContain("/places/harry-potter-book/map.webp")
  expect(early).toContain("От Тисовой улицы к Хогвартсу")
  expect(early).not.toMatch(/diagon-alley\.webp|forest\.webp/)
  expect(render(5)).toContain("diagon-alley.webp")
  expect(render(14)).not.toContain("forest.webp")
  expect(render(15)).toContain("forest.webp")
})

it("keeps every existing character and place image available on disk", () => {
  const world = getWorld(id)!
  for (const item of [...world.characters.map(c => c.portrait?.imageSrc), ...world.places.map(p => p.imageSrc)]) {
    if (!item) continue
    expect(existsSync(`content/media${item}`)).toBe(true)
  }
  expect(existsSync("content/media/places/harry-potter-book/map.webp")).toBe(true)
})
