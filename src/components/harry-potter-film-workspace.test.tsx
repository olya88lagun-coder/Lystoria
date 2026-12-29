import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { HarryPotterFilmWorkspace } from "./harry-potter-film-workspace"
import { getWork } from "@/lib/works"
import { harryCompletedBookmark } from "@/lib/harry-potter-workspace"
import type { WorkProgress } from "@/lib/types"

const state = vi.hoisted(() => ({ ready: true, book: undefined as WorkProgress | undefined, progress: { workId: "harry-potter-film", status: "want", bookmark: { kind: "timecode", seconds: 0, label: "Начало" } } as WorkProgress }))
vi.mock("@/lib/store", () => ({
  useStore: () => ({
    ready: state.ready,
    getProgress: () => state.progress,
    state: {
      progress: {
        [state.progress.workId]: state.progress,
        ...(state.book ? { [state.book.workId]: state.book } : {}),
      },
      notes: [], chats: [],
    },
    patchProgress: vi.fn(),
  }),
}))
vi.mock("@/lib/access-context", () => ({ useAccess: () => ({ canAccessDepth: () => true }) }))
vi.mock("@/lib/work-world-context", () => ({ useWorkWorld: () => ({ ready: true, payload: null }) }))

it("does not render later characters, levels or answers before confirmation, including legacy links", () => {
  state.progress = { workId: "harry-potter-film", status: "finished", bookmark: { kind: "timecode", seconds: 9120, label: "На 2 ч 32 мин" } }
  for (const tab of [undefined, "cast", "atlas", "companion", "confusion", "quiz"]) {
    const html = renderToStaticMarkup(<HarryPotterFilmWorkspace work={getWork("harry-potter-film")!} initialTab={tab} />)
    expect(html).not.toContain("Квиррелл стремится")
    expect(html).not.toContain("Снейп противодействовал")
    expect(html).not.toContain("/api/media/portraits/harry-potter-film/")
    expect(html).not.toContain("/api/media/places/harry-potter-film/hogwarts.webp")
    expect(html).not.toContain("Что показывает зеркало Гарри и Рону?")
    expect(html).toContain("Таймкод — ваше место")
  }
})

it("renders useful post-view materials and keeps notes on their existing path", () => {
  state.progress = { workId: "harry-potter-film", status: "finished", bookmark: harryCompletedBookmark() }
  const render = (tab: string) => renderToStaticMarkup(<HarryPotterFilmWorkspace work={getWork("harry-potter-film")!} initialTab={tab} />)
  expect(render("atlas")).toContain("Хогвартс")
  expect(render("atlas")).toContain("Поиск своего места")
  expect(render("cast")).toContain("Обсудить героя")
  expect(render("cast")).toContain("/api/media/portraits/harry-potter-film/harry.webp")
  expect(render("atlas")).toContain("/api/media/places/harry-potter-film/hogwarts.webp")
  expect(render("confusion")).toContain("Подготовленный разбор")
  expect(render("diary")).toContain("Что хочется сохранить")
  expect(render("quiz")).toContain("Что показывает зеркало Гарри и Рону?")
  expect(render("quiz")).toContain("Проверяем наблюдение")
})

it("waits for saved progress before mounting the legacy bookmark editor", () => {
  state.ready = false
  const html = renderToStaticMarkup(<HarryPotterFilmWorkspace work={getWork("harry-potter-film")!} initialTab="bookmark" />)
  expect(html).not.toContain('<select')
  state.ready = true
  state.progress = { workId: "harry-potter-film", status: "in_progress", bookmark: { kind: "timecode", seconds: 5100, label: "На 1 ч 25 мин" } }
  const loaded = renderToStaticMarkup(<HarryPotterFilmWorkspace work={getWork("harry-potter-film")!} initialTab="bookmark" />)
  expect(loaded).toContain('<option value="in_progress" selected=""')
  expect(loaded).toContain('value="25"')
})

it("offers the scene only with both marks and hides it again after a rewind", () => {
  const render = () => renderToStaticMarkup(<HarryPotterFilmWorkspace work={getWork("harry-potter-film")!} />)
  state.progress = { workId: "harry-potter-film", status: "finished", bookmark: harryCompletedBookmark() }
  expect(render()).toContain("отметьте главу")
  state.book = { workId: "harry-potter-book", status: "in_progress", bookmark: { kind: "chapter", index: 6, label: "" } }
  expect(render()).toContain("Знакомство с Драко")
  expect(render()).not.toContain("мадам Малкин")
  state.book.bookmark = { kind: "chapter", index: 5, label: "" }
  expect(render()).not.toContain("Знакомство с Драко")
  state.book = undefined
})
