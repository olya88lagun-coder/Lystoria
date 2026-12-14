import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { MasterAtlas } from "./master-atlas"
import { buildWorldPayload } from "@/lib/world-payload"
const id = "master-and-margarita"
function render(index: number, workId = id) {
  const bookmark = { kind: "chapter" as const, index, label: `Глава ${index}` }
  const world = buildWorldPayload(workId, bookmark, { [workId]: { access: "owned", source: "test" } }).world!
  return renderToStaticMarkup(<MasterAtlas world={world} bookmark={bookmark} />)
}
it("shows only open place names, known participants and early events", () => {
  const html = render(1)
  expect(html).toContain("Патриаршие пруды")
  expect(html).toContain("Открыть героя: Берлиоз")
  expect(html).toContain("Разговор у пруда")
  expect(html).not.toMatch(/Нехорошая квартира|Ершалаим|Трамвай|Маргарита|satan-ball|variety-theatre.jpg/)
  expect(html).not.toContain("pilate-layer-v2.jpg")
  expect(render(2)).toContain("pilate-layer-v2.jpg")
  expect(render(2)).toContain("herod-palace.jpg")
  expect(html).toContain("Следующие места откроются по мере чтения")
})
it("gives a clear empty state before the first completed chapter", () => {
  const html = render(0)
  expect(html).toContain("Отметьте первую прочитанную главу")
  expect(html).not.toContain("patriarch-ponds.jpg")
  expect(html).not.toContain("Открыть героя:")
})
it("shows chapter-labelled events and buttons to known places later in the book", () => {
  const html = render(23)
  expect(html).toContain("Перейти к месту: Нехорошая квартира")
  expect(html).toContain("Глава 23")
  expect(html).toContain("Великий бал у сатаны")
  expect(html).not.toContain("Пилат пытается поправить")
})

it("shows the Harry Potter route map even before the first chapter is read", () => {
  const html = render(0, "harry-potter-book")
  expect(html).toContain("/places/harry-potter-book/map.webp")
  expect(html).toContain("Маршрут из обычного мира в Хогвартс")
  expect(html).toContain("История ещё впереди")
  expect(html).not.toContain("Тисовая улица" aria-label=\"Выбрать место")
})
