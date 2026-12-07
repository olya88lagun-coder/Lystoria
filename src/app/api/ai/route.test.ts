import { beforeEach, expect, it, vi } from "vitest"
import { POST } from "./route"
import { discussionMessages } from "@/lib/discussion-target"

const mocks = vi.hoisted(() => ({ guard: vi.fn(), run: vi.fn(), loadBookmark: vi.fn() }))
vi.mock("@/lib/api-guard", () => ({
  guardJsonPost: (...args: unknown[]) => mocks.guard(...args),
  guardJsonPostAllowGuest: (...args: unknown[]) => mocks.guard(...args),
  isGuardResponse: () => false,
}))
vi.mock("@/lib/progress-server", () => ({
  loadServerBookmark: (...args: unknown[]) => mocks.loadBookmark(...args),
  normalizeBookmarkForWork: (id: string, bookmark: { kind: string; index: number }) => id === "nineteen-eighty-four" && bookmark?.kind === "chapter" && bookmark.index > 0 && bookmark.index <= 25 ? { ...bookmark, label: `Глава ${bookmark.index}` } : null,
}))
vi.mock("@/lib/access-server", () => ({ loadWorldGrants: async () => ({}) }))
vi.mock("@/lib/ai/gateway", () => ({ runAi: (...args: unknown[]) => mocks.run(...args) }))
beforeEach(() => {
  vi.clearAllMocks()
  mocks.guard.mockResolvedValue({ mode: "verified", identity: { sub: "test", stage: "preview" }, body: { feature: "companion", workId: "master-and-margarita", message: "Почему?", bookmark: { kind: "chapter", index: 1 } } })
  mocks.loadBookmark.mockResolvedValue({ kind: "chapter", index: 19, label: "Глава 19" })
  mocks.run.mockResolvedValue({ reply: "Ответ до главы 19", mode: "local" })
})

it("allows only prepared guest answers for the free Orwell book without loading or saving a shared identity", async () => {
  mocks.guard.mockResolvedValue({ mode: "guest", identity: null, body: { feature: "companion", workId: "nineteen-eighty-four", message: "Почему дневник важен?", bookmark: { kind: "chapter", index: 1 } } })
  const response = await POST(new Request("http://localhost/api/ai", { method: "POST" }))
  expect(response.status).toBe(200)
  expect(mocks.loadBookmark).not.toHaveBeenCalled()
  expect(mocks.run).toHaveBeenCalledWith(expect.objectContaining({ preparedOnly: true, bookmark: { kind: "chapter", index: 1, label: "Глава 1" } }))
})
it("rejects a guest request for a closed world and an invalid or absent guest boundary", async () => {
  for (const body of [
    { workId: "the-prestige", bookmark: { kind: "chapter", index: 1 } },
    { workId: "nineteen-eighty-four", bookmark: { kind: "chapter", index: 0 } },
    { workId: "nineteen-eighty-four" },
  ]) {
    mocks.guard.mockResolvedValue({ mode: "guest", identity: null, body: { ...body, feature: "companion", message: "Почему?" } })
    const response = await POST(new Request("http://localhost/api/ai", { method: "POST" }))
    expect(response.status).toBeGreaterThanOrEqual(400)
    expect(mocks.run).not.toHaveBeenCalled()
  }
})

it("returns the authoritative answer boundary so a later reply cannot be tagged with an earlier sync", async () => {
  const result = await POST(new Request("http://localhost/api/ai", { method: "POST" }))
  const data = await result.json()
  expect(data.bookmark).toEqual({ kind: "chapter", index: 19, label: "Глава 19" })
  const saved = { id: "reply", workId: "master-and-margarita", feature: "companion" as const, role: "assistant" as const, content: data.reply, bookmark: data.bookmark, createdAt: "2026-12-04" }
  expect(discussionMessages([saved], saved.workId, "companion", { kind: "chapter", index: 1, label: "Глава 1" })).toEqual([])
})
