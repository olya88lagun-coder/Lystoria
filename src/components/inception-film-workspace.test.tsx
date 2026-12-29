import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { InceptionFilmWorkspace } from "./inception-film-workspace"
import { getWork } from "@/lib/works"
import { inceptionCompletedBookmark } from "@/lib/inception-workspace"
import type { WorkProgress } from "@/lib/types"

const state = vi.hoisted(() => ({ ready: true, progress: { workId: "inception", status: "want", bookmark: { kind: "timecode", seconds: 0, label: "Начало" } } as WorkProgress }))
vi.mock("@/lib/store", () => ({ useStore: () => ({ ready: state.ready, getProgress: () => state.progress, state: { progress: { [state.progress.workId]: state.progress }, notes: [], chats: [] }, patchProgress: vi.fn() }) }))
vi.mock("@/lib/work-world-context", () => ({ useWorkWorld: () => ({ ready: true, payload: null }) }))

it("does not render later characters, levels or answers before confirmation, including legacy links", () => {
  state.progress = { workId: "inception", status: "finished", bookmark: { kind: "timecode", seconds: 8880, label: "На 2 ч 28 мин" } }
  for (const tab of [undefined, "cast", "atlas", "companion", "confusion", "quiz", "artwork", "analysis"]) {
    const html = renderToStaticMarkup(<InceptionFilmWorkspace work={getWork("inception")!} initialTab={tab} />)
    expect(html).not.toMatch(/Юсуф|лимб|Браунинг|вертушка|inception-2010.pdf|Вводный путеводитель/i)
    expect(html).not.toContain("внедрил Мол")
    expect(html).not.toContain("Фишера с отцом")
    expect(html).not.toContain("/api/media/portraits/inception/")
    expect(html).not.toContain("/api/media/places/inception/city.webp")
    expect(html).not.toContain("Почему в отеле исчезает вес?")
    expect(html).toContain("Таймкод — ваше место")
  }
})

it("renders useful post-view materials and keeps notes on their existing path", () => {
  state.progress = { workId: "inception", status: "finished", bookmark: inceptionCompletedBookmark() }
  const render = (tab: string) => renderToStaticMarkup(<InceptionFilmWorkspace work={getWork("inception")!} initialTab={tab} />)
  const atlas = render("atlas")
  expect(atlas).toContain("Юсуф")
  expect(render("artwork")).toContain("Пока фургон летит к воде")
  expect(render("analysis")).toContain("Почему коридор становится невесомым?")
  expect(atlas).toContain("Пока фургон летит к воде")
  expect(atlas).toContain("Открыть разбор сцены")
  expect(atlas).toContain("Разобрать сцену")
  expect(atlas).toContain("inception-2010.pdf")
  expect(render("guide")).toContain("8 портретов, 5 мест, 9 разборов и 6 вопросов")
  expect(render("cast").match(/Обсудить · /g)).toHaveLength(24)
  expect(render("cast")).toContain("Питер Браунинг")
  expect(render("cast")).not.toContain("inception/browning.webp")
  expect(atlas).toContain("Падение фургона")
  expect(render("cast")).toContain("Обсудить героя")
  expect(render("cast")).toContain("/api/media/portraits/inception/cobb.webp")
  expect(render("atlas")).toContain("/api/media/places/inception/city.webp")
  expect(render("confusion")).toContain("Подготовленный разбор")
  expect(render("diary")).toContain("Что хочется сохранить")
  expect(render("quiz")).toContain("Почему в отеле исчезает вес?")
  expect(render("quiz")).toContain("Проверяем наблюдение")
})

it("waits for saved progress before mounting the legacy bookmark editor", () => {
  state.ready = false
  const html = renderToStaticMarkup(<InceptionFilmWorkspace work={getWork("inception")!} initialTab="bookmark" />)
  expect(html).not.toContain('<select')
  state.ready = true
  state.progress = { workId: "inception", status: "in_progress", bookmark: { kind: "timecode", seconds: 5100, label: "На 1 ч 25 мин" } }
  const loaded = renderToStaticMarkup(<InceptionFilmWorkspace work={getWork("inception")!} initialTab="bookmark" />)
  expect(loaded).toContain('<option value="in_progress" selected=""')
  expect(loaded).toContain('value="25"')
})
