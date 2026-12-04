import { expect, it, vi } from "vitest"
import { POST } from "./route"
import { discussionMessages } from "@/lib/discussion-target"

vi.mock("@/lib/api-guard", () => ({
  guardJsonPost: async () => ({ identity: { sub: "test", stage: "preview" }, body: { feature: "companion", workId: "master-and-margarita", message: "Почему?" } }),
  isGuardResponse: () => false,
}))
vi.mock("@/lib/progress-server", () => ({
  loadServerBookmark: async () => ({ kind: "chapter", index: 19, label: "Глава 19" }),
}))
vi.mock("@/lib/access-server", () => ({ loadWorldGrants: async () => ({}) }))
vi.mock("@/lib/ai/gateway", () => ({ runAi: async () => ({ reply: "Ответ до главы 19", mode: "local" }) }))

it("returns the authoritative answer boundary so a later reply cannot be tagged with an earlier sync", async () => {
  const result = await POST(new Request("http://localhost/api/ai", { method: "POST" }))
  const data = await result.json()
  expect(data.bookmark).toEqual({ kind: "chapter", index: 19, label: "Глава 19" })
  const saved = { id: "reply", workId: "master-and-margarita", feature: "companion" as const, role: "assistant" as const, content: data.reply, bookmark: data.bookmark, createdAt: "2026-12-04" }
  expect(discussionMessages([saved], saved.workId, "companion", { kind: "chapter", index: 1, label: "Глава 1" })).toEqual([])
})
