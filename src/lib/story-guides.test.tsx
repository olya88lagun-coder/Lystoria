import { expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { catalogEntries, liveClosedWorldIds } from "./catalog"
import { getWork } from "./works"
import { isGuestFreeWorld } from "./guest-access"
import { getStoryGuide, guideWorkIds } from "./story-guides"
import { WorkGuide } from "@/components/work-guide"
import { WorkWorkspace } from "@/components/work-workspace"
import { StoreProvider } from "./store"
import { AccessProvider } from "./access-context"

vi.mock("@/lib/work-world-context", async importOriginal => ({
  ...await importOriginal<typeof import("@/lib/work-world-context")>(),
  useWorkWorld: () => ({ ready: true, payload: null, error: null, refresh: async () => {} }),
}))

it("publishes free guides without inventing illustrated worlds or grants", () => {
  expect(guideWorkIds()).toHaveLength(20)
  for (const id of guideWorkIds()) {
    if (id === "harry-potter-film" || id === "harry-potter-book" || id === "crime-and-punishment" || id === "nineteen-eighty-four") {
      expect(getWork(id)?.hasWorld).toBe(true)
      expect(isGuestFreeWorld(id)).toBe(true)
      continue
    }
    if (id === "the-prestige" || id === "severance") {
      expect(getWork(id)?.hasWorld).toBe(true)
      expect(isGuestFreeWorld(id)).toBe(false)
      continue
    }
    if (id === "arrival" || id === "jane-eyre" || id === "dead-poets-society" || id === "truman-show" || id === "shawshank-redemption" || id === "shutter-island" || id === "flowers-for-algernon" || id === "stalker" || id === "eugene-onegin" || id === "pride-and-prejudice") {
      expect(getWork(id)?.hasWorld).toBe(true)
      expect(isGuestFreeWorld(id)).toBe(true)
      continue
    }
    expect(getWork(id)?.hasWorld).toBe(false)
    expect(catalogEntries().find(e => e.workId === id)?.level).toBe(["dark", "inception", "interstellar", "sherlock"].includes(id) ? "world" : "guide")
    expect(isGuestFreeWorld(id)).toBe(true)
    expect(liveClosedWorldIds()).not.toContain(id)
  }
  expect(getStoryGuide("unknown-work")).toBeUndefined()
  expect(catalogEntries().find(e => e.workId === "stalker")?.level).toBe("world")
})

it("renders editorial material immediately without a subscription gate", () => {
  for (const id of guideWorkIds()) {
    const html = renderToStaticMarkup(<WorkGuide guide={getStoryGuide(id)!} onWrite={() => {}} />)
    expect(html).toContain("Герои завязки")
    expect(html).toContain("Вопросы для себя")
    expect(html).toContain("Сохранить мысль")
    expect(html).not.toContain("Купить")
  }
})

it("opens Truman on a safe introduction with full-film sections", () => {
  const work = getWork("truman-show")!
  const render = (tab?: string) => renderToStaticMarkup(
    <StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab={tab} /></AccessProvider></StoreProvider>
  )
  const html = render()
  expect(html).toContain("Что упало с неба?")
  expect(html.match(/role="tab"/g)).toHaveLength(4)
  expect(html).not.toMatch(/Бесплатный путеводитель|Кристоф|выход из студии|sylvia.webp/i)
  for (const tab of ["world", "quiz", "analysis", "companion"]) {
    expect(render(tab)).toMatch(/Сначала досмотрите фильм|Открываем материалы до сохранённой границы/)
  }
  expect(render("diary")).toContain("Личные заметки")
})

it("opens Shawshank on a safe introduction with full-film sections", () => {
  const work = getWork("shawshank-redemption")!
  const render = (tab?: string) => renderToStaticMarkup(
    <StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab={tab} /></AccessProvider></StoreProvider>
  )
  const html = render()
  expect(html).toContain("Пари на десять сигарет")
  expect(html.match(/role="tab"/g)).toHaveLength(4)
  expect(html).not.toMatch(/Бесплатный путеводитель|Бакстон|тоннел|Рэндалл Стивенс|andy.webp/i)
  for (const tab of ["world", "quiz", "analysis", "companion"]) {
    expect(render(tab)).toMatch(/Сначала досмотрите фильм|Открываем материалы до сохранённой границы/)
  }
  expect(render("diary")).toContain("Личные заметки")
})

it("routes Arrival to the film workspace with four sections and a safe intro", () => {
  const work = getWork("arrival")!
  const render = (tab?: string) => renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab={tab} /></AccessProvider></StoreProvider>)
  const about = render()
  expect(about).toContain("За чем наблюдать")
  expect(about).toContain('aria-label="Мой просмотр"')
  expect(about.match(/role="tab"/g)).toHaveLength(4)
  expect(about).not.toContain("louise.webp")
  const cast = render("cast")
  expect(cast).toContain('aria-label="Мой просмотр"')
  expect(cast).not.toContain("louise.webp")
  expect(cast).not.toContain(">Досье</button>")
  expect(render("diary")).toContain("Личные заметки")
  const companion = render("companion")
  expect(companion).toMatch(/Сначала досмотрите фильм|Открываем материалы до сохранённой границы/)
  expect(companion).not.toContain("louise.webp")
})

it("routes Stalker to the film workspace with a zone path intro", () => {
  const work = getWork("stalker")!
  const render = (tab?: string) =>
    renderToStaticMarkup(
      <StoreProvider>
        <AccessProvider>
          <WorkWorkspace work={work} initialTab={tab} />
        </AccessProvider>
      </StoreProvider>
    )
  const about = render()
  expect(about).toContain("За чем наблюдать")
  expect(about).toContain("Андрея Тарковского")
  expect(about.match(/role="tab"/g)).toHaveLength(4)
  expect(about).not.toContain("room-threshold.webp")
  expect(render("companion")).toMatch(/Сначала досмотрите фильм|Открываем материалы до сохранённой границы/)
  expect(render("diary")).toContain("Личные заметки")
})

it("uses a report bookmark for the Algernon novel", () => {
  const work = getWork("flowers-for-algernon")!
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab="bookmark" /></AccessProvider></StoreProvider>)
  expect(html).toContain("прочитанный отчёт")
  expect(html).toContain("Роман · 1966 · 17 отчётов")
})

it("opens Poets on a safe introduction with full-film sections", () => {
  const work = getWork("dead-poets-society")!
  const render = (tab?: string) => renderToStaticMarkup(
    <StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab={tab} /></AccessProvider></StoreProvider>
  )
  const html = render()
  expect(html).toContain("Кто говорит в коридоре?")
  expect(html.match(/role="tab"/g)).toHaveLength(4)
  expect(html).not.toMatch(/Бесплатный путеводитель|самоубийство|смерть Нила|neil.webp/i)
  for (const tab of ["world", "quiz", "analysis", "companion"]) {
    expect(render(tab)).toMatch(/Сначала досмотрите фильм|Открываем материалы до сохранённой границы/)
  }
  expect(render("diary")).toContain("Личные заметки")
})
