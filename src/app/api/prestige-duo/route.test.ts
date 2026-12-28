import { afterEach, expect, it, vi } from "vitest"
import { POST } from "./route"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"

const mock = vi.hoisted(() => ({ guard: vi.fn(), mark: vi.fn(), buy: vi.fn(), owner: vi.fn() }))
vi.mock("@/lib/api-guard", () => ({ guardJsonPostAllowGuest: mock.guard, isGuardResponse: (v: unknown) => v instanceof Response }))
vi.mock("@/lib/progress-server", () => ({ loadServerBookmark: mock.mark }))
vi.mock("@/lib/library-owner", () => ({ isLibraryOwner: mock.owner }))
vi.mock("@/lib/prestige-duo-payment", () => ({ duoPurchase: mock.buy }))

const viewer = { sub: "person", stage: "production", simulated: false, emailVerified: true }
async function call(identity: unknown, action = "status", origin = "https://lystoria.ru") {
  mock.guard.mockResolvedValue({ identity, body: { action, test: false, paid: true, bookmark: prestigeCompletedBookmark() } })
  const res = await POST(new Request("https://lystoria.ru/api/prestige-duo", { method: "POST", headers: { origin } }))
  expect(res.headers.get("cache-control")).toContain("no-store")
  return res.json()
}
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs() })

it("never returns the paid deck for guests, simulated identities or client completion alone", async () => {
  expect(await call(null)).toEqual({ state: "guest" })
  expect(await call({ ...viewer, simulated: true })).toEqual({ state: "guest" })
  expect(await call({ ...viewer, emailVerified: false })).toEqual({ state: "guest" })
  expect(await call(viewer)).toEqual({ state: "unfinished" })
  expect(mock.buy).not.toHaveBeenCalled()
})
it("lets the verified owner play after watching and never charges them", async () => {
  mock.mark.mockResolvedValue(prestigeCompletedBookmark())
  mock.owner.mockReturnValue(true)
  expect((await call(viewer, "buy")).rounds).toHaveLength(7)
  expect(mock.buy).not.toHaveBeenCalled()
})
it("only sends rounds on server-confirmed access and rejects cross-origin purchase", async () => {
  vi.stubEnv("LYSTORIA_DUO_MODE", "live")
  mock.mark.mockResolvedValue(prestigeCompletedBookmark())
  expect(await call(viewer,"buy","https://example.org")).toEqual({ state: "offline" })
  expect(mock.buy).not.toHaveBeenCalled()
  mock.buy.mockResolvedValueOnce({ state: "pending" }).mockResolvedValueOnce({ state: "open" })
  expect(await call(viewer, "buy")).toEqual({ state: "pending" })
  expect(mock.buy).toHaveBeenCalledWith("person", true)
  expect((await call(viewer)).rounds).toHaveLength(7)
  expect(mock.buy).toHaveBeenLastCalledWith("person", false)
})
