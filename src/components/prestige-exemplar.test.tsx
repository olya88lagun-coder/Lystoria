import { beforeEach, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { PrestigeFilmWorkspace } from "./prestige-film-workspace"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"

const state = vi.hoisted(() => ({ complete: false, access: true }))
const bookmark = () => state.complete ? prestigeCompletedBookmark() : { kind: "timecode" as const, seconds: 0, label: "Начало" }
vi.mock("@/lib/store", () => ({ useStore: () => ({ ready: true, state: { progress: {}, notes: [], chats: [] }, getProgress: () => ({ bookmark: bookmark(), status: state.complete ? "finished" : "want" }), patchProgress: vi.fn(), addNote: vi.fn() }) }))
vi.mock("@/lib/access-context", () => ({ useAccess: () => ({ canAccessDepth: () => state.access, syncError: null }) }))
vi.mock("@/lib/work-world-context", () => ({ useWorkWorld: () => ({ ready: true, error: null, refresh: vi.fn(), payload: buildWorldPayload("the-prestige", bookmark(), state.access ? { "the-prestige": { access: "owned", source: "test" } } : {}) }) }))
vi.mock("./work-ai-chat", () => ({ WorkAiChat: ({ title, discussionTarget }: { title: string; discussionTarget?: { id: string } }) => <div data-topic={discussionTarget?.id}>{title}</div> }))
vi.mock("./work-diary", () => ({ WorkDiary: () => <div>Личные записи</div> }))
const render = (tab?: string) => renderToStaticMarkup(<PrestigeFilmWorkspace work={getWork("the-prestige")!} initialTab={tab} />)
beforeEach(() => { state.complete = false; state.access = true })

it("keeps viewing progress and four accessible tabs above every legacy section", () => {
  for (const tab of ["guide", "cast", "atlas", "companion", "confusion", "quiz", "diary"]) {
    const html = render(tab)
    expect(html).toContain('aria-label="Мой просмотр"')
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html).not.toMatch(/angier.webp|water-tank.webp|Близнец|близнец/)
  }
})
it("distinguishes unavailable access from an unfinished film", () => {
  state.complete = true; state.access = false
  expect(render("cast")).toContain("Нужен доступ к миру")
  expect(render("cast")).not.toContain("Сначала досмотрите")
})
it("opens contextual actions for every known person and place", () => {
  state.complete = true
  expect(render("cast").match(/Обсудить героя/g)).toHaveLength(10)
  expect(render("atlas").match(/Обсудить место/g)).toHaveLength(4)
})
it("shows prepared explanations and six real questions after full viewing", () => {
  state.complete = true
  expect(render("confusion")).toContain("Подготовленный разбор")
  const questions = buildWorldPayload("the-prestige", bookmark(), { "the-prestige": { access: "owned", source: "test" } }).world!.understandingCheck!.questions
  expect(questions).toHaveLength(6)
  expect(questions.filter(q => q.kind === "observation")).toHaveLength(4)
  expect(questions.filter(q => q.kind === "reflection")).toHaveLength(2)
})

it("prefills the legacy bookmark editor from the saved viewing state", () => {
  state.complete = true
  expect(render("bookmark")).toContain('<option value="finished" selected="">')
})
