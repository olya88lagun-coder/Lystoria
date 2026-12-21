import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"
import { buildWorldPayload } from "@/lib/world-payload"
import { StoreProvider } from "@/lib/store"
import { MasterReader } from "./master-reader"

vi.mock("@/lib/work-world-context", () => ({
  useWorkWorld: () => ({ ready: false, payload: null }),
}))

const id = "master-and-margarita"
function read(tool: string, index = 12, item?: string) {
  const bookmark = { kind: "chapter" as const, index, label: `Глава ${index}` }
  const data = buildWorldPayload(id, bookmark, { [id]: { access: "owned", source: "test" } })
  return renderToStaticMarkup(<StoreProvider>
    <MasterReader tool={tool} item={item} data={data} bookmark={bookmark} onDiscuss={() => {}} />
  </StoreProvider>)
}

it("leads with this chapter rather than a generic study toolbar", () => {
  for (const tool of ["scenes", "voices", "practice", "context", "confusion"]) {
    const html = read(tool)
    expect(html).toContain('data-leaf="12"')
    expect(html).toContain(tool === "voices" ? "woland-v2.jpg" : "variety-theatre.jpg")
    expect(html).not.toMatch(/на широком экране|school-study-tabs|Узлы путаницы/)
  }
  expect(read("confusion")).toContain("Что разоблачает сеанс в варьете?")
  expect(read("scenes")).toContain("Варьете")
  expect(read("scenes")).toContain("редакторскую поправку")
  expect(read("voices")).toContain("Воланд")
  expect(read("practice")).not.toContain("Викторина")
  expect(read("practice", 33)).toContain("Викторина")
})

it("opens a past leaf without changing progress; never follows a future id", () => {
  expect(read("scenes", 12, "2")).toContain('data-leaf="2"')
  expect(read("scenes", 11, "12")).toContain('data-leaf="11"')
  expect(read("scenes", 11, "12")).not.toContain("variety-theatre.jpg")
  expect(read("scenes", 33)).not.toMatch(/Глава 33/)
})

it("starts the atlas, cast and gallery with the chapter's art and accepts unlocked links only", () => {
  expect(read("cast")).toContain('aria-label="Герой: Воланд"')
  expect(read("atlas")).toContain('aria-label="Место: Варьете"')
  expect(read("cast", 12, "ivan")).toContain('aria-label="Герой: Иван Бездомный"')
  expect(read("cast", 12, "margarita")).not.toContain("Маргарита Николаевна")
  const gallery = read("gallery")
  expect(gallery).toContain("variety-theatre.jpg")
  expect(gallery).toContain("patriarch-ponds.jpg")
  expect(gallery).toContain("woland-v2.jpg")
  expect(gallery).not.toMatch(/flight-1930s|master-basement|epilogue.webp/)
})
