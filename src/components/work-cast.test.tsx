import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { existsSync } from "node:fs"
import { WorkCast } from "./work-cast"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"

const state = vi.hoisted(() => ({ payload: null as unknown }))
vi.mock("@/lib/work-world-context", () => ({
  useWorkWorld: () => ({ ready: true, error: null, payload: state.payload }),
}))
function render(index: number, id = "master-and-margarita", initialCharacterId?: string) {
  const bookmark = { kind: "chapter" as const, index, label: `Глава ${index}` }
  state.payload = buildWorldPayload(id, bookmark, { [id]: { access: "owned", source: "test" } })
  return renderToStaticMarkup(<WorkCast work={getWork(id)!} bookmark={bookmark} initialCharacterId={initialCharacterId} />)
}
it("shows the early gallery without future identities or duplicate detail panels", () => {
  const html = render(1)
  expect(html).toContain("cast-world-gallery")
  expect(html.match(/aria-label="Выбрать героя:/g)).toHaveLength(3)
  expect(html).toContain("berlioz-v2.jpg")
  expect(html).toContain("ivan-v2.jpg")
  expect(html).toContain("woland-v2.jpg")
  expect(html).not.toContain("azazello-v2.jpg")
  expect(html).not.toContain("margarita-v2.jpg")
  expect(html).not.toContain("Маргарита")
  expect(html).not.toContain("cast-character-panel")
  expect(html.match(/alt="Берлиоз"/g)).toHaveLength(1)
  expect(html).toContain('aria-controls="cast-detail-master-and-margarita"')
})
it("opens Margarita only at chapter nineteen with the revised portrait", () => {
  expect(render(18)).not.toContain("margarita-v2.jpg")
  expect(render(19)).toContain("margarita-v2.jpg")
  expect(render(19)).not.toContain("ведьминского")
  expect(render(18)).not.toContain("azazello-v2.jpg")
  expect(render(19)).toContain("azazello-v2.jpg")
  expect(render(3)).not.toContain("korovyev-v2.jpg")
  expect(render(4)).toContain("korovyev-v2.jpg")
  expect(render(12)).not.toContain("master-v2.jpg")
  expect(render(13)).toContain("master-v2.jpg")
  for (const id of ["berlioz", "ivan", "margarita", "woland", "azazello", "korovyev", "master"]) {
    expect(existsSync(`content/media/portraits/master-and-margarita/${id}-v2.jpg`)).toBe(true)
  }
})
it("shows Beartown characters in the shared book world gallery", () => {
  expect(render(1, "beartown")).not.toMatch(/maya\.jpg|peter\.jpg|Мая Андерсон|Петер Андерсон/)
  expect(render(2, "beartown")).toContain("maya.jpg")
  expect(render(3, "beartown")).not.toContain("peter.jpg")
  const html = render(4, "beartown")
  expect(html).toContain("cast-world-gallery")
  expect(html).toContain("Герои и связи")
  expect(html).toContain("maya.jpg")
  expect(html).toContain("peter.jpg")
  expect(html).toContain("Мая Андерсон")
  expect(html).toContain("Петер Андерсон")
})

it("shows Little Prince portraits as large contextual cards without future people", () => {
  const html = render(2, "little-prince", "pilot")
  expect(html).toContain("cast-world-gallery")
  expect(html).toContain('aria-label="Герой: Лётчик"')
  expect(html).toContain("pilot.jpg")
  expect(html).not.toMatch(/rose.jpg|fox.jpg|Б-612/)
  expect(html).toContain("Обсудить с лисом")
})
it("selects a known character from the atlas and falls back safely for a future one", () => {
  expect(render(1, "master-and-margarita", "berlioz")).toContain('aria-label="Герой: Берлиоз"')
  const early = render(1, "master-and-margarita", "margarita")
  expect(early).toContain('aria-label="Герой: Берлиоз"')
  expect(early).not.toContain("margarita-v2.jpg")
})
