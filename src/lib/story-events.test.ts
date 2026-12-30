import { afterEach, describe, expect, it, vi } from "vitest"

async function browser(path: string, options: { referrer?: string; webdriver?: boolean } = {}) {
  vi.resetModules()
  const ym = vi.fn()
  const location = new URL(path, "https://lystoria.ru")
  const storage = new Map<string, string>()
  const append = vi.fn()
  vi.stubGlobal("window", {
    ym, location, navigator: { webdriver: !!options.webdriver },
    sessionStorage: { getItem: (key: string) => storage.get(key),
      setItem: (key: string, value: string) => storage.set(key, value) },
  })
  vi.stubGlobal("document", {
    referrer: options.referrer ?? "", title: "Листория", getElementById: () => null,
    createElement: () => ({}), head: { append },
  })
  const { recordStoryPage, trackStory } = await import("./story-events")
  return { ym, append, storage, location, trackStory, page: (allowed?: boolean | "unavailable") =>
    recordStoryPage(location.pathname, allowed) }
}

afterEach(() => { vi.unstubAllGlobals() })

describe("public Metrika traffic", () => {
  it("queues early goals until the first hit and only attributes the landing page", async () => {
    const { ym, append, location, page, trackStory } = await browser(
      "/together/onegin?utm_source=vk&utm_medium=social&utm_campaign=jan-27&utm_content=club&utm_term=книга&q=private&code=secret#draft",
      { referrer: "https://vk.com/feed?token=private" },
    )
    page()
    trackStory("club_open")
    expect(ym).not.toHaveBeenCalled()
    expect(append).not.toHaveBeenCalled()
    page(true)
    page(true)
    expect(append).toHaveBeenCalledTimes(1)
    expect(ym.mock.calls.map(c => c[1])).toEqual(["init", "hit", "reachGoal"])
    expect(ym.mock.calls[1]).toEqual([114920387, "hit",
      "https://lystoria.ru/together/onegin?utm_source=vk&utm_medium=social&utm_campaign=jan-27&utm_content=club&utm_term=" + encodeURIComponent("книга"),
      { title: "Листория", referer: "https://vk.com/" }])
    expect(ym.mock.calls[2]).toEqual([114920387, "reachGoal", "lystoria_club_open"])
    location.href = "https://lystoria.ru/catalog?utm_source=internal&email=private"
    page(true)
    expect(ym.mock.calls[3]).toEqual([114920387, "hit", "https://lystoria.ru/catalog",
      { title: "Листория", referer: "https://lystoria.ru/together/onegin" }])
    expect(JSON.stringify(ym.mock.calls)).not.toMatch(/private|draft|secret|internal/)
  })

  it("drops malformed and duplicate labels, keeps fast navigation in order", async () => {
    const { ym, location, page } = await browser("/?utm_source=a&utm_source=b&utm_term=a%40example.org&utm_content=" + "a".repeat(101))
    page()
    location.pathname = "/games"
    page()
    page(true)
    expect(ym.mock.calls.slice(1).map(c => c[2])).toEqual(["https://lystoria.ru/", "https://lystoria.ru/games"])
    expect(ym.mock.calls[1][3].referer).toBe("")
  })

  it("excludes the owner before any request, including queued events and later logout", async () => {
    const { ym, append, page, trackStory } = await browser("/together")
    page()
    trackStory("duo_trial")
    page(false)
    page(true)
    trackStory("duo_trial_result")
    expect(append).not.toHaveBeenCalled()
    expect(ym).not.toHaveBeenCalled()
    vi.resetModules()
    const reloaded = await import("./story-events")
    reloaded.recordStoryPage("/together", true)
    expect(ym).not.toHaveBeenCalled()
  })

  it("stops goals and link tracking when the signed-in viewer becomes the owner", async () => {
    const { ym, location, page, trackStory } = await browser("/")
    page(true)
    page(false)
    location.pathname = "/together"
    page(true)
    trackStory("duo_trial")
    expect(ym.mock.calls.slice(2)).toEqual([[114920387, "trackLinks", false]])
  })

  it("does not label visitors as staff on a failed access request", async () => {
    const { ym, page, storage, trackStory } = await browser("/")
    page()
    page("unavailable")
    trackStory("catalog_open")
    expect(ym).not.toHaveBeenCalled()
    expect(storage.size).toBe(0)
  })

  it.each(["/games#lystoria-qa", "https://preview.example.org/", "http://localhost:4317/"])("mutes %s", async path => {
    const { ym, page, trackStory, location } = await browser(path)
    page(true)
    location.hash = ""
    location.pathname = "/catalog"
    page(true)
    trackStory("work_add")
    expect(ym).not.toHaveBeenCalled()
  })

  it("ignores browser automation", async () => {
    const { ym, page, trackStory } = await browser("/", { webdriver: true })
    page(true)
    trackStory("story_resume")
    expect(ym).not.toHaveBeenCalled()
  })

  it("does not send private routes, revisit labels, notes or unknown catalog IDs", async () => {
    const { ym, page, trackStory, location } = await browser("/passport")
    for (const path of ["/passport", "/passport/book", "/room", "/api/auth", "/words", "/plans", "/stats", "/journeys", "/diary"]) {
      location.pathname = path
      page(true)
      trackStory("letter_opened")
    }
    expect(ym).not.toHaveBeenCalled()
    location.href = "https://lystoria.ru/catalog?utm_source=inside"
    page(true)
    trackStory("catalog_interest", "soon-got")
    trackStory("catalog_interest", "private")
    trackStory("lesson_saved")
    expect(ym.mock.calls.slice(2)).toEqual([
      [114920387, "reachGoal", "lystoria_catalog_interest", { catalog_id: "soon-got" }],
      [114920387, "reachGoal", "lystoria_catalog_interest"],
      [114920387, "reachGoal", "lystoria_lesson_saved"],
    ])
    expect(JSON.stringify(ym.mock.calls)).not.toMatch(/private|diary|inside|passport/)
  })
})

it("reports only fixed reasons for empty results, never search terms", async () => {
  const { ym, page, trackStory } = await browser("/catalog/books?q=private")
  page(true)
  for (const reason of ["format", "filters", "typo", "unmatched", "private"]) trackStory("catalog_empty", reason)
  expect(ym.mock.calls.filter(call => call[1] === "reachGoal")).toEqual(
    ["format", "filters", "typo", "unmatched"].map(empty_reason =>
      [114920387, "reachGoal", "lystoria_catalog_empty", { empty_reason }])
  )
  expect(JSON.stringify(ym.mock.calls)).not.toContain("private")
})
