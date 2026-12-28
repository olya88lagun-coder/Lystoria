import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { CrimeReader, CrimeWorld } from "@/components/crime-reader"
import { crimeChapterLabel, crimeSceneId } from "./crime-chapters"
import { resolveDiscussionTarget } from "./discussion-target"
import { moonTopics } from "./moon-conversation"
import { StoreProvider } from "./store"
import { WorkWorldProvider } from "./work-world-context"
import { getWork } from "./works"
import { buildWorldPayload } from "./world-payload"

const id = "crime-and-punishment"
const ch = (index: number) => ({ kind: "chapter" as const, index, label: crimeChapterLabel(index) })
const payload = (index: number) => buildWorldPayload(id, ch(index), { [id]: { access: "owned", source: "test" } })
const scene = (chapter: number) => ({ kind: "scene" as const, id: crimeSceneId(chapter) })

function reader(tool: string, index: number, item?: string) {
  return renderToStaticMarkup(<StoreProvider>
    <WorkWorldProvider work={getWork(id)!} bookmark={ch(index)}>
      <CrimeReader tool={tool} data={payload(index)} bookmark={ch(index)} work={getWork(id)!} item={item} />
    </WorkWorldProvider>
  </StoreProvider>)
}

const scenes = (index: number, item?: string) => reader("scenes", index, item)

it("puts the map before the place and preserves links to individual locations", () => {
  const atlas = reader("atlas", 1)
  expect(atlas).toContain("Увеличить карту")
  expect(atlas).toContain('id="master-place-detail"')
  expect(atlas.indexOf("school-map-board")).toBeGreaterThan(0)
  expect(atlas.indexOf("school-map-board")).toBeLessThan(atlas.indexOf('id="master-place-detail"'))
  expect(atlas).not.toContain("sonya-room")
  const place = reader("atlas", 1, "staircase")
  expect(place).toContain("К карте")
  expect(place).toContain("Лестница дома процентщицы")
  expect(place).toContain('aria-haspopup="dialog"')
})

it("shows the writing and publication history before the first bookmark without opening the plot", () => {
  const intro = reader("history", 0)
  expect(intro).toContain("Чей голос мы слышим?")
  expect(intro).toContain("В первых набросках 1865 года")
  expect(intro).toContain("Как три части стали шестью")
  expect(intro).toContain("Русский вестник")
  expect(intro).not.toMatch(/Как найти свою главу|Раскольников|Соня|Лазар|Порфирий|Выход из каморки/)
  expect(payload(0).crimeFocus).toEqual([])
  expect(reader("history", 1)).toContain("Как найти свою главу")
})

it("offers a spoiler-free introduction at both entry points before a bookmark", () => {
  for (const html of [renderToStaticMarkup(<CrimeWorld data={payload(0)} />), scenes(0, "renewal")]) {
    expect(html.match(/<img /g)).toHaveLength(1)
    expect(html).toContain("Выбрать главу")
    expect(html).toContain("Собеседник")
    expect(html).toContain("История создания")
    expect(html).not.toMatch(/Раскольников|Лазар|Порфирий|Выход из каморки/)
  }
})

it("uses distinct illustrations at every bookmark and keeps the quiz for the epilogue", () => {
  for (let index = 1; index <= 41; index++) {
    const data = payload(index)
    const html = renderToStaticMarkup(<CrimeWorld data={data} />)
    const doors = html.split('class="moon-doors"')[1].split("</div>")[0]
    const images = [...doors.matchAll(/<img [^>]*src="([^"]+)"/g)].map(match => match[1])
    expect(new Set(images).size, crimeChapterLabel(index)).toBe(3)
    expect(html).toContain(data.crimeFocus!.at(-1)!.title)
    expect(html.includes("Вспомнить роман")).toBe(index === 41)
  }
})

it("groups all 41 scenes, resolves the old study links and ignores unopened items", () => {
  expect(scenes(41).match(/crime-scene-group/g)).toHaveLength(7)
  expect(scenes(41).match(/<small>/g)).toHaveLength(41)
  expect(scenes(1, "threshold")).toContain("На какое дело хочу покуситься")
  for (const item of ["renewal", "41", "part-41"]) {
    const html = scenes(1, item)
    expect(html).toContain("Выход из каморки")
    expect(html).not.toMatch(/Эпилог|Начало, не итог|Чужой рассказ/)
  }
})

it("opens a comparison only when both conversations have been read", () => {
  const pairs = (n: number) => reader("parallels", n)
  expect(pairs(23)).not.toContain("Два разговора")
  expect(pairs(24)).toContain("Две комнаты — два разговора")
  expect(pairs(24)).not.toContain("Изложение идеи и разговор о поступке")
  expect(pairs(30)).toContain("Изложение идеи и разговор о поступке")
})

it("keeps the selected line, question, recap and existing conversation thread together", () => {
  const data = payload(41)
  const resolve = (n: number, boundary: number) =>
    resolveDiscussionTarget(data.world, ch(boundary), scene(n), undefined, data.crimeFocus)
  const keys = new Set<string>()
  for (const page of data.crimeFocus!) {
    const n = page.chapter
    const subject = resolve(n, 41)!
    keys.add(subject.key)
    expect(subject.facts).toContain(page.line)
    expect(resolve(n, n - 1)).toBeNull()
    const topics = moonTopics(data, subject)
    expect(topics[1].text).toContain(page.line)
    expect(topics[1].question).toBe(page.question)
    expect(topics[0].text).toBe(data.chapterGuides.filter(g => g.index <= n).slice(-3).map(g => g.hint).join("\n\n"))
  }
  expect(keys.size).toBe(41)
  expect(resolve(1, 1)?.key).toBe("scene:city")
  expect(moonTopics(data, resolve(2, 41))[2].title).toContain("Мармеладов")
})
