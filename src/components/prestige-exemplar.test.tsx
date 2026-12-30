import { beforeEach, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { PrestigeWorld } from "./prestige-world"
import { PrestigeFilmWorkspace } from "./prestige-film-workspace"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"

const state = vi.hoisted(() => ({ complete: false, access: true, unavailable: false }))
const bookmark = () => state.complete ? prestigeCompletedBookmark() : { kind: "timecode" as const, seconds: 0, label: "Начало" }
vi.mock("@/lib/store", () => ({ useStore: () => ({ ready: true, state: { progress: {}, notes: [], chats: [] }, getProgress: () => ({ bookmark: bookmark(), status: state.complete ? "finished" : "want" }), patchProgress: vi.fn(), addNote: vi.fn() }) }))
vi.mock("@/lib/access-context", () => ({ useAccess: () => ({
  canAccessDepth: () => state.access,
  status: state.unavailable ? "error" : "ok",
  syncError: state.unavailable ? "Нет связи с сервером доступа" : null,
  refresh: vi.fn(),
}) }))
vi.mock("@/lib/work-world-context", () => ({ useWorkWorld: () => ({ ready: true, error: null, refresh: vi.fn(), payload: buildWorldPayload("the-prestige", bookmark(), state.access ? { "the-prestige": { access: "owned", source: "test" } } : {}) }) }))
vi.mock("./work-ai-chat", () => ({ WorkAiChat: ({ title, discussionTarget }: { title: string; discussionTarget?: { id: string } }) => <div data-topic={discussionTarget?.id}>{title}</div> }))
vi.mock("./work-diary", () => ({ WorkDiary: () => <div>Личные записи</div> }))
const render = (tab?: string) => renderToStaticMarkup(<PrestigeFilmWorkspace work={getWork("the-prestige")!} initialTab={tab} />)
beforeEach(() => { state.complete = false; state.access = true; state.unavailable = false })

it("keeps viewing progress and four accessible tabs above every legacy section", () => {
  for (const tab of ["guide", "world", "cast", "timeline", "atlas", "artwork", "companion", "confusion", "ending", "quiz", "diary"]) {
    const html = render(tab)
    expect(html).toContain('aria-label="Мой просмотр"')
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html).not.toMatch(/angier.webp|water-tank.webp|Близнец|близнец|двумя братьями|Дневники и воспоминания|первые выступления/i)
  }
})
it("distinguishes unavailable access from an unfinished film", () => {
  state.complete = true; state.access = false
  expect(render("cast")).toContain("Нужен доступ к миру")
  expect(render("cast")).not.toContain("Сначала досмотрите")
})
it("opens contextual actions for every known person and place", () => {
  state.complete = true
  const cast = render("cast")
  const payload = buildWorldPayload("the-prestige", bookmark(), { "the-prestige": { access: "owned", source: "test" } })
  expect(payload.world!.characters).toHaveLength(10)
  for (const person of payload.world!.characters) {
    expect(cast).toContain(`<option value="${person.id}"`)
    expect(cast).toContain(`aria-label="${person.name}"`)
  }
  expect(cast).toContain("Обсудить героя с лисом")
  expect(cast).toContain("Роберт Энжиер и Альфред Борден")
  expect(cast).toContain(payload.world!.relations[0].relation)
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

it("restores the chosen scene in film order after reading its analysis", () => {
  const world = buildWorldPayload("the-prestige", prestigeCompletedBookmark(),
    { "the-prestige": { access: "owned", source: "test" } }).world!
  const html = renderToStaticMarkup(<PrestigeWorld world={world} view="timeline"
    timeline={{ axis: "film-order", indices: { chronology: 1, "film-order": 2 }, title: "Дневники" }}
    navigate={vi.fn()} explain={vi.fn()} quiz={vi.fn()} ask={vi.fn()} />)
  expect(html).toContain("<h2>Дневники</h2>")
  expect(html).toContain("как сам читал записи Бордена.</p>")
  expect(html).toContain('aria-pressed="true">В фильме')
})

it("links directly to cast, chronology and ending only after completion", () => {
  state.complete = true
  const hub = render("world")
  for (const name of ["Герои и связи", "Хронология", "Разбор финала", "Места фильма", "Спросить лиса", "Проверить себя"]) {
    expect(hub).toContain(name)
  }
  expect(hub).not.toContain("water-tank.webp")
  const timeline = render("timeline")
  expect(timeline).toContain("По времени")
  expect(timeline).toContain("В фильме")
  expect(timeline).toContain("Ученичество")
  expect(timeline).toContain("Театральная сцена")
  const ending = render("ending")
  expect(ending).toContain("<details><summary>Ещё одна подсказка</summary>")
  expect(ending).toMatch(/<details><summary>Раскрыть секрет двух фокусников<\/summary><p>[^<]*между двумя братьями/)
  expect(ending).not.toContain("<details open")
  expect(ending).toContain('href="/together"')
  expect(ending).toContain("Сыграть пробный раунд бесплатно")
  expect(render("analysis")).not.toContain("Сыграть пробный раунд бесплатно")
  expect(render("artwork")).toContain("Лаборатория Теслы")
  state.access = false
  for (const tab of ["world", "timeline", "ending", "quiz"]) {
    const locked = render(tab)
    expect(locked).toContain("Нужен доступ к миру")
    expect(locked).not.toContain("Сыграть пробный раунд бесплатно")
    expect(locked).not.toMatch(/между двумя братьями|angier.webp|tesla-lab.webp|Ученичество/)
  }
})

it("retries a failed access check instead of asking the viewer to sign in or save", () => {
  state.access = false
  state.unavailable = true
  for (const tab of ["cast", "bookmark"]) {
    const html = render(tab)
    expect(html).toContain("Нет связи с сервером доступа")
    expect(html.match(/Проверить доступ снова/g)).toHaveLength(1)
    expect(html).not.toMatch(/Нужен доступ к миру|Войти, чтобы сохранить|Сохранить просмотр|Сначала досмотрите/)
  }
})
