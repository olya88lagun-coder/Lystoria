import { afterEach, describe, expect, it, vi } from "vitest"
import { syncWorldAccess } from "@/lib/sync-access"

describe("syncWorldAccess", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("does not invent owned grants on unauthorized", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        })
      )
    )
    const snapshot = await syncWorldAccess()
    expect(snapshot.status).toBe("unauthorized")
    expect(snapshot.grants).toEqual({})
    expect(snapshot.error).toMatch(/войдите|email/i)
  })

  it("keeps server grants when access sync succeeds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            grants: {
              "little-prince": {
                access: "owned",
                source: "personal-beta",
              },
            },
            plans: [],
            waitlist: [],
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          }
        )
      )
    )
    const snapshot = await syncWorldAccess()
    expect(snapshot.status).toBe("ok")
    expect(snapshot.grants["little-prince"]?.access).toBe("owned")
  })

  it("keeps guest mode distinct from signed-in access to the same free world", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ guest: true, grants: {} })))
    expect(await syncWorldAccess()).toMatchObject({ status: "ok", guest: true })
  })

  it.each([true, false, undefined])("requires explicit server permission for analytics (%s)", async allowAnalytics => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ allowAnalytics, grants: {} })))
    expect((await syncWorldAccess()).allowAnalytics).toBe(allowAnalytics === true)
  })

  it("locks worlds when the access request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ error: "boom" }), {
          status: 500,
          headers: { "content-type": "application/json" },
        })
      )
    )
    const snapshot = await syncWorldAccess()
    expect(snapshot.status).toBe("error")
    expect(Object.keys(snapshot.grants)).toHaveLength(0)
  })
})
