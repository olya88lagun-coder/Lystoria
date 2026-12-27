import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { SeriesWorkspace } from "./series-workspace"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"
import type { Bookmark, WorkProgress } from "@/lib/types"
import type { WorldClientPayload } from "@/lib/world-payload-types"

const grant = {
  "true-detective": { access: "owned" as const, source: "personal-beta" as const },
}

function episode(season: number, episodeNumber: number): Bookmark {
  return {
    kind: "episode",
    season,
    episode: episodeNumber,
    label: `S${String(season).padStart(2, "0")}E${String(episodeNumber).padStart(2, "0")}`,
  }
}

const state = vi.hoisted(() => ({
  ready: true,
  progress: {
    workId: "true-detective",
    status: "in_progress",
    bookmark: {
      kind: "episode",
      season: 2,
      episode: 4,
      label: "S02E04",
    },
  } as WorkProgress,
  payload: null as WorldClientPayload | null,
}))

vi.mock("@/lib/store", () => ({
  useStore: () => ({
    ready: state.ready,
    getProgress: () => state.progress,
    state: { progress: { [state.progress.workId]: state.progress }, notes: [], chats: [] },
    patchProgress: vi.fn(),
    addNote: vi.fn(),
    addChat: vi.fn(),
  }),
}))

vi.mock("@/lib/access-context", () => ({
  useAccess: () => ({
    canAccessDepth: () => true,
    syncError: null,
  }),
}))

vi.mock("@/lib/work-world-context", () => ({
  useWorkWorld: () => ({
    ready: true,
    error: null,
    payload: state.payload,
    refresh: async () => {},
  }),
}))

function render(tab?: string) {
  return renderToStaticMarkup(
    <SeriesWorkspace work={getWork("true-detective")!} initialTab={tab} />
  )
}

it("keeps an S02E04 bookmark off season-1 finale confusion and episode hints", () => {
  state.progress = {
    workId: "true-detective",
    status: "in_progress",
    bookmark: episode(2, 4),
  }
  state.payload = buildWorldPayload("true-detective", state.progress.bookmark, grant)

  const discuss = render("confusion")
  expect(discuss).not.toContain("Зелёные уши и человек, которого кадр показывает отдельно")
  expect(discuss).not.toContain("Что финал оставляет от «свет побеждает»?")
  expect(discuss).toContain("Чем стрельба отличается от ответа?")
  expect(discuss).not.toContain("Какие «другие жизни» начинаются через два месяца?")

  const about = render()
  expect(about).not.toContain("Развязка остаётся внутри первой истории")
  expect(about).not.toContain("S01E08")
  expect(about).toContain("S02E04")
  expect(about).toContain("Облава в квартале превращается в долгую стрельбу")
  expect(about).toContain('aria-pressed="true">Сезон 2')
  expect(about).toContain("Колин Фаррелл")
  expect(about).not.toContain("Мэттью Макконахи")
})

it("still shows season-1 materials when the path is season 1 and the bookmark allows them", () => {
  state.progress = {
    workId: "true-detective",
    status: "in_progress",
    bookmark: episode(1, 8),
  }
  state.payload = buildWorldPayload("true-detective", state.progress.bookmark, grant)

  const discuss = render("confusion")
  expect(discuss).toContain("Зелёные уши и человек, которого кадр показывает отдельно")
  expect(discuss).toContain("Что финал оставляет от «свет побеждает»?")
  expect(discuss).not.toContain("Чем стрельба отличается от ответа?")

  const about = render()
  expect(about).toContain("Развязка остаётся внутри первой истории")
  expect(about).toContain("S01E08")
  expect(about).not.toContain("S02E01")
  expect(about).toContain("/api/media/atmospheres/true-detective-s1-hero.jpg")
  expect(about).not.toContain("/api/media/atmospheres/true-detective-s2-hero.jpg")
})

it("follows the active season in the masthead and atmosphere strip", () => {
  state.progress = {
    workId: "true-detective",
    status: "in_progress",
    bookmark: episode(2, 4),
  }
  state.payload = buildWorldPayload("true-detective", state.progress.bookmark, grant)

  const about = render()
  expect(about).toContain("true-detective-s2")
  expect(about).toContain("/api/media/atmospheres/true-detective-s2-hero.jpg")
  expect(about).not.toContain("/api/media/atmospheres/true-detective-s1-hero.jpg")
  expect(about).toContain("chernobyl-atmosphere-strip")
  expect(about.match(/true-detective-s2-hero\.jpg/g)?.length).toBeGreaterThan(0)
  expect(about).not.toMatch(/true-detective-s1-hero\.jpg/)
})
