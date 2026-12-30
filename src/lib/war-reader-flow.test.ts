import { expect, it, vi } from "vitest"
import type { Bookmark } from "./types"
import type { AiRequest } from "./ai/types"
import { warMark } from "./war-chapters"
import { warReading } from "./worlds/war-reading"
import { POST as progress } from "@/app/api/progress/route"
import { POST as world } from "@/app/api/world/route"
import { POST as chat } from "@/app/api/ai/route"

// Exercise the three route handlers and editorial replies together. No provider,
// real account, production data, session cookie or persistent storage in this test.
const db = vi.hoisted(() => new Map<string, Bookmark>())
vi.mock("@/lib/api-guard", () => ({
  guardJsonPostAllowGuest: async (req: Request) => ({
    mode: "authenticated", identity: { sub:"reader", stage:"preview" }, body: await req.json(),
  }),
  isGuardResponse: () => false,
}))
vi.mock("@/lib/progress-server", () => ({
  saveServerBookmark: async (user: string, work: string, mark: Bookmark, stage: string) => {
    db.set([user,work,stage].join("/"),mark)
    return mark
  },
  loadServerBookmark: async (user: string, work: string, stage: string) => db.get([user,work,stage].join("/")),
}))
vi.mock("@/lib/access-server", async () => {
  const { guestFreeGrants } = await import("./guest-access")
  return { loadWorldGrants: async () => guestFreeGrants() }
})
vi.mock("@/lib/ai/gateway", async importActual => {
  const real = await importActual<typeof import("./ai/gateway")>()
  return { ...real, runAi: (input: AiRequest) => real.runAi({ ...input, preparedOnly: true }) }
})

function request(n: number, message?: string, restore = false) {
  return new Request("https://example.com/api", {method: "POST",
    body: JSON.stringify({workId: "war-and-peace", bookmark: warMark(n), feature: "companion", message, restore})})
}

it("loads a signed-in reader's chapter for both the edition and the prepared conversation after moving back", async () => {
  db.clear()
  expect((await world(request(1))).status).toBe(409)
  for (const n of [27, 229, 3]) {
    const page = warReading(n)!
    expect((await progress(request(n))).status).toBe(200)
    expect(db.get("reader/war-and-peace/preview")).toEqual(warMark(n))
    const edition = await (await world(request(1))).json()
    expect(edition.warReading).toEqual(page)
    const answer = await (await chat(request(1, page.question))).json()
    expect(answer.bookmark).toEqual(warMark(n))
    expect(answer.mode).toBe("local")
    expect(answer.reply).toContain(page.line)
    expect(answer.reply).toContain(page.commentary)
    expect(answer.reply).not.toContain(warReading(361)!.commentary)
    expect(answer.reply).not.toContain(warReading(361)!.line)
    if (page.second) {
      const other = await (await chat(request(1, page.second.question))).json()
      expect(other.reply).toContain(page.second.line)
      expect(other.reply).toContain(page.second.commentary)
    }
  }
})

it("opens a clean browser at the account position and respects a deliberate return to zero", async () => {
  db.clear()
  const recover = async () => (await world(request(361, undefined, true))).json()
  expect((await recover()).warReading).toBeUndefined()
  expect(db.size).toBe(0)
  expect((await progress(request(229))).ok).toBe(true)
  expect((await recover()).warReading.chapter).toBe(229)
  expect((await progress(request(0))).ok).toBe(true)
  expect((await recover()).warReading).toBeUndefined()
  expect(db.get("reader/war-and-peace/preview")).toEqual(warMark(0))
})
