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
    if (id === "harry-potter-film" || id === "crime-and-punishment") {
      expect(getWork(id)?.hasWorld).toBe(true)
      expect(isGuestFreeWorld(id)).toBe(true)
      continue
    }
    if (id === "the-prestige") {
      expect(getWork(id)?.hasWorld).toBe(true)
      expect(isGuestFreeWorld(id)).toBe(false)
      continue
    }
    expect(getWork(id)?.hasWorld).toBe(false)
    expect(catalogEntries().find(e => e.workId === id)?.level).toBe(["inception", "interstellar"].includes(id) ? "world" : "guide")
    expect(isGuestFreeWorld(id)).toBe(true)
    expect(liveClosedWorldIds()).not.toContain(id)
  }
  expect(getStoryGuide("unknown-work")).toBeUndefined()
  expect(catalogEntries().find(e => e.workId === "stalker")?.level).toBe("guide")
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

it("opens a guide by default and rejects links to nonexistent world tabs", () => {
  const work = getWork("arrival")!
  const render = (tab?: string) => renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab={tab} /></AccessProvider></StoreProvider>)
  for (const html of [render(), render("cast")]) {
    expect(html).toContain("За чем наблюдать")
    expect(html).not.toContain(">Места и время</button>")
    expect(html).not.toContain(">Досье</button>")
    expect(html).not.toContain("Открываем страницы этого мира")
  }
  expect(render("diary")).toContain("Заметки")
  expect(render("companion")).toContain("строгая защита от спойлеров пока недоступна")
  expect(render("companion")).not.toContain("сможет говорить строго до неё")
})

it("uses a report bookmark for the Algernon novel", () => {
  const work = getWork("flowers-for-algernon")!
  const html = renderToStaticMarkup(<StoreProvider><AccessProvider><WorkWorkspace work={work} initialTab="bookmark" /></AccessProvider></StoreProvider>)
  expect(html).toContain("Номер отчёта")
})
