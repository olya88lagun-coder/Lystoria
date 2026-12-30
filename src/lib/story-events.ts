const counter = 114920387

export type StoryEvent =
  | "pick_start" | "pick_shown" | "pick_open" | "pick_next"
  | "demo_answer" | "catalog_preview" | "work_add" | "catalog_open" | "catalog_add" | "catalog_empty" | "story_resume"
  | "chapter_saved" | "fox_open" | "letter_sealed" | "letter_opened" | "duo_start" | "duo_reveal" | "duo_finish"
  | "duo_intro" | "duo_trial_result" | "club_open" | "club_finish" | "club_print"
  | "duo_trial" | "duo_offer" | "duo_checkout" | "duo_card"
  | "lesson_saved" | "lesson_club" | "daily_finish" | "guess_finish"
  | "second_look_finish" | "comparison_finish" | "catalog_interest"

export function isPublicPage(path: string) {
  return !["/api", "/room", "/passport", "/diary", "/stats", "/journeys", "/plans", "/words"].some(
    root => path === root || path.startsWith(root + "/")
  )
}

const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
const quietKey = "lystoria:quiet"

// Save only campaign labels. No arbitrary query string, identifiers from auth, or hash.
function landingUrl(path: string) {
  const query = new URLSearchParams(window.location.search)
  const url = new URL(window.location.origin)
  url.pathname = path
  for (const key of campaignKeys) {
    const values = query.getAll(key)
    if (values.length === 1 && /^[\p{L}\p{N}_. -]{1,100}$/u.test(values[0])) {
      url.searchParams.set(key, values[0])
    }
  }
  return url.href
}

function referrerOrigin() {
  try {
    const from = new URL(document.referrer)
    return ["https:", "http:"].includes(from.protocol) ? from.origin + "/" : ""
  } catch { return "" }
}

type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number }
declare global {
  interface Window { ym?: Metrika }
}

function startCounter() {
  if (!window.ym) {
    const ym: Metrika = (...args) => { ym.a?.push(args) }
    ym.a = []
    ym.l = Date.now()
    window.ym = ym
  }
  window.ym(counter, "init", {
    defer: true,
    clickmap: false,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false,
  })
  if (!document.getElementById("yandex-metrika-script")) {
    const script = document.createElement("script")
    script.id = "yandex-metrika-script"
    script.async = true
    script.referrerPolicy = "origin"
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`
    document.head.append(script)
  }
}

// In memory only. Access resolution can finish after the first route or club_open.
const emptyReasons = ["filters", "format", "typo", "unmatched"] as const
export type EmptyReason = typeof emptyReasons[number]

type Command = ["hit", string, { title: string; referer: string }] |
  ["reachGoal", string, ({ catalog_id: string } | { empty_reason: EmptyReason })?]
const pending: Command[] = []
let enabled: boolean | undefined
let started = false
let previous: string | undefined

function quietTab() {
  if (window.location.hostname !== "lystoria.ru" || window.navigator.webdriver) return true
  try { if (window.sessionStorage.getItem(quietKey) === "1") return true } catch { /* disabled storage */ }
  return window.location.hash === "#lystoria-qa"
}

function silence(remember: boolean) {
  enabled = false
  pending.length = 0
  if (started) window.ym?.(counter, "trackLinks", false)
  if (remember) {
    try { window.sessionStorage.setItem(quietKey, "1") } catch { /* still muted in memory */ }
  }
}

function send(command: Command) {
  if (enabled === undefined) {
    // A child effect can run before the layout records the initial page.
    if (command[0] === "hit" && !pending.some(item => item[0] === "hit")) pending.unshift(command)
    else if (pending.length < 50) pending.push(command)
  } else if (enabled) {
    window.ym?.(counter, ...command)
  }
}

export function recordStoryPage(path: string, allowed: boolean | undefined | "unavailable") {
  try {
    if (enabled === false) return
    if (quietTab() || allowed === false) return silence(true)
    if (allowed === "unavailable") return silence(false)
    const last = previous
    previous = path
    if (!isPublicPage(path)) {
      pending.length = 0
      if (started) window.ym?.(counter, "trackLinks", false)
      return
    }

    if (last !== path) {
      const url = last === undefined ? landingUrl(path) : window.location.origin + path
      const referer = last === undefined ? referrerOrigin()
        : window.location.origin + (isPublicPage(last) ? last : "/")
      if (started && last && !isPublicPage(last)) window.ym?.(counter, "trackLinks", true)
      send(["hit", url, { title: document.title, referer }])
    }

    if (allowed && !started) {
      startCounter()
      started = true
      enabled = true
      for (const command of pending.splice(0)) send(command)
    }
  } catch { /* Analytics must not interfere with navigation. */ }
}

// Never forward the search field, the URL, an answer, or a private note.
export function trackStory(event: StoryEvent, detail?: string) {
  if (typeof window === "undefined" || !isPublicPage(window.location.pathname)) return
  try {
    if (enabled === false) return
    if (quietTab()) return silence(true)
    const id = "lystoria_" + event
    if (event === "catalog_interest" && detail && /^soon-[a-z0-9-]{1,40}$/.test(detail)) {
      send(["reachGoal", id, { catalog_id: detail }])
    } else if (event === "catalog_empty") {
      const reason = emptyReasons.find(item => item === detail)
      if (reason) send(["reachGoal", id, { empty_reason: reason }])
    } else send(["reachGoal", id])
  } catch { /* optional analytics */ }
}

export { counter as STORY_COUNTER }
