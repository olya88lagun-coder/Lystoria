import { afterEach, expect, it, vi } from "vitest"
import { POST } from "./route"
import { prestigeCompletedBookmark } from "@/lib/prestige-workspace"

const mock = vi.hoisted(() => ({ guard: vi.fn(), mark: vi.fn(), buy: vi.fn(), owner: vi.fn() }))
vi.mock("@/lib/api-guard", () => ({ guardJsonPostAllowGuest: mock.guard, isGuardResponse: (v: unknown) => v instanceof Response }))
vi.mock("@/lib/progress-server", () => ({ loadServerBookmark: mock.mark }))
vi.mock("@/lib/library-owner", () => ({ isLibraryOwner: mock.owner }))
vi.mock("@/lib/prestige-duo-payment", () => ({ duoPurchase: mock.buy }))

const viewer = { sub: "person", stage: "production", simulated: false, emailVerified: true }
async function call(identity: unknown, action = "status", origin = "https://lystoria.ru", test = false) {
  mock.guard.mockResolvedValue({ identity, body: { action, test, email: "tester@example.org", paid: true, bookmark: prestigeCompletedBookmark() } })
  const res = await POST(new Request("https://lystoria.ru/api/prestige-duo", { method: "POST", headers: { origin } }))
  expect(res.headers.get("cache-control")).toContain("no-store")
  return res.json()
}
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs() })

it("never returns the paid deck for guests, simulated identities or client completion alone", async () => {
  vi.stubEnv("LYSTORIA_DUO_MODE", "off")
  expect(await call(null)).toEqual({ state: "guest", salesClosed: true })
  expect(await call({ ...viewer, simulated: true })).toEqual({ state: "guest", salesClosed: true })
  expect(await call({ ...viewer, emailVerified: false })).toEqual({ state: "guest", salesClosed: true })
  expect(await call(viewer)).toEqual({ state: "unfinished" })
  expect(mock.buy).not.toHaveBeenCalled()
})
it("shows guests only public sale availability and never starts a guest order", async () => {
  for (const mode of ["off", "paused", "test", "live"]) {
    vi.stubEnv("LYSTORIA_DUO_MODE", mode)
    const expected = { state: "guest", salesClosed: mode !== "live" }
    expect(await call(null)).toEqual(expected)
    expect(await call(null, "buy")).toEqual(expected)
  }
  expect(mock.buy).not.toHaveBeenCalled()
  expect(mock.mark).not.toHaveBeenCalled()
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

const tester = { ...viewer, email: "tester@example.org" }
function testStore() {
  vi.stubEnv("LYSTORIA_DUO_MODE", "test")
  vi.stubEnv("LYSTORIA_DUO_TEST_EMAIL", " Tester@example.org ")
  mock.mark.mockResolvedValue(prestigeCompletedBookmark())
}

it("keeps test checkout private even when the request claims the allowed email", async () => {
  testStore()
  mock.owner.mockReturnValue(false)
  expect(await call(tester)).toEqual({ state: "offline" })
  expect(await call(tester, "buy", undefined, true)).toEqual({ state: "offline" })
  for (const other of [viewer, { ...viewer, email: "another@example.org" }, { ...tester, stage: "preview" }]) {
    expect(await call(other)).toEqual({ state: "offline" })
    expect(await call(other, "buy", undefined, true)).toEqual({ state: "offline" })
  }
  expect(await call({ ...tester, emailVerified: false })).toEqual({ state: "guest", salesClosed: true })
  vi.stubEnv("LYSTORIA_DUO_TEST_EMAIL", " ")
  expect(await call(tester)).toEqual({ state: "offline" })
  expect(mock.buy).not.toHaveBeenCalled()
})

it("requires an explicit test purchase and labels the verified return without trusting the client", async () => {
  testStore()
  mock.owner.mockReturnValue(true)
  expect(await call(tester, "buy")).toEqual({ state: "offline" })
  expect(await call(tester, "buy", "https://example.org", true)).toEqual({ state: "offline" })
  expect(mock.buy).not.toHaveBeenCalled()
  mock.buy.mockResolvedValueOnce({ state: "available" })
    .mockResolvedValueOnce({ state: "redirect", url: "https://yoomoney.ru/pay" })
    .mockResolvedValueOnce({ state: "pending" })
    .mockResolvedValueOnce({ state: "open" })
  expect(await call(tester)).toEqual({ state: "available", test: true })
  expect(await call(tester, "buy", undefined, true)).toEqual({ state: "redirect", url: "https://yoomoney.ru/pay", test: true })
  expect(mock.buy).toHaveBeenLastCalledWith(viewer.sub, true)
  expect(await call(tester)).toEqual({ state: "pending", test: true })
  const result = await call(tester)
  expect(result.test).toBe(true)
  expect(result.rounds).toHaveLength(7)
  expect(mock.buy).toHaveBeenLastCalledWith(viewer.sub, false)
})

it("keeps owner privileges unless explicitly enrolled in test mode, never charging the owner live", async () => {
  testStore()
  mock.owner.mockReturnValue(true)
  const owner = { ...viewer, email: "owner@example.org" }
  expect((await call(owner)).rounds).toHaveLength(7)
  expect(mock.buy).not.toHaveBeenCalled()
  vi.stubEnv("LYSTORIA_DUO_TEST_EMAIL", owner.email)
  mock.buy.mockResolvedValue({ state: "available" })
  expect(await call(owner)).toEqual({ state: "available", test: true })
  for (const mode of ["off", "live"]) {
    vi.stubEnv("LYSTORIA_DUO_MODE", mode)
    expect((await call(owner, "buy", undefined, true)).rounds).toHaveLength(7)
    expect((await call(owner, "buy")).rounds).toHaveLength(7)
  }
  expect(mock.buy).toHaveBeenCalledExactlyOnceWith(viewer.sub, false)
})
