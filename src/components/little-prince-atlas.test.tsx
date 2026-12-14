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
const id = "little-prince"
function render(index: number) {
  const bookmark = { kind: "chapter" as const, index, label: `Глава ${index}` }
  state.payload = buildWorldPayload(id, bookmark, { [id]: { access: "owned", source: "test" } })
  return renderToStaticMarkup(<WorkAtlas work={getWork(id)!} bookmark={bookmark} onCharacter={() => {}} onDiscuss={() => {}} />)
}

it("reuses the illustrated book atlas with contextual people and no future pictures", () => {
  expect(render(0)).toContain("История ещё впереди")
  const early = render(2)
  expect(early).toContain("master-atlas")
  expect(early).toContain("school-atlas-map")
  expect(early).toContain("/places/little-prince/map.png")
  expect(early).toContain("От Б-612 к колодцу")
  expect(early).toContain("Обсудить это место с лисом")
  expect(early).toContain("Открыть героя: Лётчик")
  expect(early).not.toMatch(/b612.jpg|rose-garden.jpg|well.jpg|wheat-field.jpg/)
  expect(render(9)).toContain("b612.jpg")
  expect(render(20)).not.toContain("wheat-field.jpg")
  expect(render(21)).toContain("wheat-field.jpg")
  expect(render(23)).not.toContain("well.jpg")
  expect(render(24)).toContain("well.jpg")
  expect(render(2)).not.toMatch(/b612.jpg|rose-garden.jpg|well.jpg|wheat-field.jpg/)
})

it("keeps every existing character and place image available on disk", () => {
  const world = getWorld(id)!
  for (const item of [...world.characters.map(c => c.portrait?.imageSrc), ...world.places.map(p => p.imageSrc)]) {
    expect(item).toBeTruthy()
    expect(existsSync(`content/media${item}`), item).toBe(true)
  }
  const chapters = world.timeline.map(e => e.unlockedAt.kind === "chapter" ? e.unlockedAt.index : 0)
  expect(chapters).toEqual(Array.from({ length: 27 }, (_, index) => index + 1))
})

it("shows the first chapter memory even before the first illustrated place opens", () => {
  const html = render(1)
  expect(html).toContain("Рисунок удава и непонимание взрослых")
  expect(html).toContain("Первые места ещё впереди")
  expect(html).not.toContain("Отметьте первую прочитанную главу")
  expect(html).not.toContain("desert.jpg")
})
