import { readFileSync } from "node:fs"
import { PGlite } from "@electric-sql/pglite"
import { expect, it, vi } from "vitest"
import { duoPurchase } from "./prestige-duo-payment"

const db = vi.hoisted(() => ({ sql: vi.fn() }))
vi.mock("@/lib/db", () => db)

it("reuses the same payment, isolates viewers, restores the purchase and retires refunds", async () => {
  const pg = new PGlite()
  try {
    await pg.exec(readFileSync("migrations/20261228_prestige_duo.sql", "utf8"))
    db.sql.mockImplementation(async (s: string, args: unknown[]) => (await pg.query(s,args)).rows)
    vi.stubEnv("DATABASE_URL","test-db")
    vi.stubEnv("LYSTORIA_DUO_MODE","live")
    vi.stubEnv("LYSTORIA_DUO_SECRET","live_example")
    vi.stubEnv("LYSTORIA_DUO_SHOP_ID","example")
    let metadata: Record<string,string> = {}
    let paid = false, refund = false
    const provider = vi.fn(async (_url: string, init: RequestInit) => {
      if (init.method === "POST") {
        const body = JSON.parse(String(init.body))
        metadata = body.metadata
        expect(metadata.order).toBe(new Headers(init.headers).get("Idempotence-Key"))
        expect(body.amount).toEqual({ value:"99.00", currency:"RUB" })
      }
      return Response.json({ id:"one", status: paid ? "succeeded" : "pending", paid, test:false,
        amount:{ value:"99.00", currency:"RUB" }, metadata, confirmation:{confirmation_url:"https://yoomoney.ru/pay"},
        refunded_amount: refund ? {value:"99.00"} : undefined })
    })
    vi.stubGlobal("fetch", provider)
    expect(await duoPurchase("a",false)).toEqual({ state:"available" })
    expect((await duoPurchase("a",true)).state).toBe("redirect")
    expect((await duoPurchase("a",true)).state).toBe("redirect")
    expect((await duoPurchase("b",false)).state).toBe("available")
    expect((await duoPurchase("a",false)).state).toBe("pending")
    paid = true
    expect((await duoPurchase("a",false)).state).toBe("open")
    expect((await duoPurchase("a",true)).state).toBe("open")
    expect(provider.mock.calls.filter(([,init]) => init.method === "POST")).toHaveLength(1)
    vi.stubEnv("LYSTORIA_DUO_MODE","test")
    vi.stubEnv("LYSTORIA_DUO_SECRET","test_example")
    expect((await duoPurchase("a",false)).state).toBe("available")
    vi.stubEnv("LYSTORIA_DUO_MODE","live")
    vi.stubEnv("LYSTORIA_DUO_SECRET","live_example")
    refund = true
    expect((await duoPurchase("a",false)).state).toBe("canceled")
    expect((await duoPurchase("a",false)).state).toBe("available")
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    await pg.close()
  }
},30000)

it.each([
  ["test", "live_example"],
  ["live", "test_example"],
  ["test", "unknown"],
  ["off", "test_example"],
])("blocks an unsafe store configuration in %s before creating an order", async (mode, secret) => {
  const provider = vi.fn()
  try {
    db.sql.mockClear()
    vi.stubGlobal("fetch", provider)
    vi.stubEnv("DATABASE_URL", "test-db")
    vi.stubEnv("LYSTORIA_DUO_MODE", mode)
    vi.stubEnv("LYSTORIA_DUO_SECRET", secret)
    vi.stubEnv("LYSTORIA_DUO_SHOP_ID", "example")
    expect(await duoPurchase("a", true)).toEqual({ state: "offline" })
    expect(db.sql).not.toHaveBeenCalled()
    expect(provider).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})
