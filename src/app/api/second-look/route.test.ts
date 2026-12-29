import { beforeEach, describe, expect, it, vi } from "vitest"
import { harryCompletedBookmark } from "@/lib/harry-potter-workspace"
import { potterBook, potterFilm } from "@/lib/second-look"
import { POST } from "./route"

const mocks = vi.hoisted(() => ({ viewer: vi.fn(), load: vi.fn(), grants: vi.fn() }))
vi.mock("@/lib/api-guard", () => ({
  guardJsonPostAllowGuest: mocks.viewer, isGuardResponse: (value: unknown) => value instanceof Response,
}))
vi.mock("@/lib/guest-access", () => ({ guestFreeGrants: mocks.grants, isGuestFreeWorld: () => true }))
vi.mock("@/lib/access-server", () => ({ loadWorldGrants: mocks.grants }))
vi.mock("@/lib/progress-server", () => ({
  loadServerBookmark: mocks.load, normalizeBookmarkForWork: (_: string, b: unknown) => b,
}))

const chapter = (index: number) => ({ kind: "chapter", index, label: "" })
const body = { mode: "meeting", bookId: potterBook, book: chapter(6), film: harryCompletedBookmark() }
const post = () => POST(new Request("https://lystoria.ru/api/second-look", { method: "POST" }))

describe("spoiler boundaries in /api/second-look", () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.grants.mockReturnValue({ [potterBook]: { access: "owned" }, [potterFilm]: { access: "owned" } })
  })

  it("returns just the requested scene, without the finale, for a guest", async () => {
    mocks.viewer.mockResolvedValue({ mode: "guest", identity: null, body })
    const res = await post()
    expect(res.headers.get("cache-control")).toContain("no-store")
    expect(await res.json()).toEqual([expect.objectContaining({ film: expect.any(String) })])
    expect(mocks.load).not.toHaveBeenCalled()
  })

  it("honours both server bookmarks even if local progress is later", async () => {
    mocks.viewer.mockResolvedValue({ mode: "verified", identity: { sub: "reader", stage: "preview" }, body })
    mocks.load.mockResolvedValueOnce(chapter(5)).mockResolvedValueOnce(body.film)
    expect((await post()).status).toBe(409)
    mocks.load.mockResolvedValueOnce(body.book).mockResolvedValueOnce(null)
    expect((await post()).status).toBe(409)
    mocks.load.mockResolvedValueOnce(body.book).mockResolvedValueOnce(body.film)
    expect((await post()).status).toBe(200)
    expect(mocks.load).toHaveBeenCalledWith("reader", potterFilm, "preview")
  })

  it("checks grants for both works before opening the comparison", async () => {
    mocks.viewer.mockResolvedValue({ mode: "guest", identity: null, body })
    mocks.grants.mockReturnValue({ [potterBook]: { access: "owned" } })
    expect((await post()).status).toBe(403)
  })

  it("does not open the book ending after only chapter six and the film", async () => {
    mocks.viewer.mockResolvedValue({ mode: "guest", identity: null, body: { ...body, mode: "finale" } })
    expect((await post()).status).toBe(409)
    mocks.viewer.mockResolvedValue({ mode: "guest", identity: null, body: { ...body, mode: "finale", book: chapter(17) } })
    const items = await (await post()).json()
    expect(items).toHaveLength(3)
    expect(items[0]).not.toHaveProperty("film")
  })
})
