import { it, expect, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { foxDeck, foxPicks, moods, type Mood, type PickFormat } from "@/lib/fox-picks"
import { catalogEntries } from "@/lib/catalog"
import { defaultWorkProgress } from "@/lib/storage"
import { StoreProvider } from "@/lib/store"
import { HomeLanding } from "./home-landing"
import { playSoundscape } from "@/lib/room-rain"

it("provides one editorial invitation per published work and none from the waiting list", () => {
  const published = catalogEntries().filter(item => item.status === "live").map(item => item.workId).sort()
  expect(foxPicks.map(item => item.work.id).sort()).toEqual(published)
  expect(new Set(foxPicks.map(item => item.reason)).size).toBe(published.length)
  for (const item of foxPicks) {
    expect(item.work.coverSrc).toBeTruthy()
    expect(item.reason.length).toBeGreaterThan(40)
  }
})

it("has a unique set of suggestions for every mood and format", () => {
  for (const mood of Object.keys(moods) as Mood[]) {
    for (const format of ["any", "book", "film", "series"] as PickFormat[]) {
      const deck = foxDeck(mood, format, {})
      expect(deck.length).toBeGreaterThan(0)
      expect(new Set(deck.map(pick => pick.work.id)).size).toBe(deck.length)
      if (format === "any") expect(new Set(deck.map(pick => pick.work.title)).size).toBe(deck.length)
      expect(deck.every(item => item.mood === mood && (format === "any" || item.work.kind === format))).toBe(true)
    }
  }
})

it("keeps both adaptations available through format filters and ranks before deduplicating", () => {
  const book = "harry-potter-book"
  const film = "harry-potter-film"
  const seen = { [book]: { ...defaultWorkProgress(book), status: "finished" as const } }
  const ids = (format: PickFormat) => foxDeck("warm", format, seen, () => .5).map(item => item.work.id)
  expect(ids("any")).toContain(film)
  expect(ids("any")).not.toContain(book)
  expect(ids("book")).toContain(book)
  expect(ids("film")).toContain(film)
})

it("moves active and finished stories behind fresh suggestions, without writing to the shelf", () => {
  const active = "little-prince"
  const finished = "jane-eyre"
  const saved = {
    [finished]: { ...defaultWorkProgress(finished), status: "finished" as const },
    [active]: { ...defaultWorkProgress(active), status: "in_progress" as const },
  }
  const before = JSON.stringify(saved)
  const ids = foxDeck("warm", "book", saved, () => .5).map(item => item.work.id)
  expect(ids.slice(-2)).toEqual([active, finished])
  expect(JSON.stringify(saved)).toBe(before)
})

it("renders an accessible, silent room while retaining the guest routes", () => {
  const html = renderToStaticMarkup(<StoreProvider><HomeLanding /></StoreProvider>)
  expect(html).toContain('aria-label="Звук дождя" aria-pressed="false"')
  expect(html).toContain('data-moving="false"')
  expect(html).toContain('aria-haspopup="dialog"')
  expect(html).toContain('aria-labelledby="pick-title"')
  expect(html).toContain('href="#example"')
  expect(html).toContain('href="/catalog"')
  expect(html).not.toContain("autoplay")
})

it.each(["rain", "wind", "waves", "rails", "clock", "fire", "hum", "space", "garden"] as const)(
  "fades out and releases the %s sound context on stop", sound => {
    vi.useFakeTimers()
    vi.stubGlobal("window", { setTimeout })
    try {
      const close = vi.fn(async () => {})
      const sources: { start: ReturnType<typeof vi.fn> }[] = []
      const node = () => ({
        connect: vi.fn().mockReturnThis(), start: vi.fn(),
        gain: { value: 1, linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() },
        frequency: { value: 0 },
      })
      const fake = {
        createGain: node, createOscillator: node, createBiquadFilter: node,
        createBufferSource: () => { const source = node(); sources.push(source); return source },
        createBuffer: () => ({ getChannelData: () => new Float32Array(64) }),
        close, currentTime: 0, sampleRate: 100, state: "running",
      }
      const stop = playSoundscape(fake as unknown as AudioContext, sound)
      if (sound === "rain") expect(sources).toHaveLength(2)
      else expect(sources.length).toBeGreaterThan(0)
      expect(sources.every(s => s.start.mock.calls.length === 1)).toBe(true)
      stop()
      vi.advanceTimersByTime(200)
      expect(close).toHaveBeenCalledOnce()
    } finally {
      vi.unstubAllGlobals()
      vi.useRealTimers()
    }
  },
)
