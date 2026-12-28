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
const id = "beartown"
function render(index: number) {
  const bookmark = { kind: "chapter" as const, index, label: `Глава ${index}` }
  state.payload = buildWorldPayload(id, bookmark, { [id]: { access: "owned", source: "test" } })
  return renderToStaticMarkup(<WorkAtlas work={getWork(id)!} bookmark={bookmark} onCharacter={() => {}} onDiscuss={() => {}} />)
}

it("uses SchoolAtlasMap pins on the town map art", () => {
  const early = render(2)
  expect(early).toContain("master-atlas")
  expect(early).toContain("school-atlas-map")
  expect(early).toContain("/places/beartown/town-map.png")
  expect(early).toContain("От катка до лесной дороги")
  expect(early).not.toMatch(/bear-bar\.jpg|forest-road\.jpg/)
  expect(render(13)).not.toContain("bear-bar.jpg")
  expect(render(14)).toContain("bear-bar.jpg")
  expect(render(21)).not.toContain("forest-road.jpg")
  expect(render(22)).toContain("forest-road.jpg")
})

it("keeps every existing character and place image available on disk", () => {
  const world = getWorld(id)!
  for (const item of [...world.characters.map(c => c.portrait?.imageSrc), ...world.places.map(p => p.imageSrc)]) {
    if (!item) continue
    expect(existsSync(`content/media${item}`) || existsSync(`public${item}`)).toBe(true)
  }
  expect(existsSync("content/media/places/beartown/town-map.png") || existsSync("public/places/beartown/town-map.png")).toBe(true)
})
