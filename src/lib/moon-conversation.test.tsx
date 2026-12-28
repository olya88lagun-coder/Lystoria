import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { MoonWorld } from "@/components/master-book-world"
import { MoonPictures } from "@/components/master-book-pictures"
import { moonTopics } from "./moon-conversation"
import { resolveDiscussionTarget } from "./discussion-target"
import { buildWorldPayload } from "./world-payload"
import { WorkWorldProvider } from "./work-world-context"
import { getWork } from "./works"
import { StoreProvider } from "./store"
import { moonChapterCount, moonChapterLabel } from "./master-book-chapters"

const id = "master-and-margarita"
const mark = (index: number) => ({ kind: "chapter" as const, index, label: moonChapterLabel(index) })
const at = (n: number) => buildWorldPayload(id, mark(n), { [id]: { access: "owned", source: "test" } })

it("keeps the chapter picker before reading and puts the three illustrated entries before research", () => {
  const start = renderToStaticMarkup(<MoonWorld data={at(0)} />)
  expect(start).toContain("Выбрать главу")
  expect(start).not.toMatch(/moon-doors|Ершалаим|Дворец Ирода|Спросить лиса/)
  const html = renderToStaticMarkup(<MoonWorld data={at(1)} />)
  expect(html).toMatch(/moon-doors[\s\S]*Герои[\s\S]*Карта[\s\S]*Сцены[\s\S]*Напомни, что было[\s\S]*Разбор главы/)
  expect(html).not.toMatch(/Ершалаим|herod-palace|Пилат/)
  expect(renderToStaticMarkup(<MoonWorld data={at(2)} />)).toContain("Москва и Ершалаим")
})

it("recaps no more than the last three open chapters and uses the current chapter's questions", () => {
  expect(moonTopics(at(0), null)).toEqual([])
  expect(moonTopics(buildWorldPayload(id, mark(12), {}), null)).toEqual([])
  for (let n = 1; n <= moonChapterCount; n++) {
    const data = at(n)
    const doors = renderToStaticMarkup(<MoonWorld data={data} />).split('class="moon-doors"')[1].split("</div>")[0]
    expect(new Set(doors.match(/src="[^"]+"/g) ?? []).size, `illustrations at ${n}`).toBe(3)
    const options = moonTopics(data, null)
    expect(options[0].text).toBe(data.chapterGuides.filter(g => g.index <= n).slice(-3).map(g => g.hint).join("\n\n"))
    expect(options[1].text.trim().length).toBeGreaterThan(0)
    expect(options.length).toBeLessThanOrEqual(3)
    expect(data.unlocked.confusionNodes.some(t => t.id === options[1].id && t.unlockedAt.kind === "chapter" && t.unlockedAt.index === n)).toBe(true)
  }
})

it("excludes the next chapter when returning from a later question or place", () => {
  const target = { kind: "place" as const, id: "herod-palace" }
  const first = at(1)
  const next = at(2)
  const palace = resolveDiscussionTarget(next.world, mark(2), target)
  expect(moonTopics(next, palace)[1].text).toContain("Дворец Ирода")
  const hidden = resolveDiscussionTarget(first.world, mark(1), target)
  expect(hidden).toBeNull()
  expect(JSON.stringify(moonTopics(first, hidden))).not.toMatch(/Пилат|Иешуа|Ершалаим/)
  const ponds = resolveDiscussionTarget(first.world, mark(1), { kind: "place", id: "patriarch-ponds" })
  expect(moonTopics(first, ponds)[1].text).toContain("Патриаршие пруды")
  expect(moonTopics(first, ponds)[1].text).not.toContain("Трамвай")
})

it("only offers a recap of events for a place with an open event", () => {
  const data = at(1)
  const facts = (id: string) => moonTopics(data, resolveDiscussionTarget(data.world, mark(1), { kind: "place", id }))[1]
  expect(facts("moscow-day").title).toBe("Что известно об этом месте?")
  expect(facts("moscow-day").text).toContain("Москва дневная")
  expect(facts("patriarch-ponds").title).toBe("Что здесь произошло?")
  expect(facts("patriarch-ponds").text).toContain("Разговор у пруда")
})

it("starts with the atlas before the location and only shows open portraits and relationships", () => {
  function pictures(tool: "atlas" | "cast", item: string) {
    return renderToStaticMarkup(<StoreProvider>
      <WorkWorldProvider work={getWork(id)!} bookmark={mark(1)}>
        <MoonPictures tool={tool} data={at(1)} bookmark={mark(1)} item={item} />
      </WorkWorldProvider>
    </StoreProvider>)
  }
  const atlas = pictures("atlas", "herod-palace")
  expect(atlas).toMatch(/school-map-board--moscow-preview[\s\S]*id="master-place-detail"[\s\S]*Патриаршие пруды/)
  expect(atlas).not.toMatch(/Пилат|Ершалаим|Дворец Ирода/)
  const cast = pictures("cast", "berlioz")
  expect(cast).toMatch(/Связи по главам[\s\S]*Воланд[\s\S]*Иван Бездомный/)
  expect(cast).not.toMatch(/Пилат|Иешуа/)
})
