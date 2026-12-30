import { NextResponse } from "next/server"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { isLibraryOwner } from "@/lib/library-owner"
import { loadServerBookmark } from "@/lib/progress-server"
import { canOpenPrestigeAnalysis } from "@/lib/prestige-workspace"
import { prestigeRounds } from "@/lib/prestige-duo-rounds"
import { duoPurchase } from "@/lib/prestige-duo-payment"
import type { DuoAccess } from "@/lib/prestige-duo"

const send = (value: DuoAccess, status = 200, test = false) =>
  NextResponse.json(test ? { ...value, test: true } : value, { status, headers: { "Cache-Control": "private, no-store" } })

export async function POST(request: Request) {
  const guarded = await guardJsonPostAllowGuest<{ action?: string; test?: boolean }>(request, "checkout")
  if (isGuardResponse(guarded)) return guarded
  const { body, identity } = guarded
  if (body?.action !== "status" && body?.action !== "buy") return send({ state: "offline" }, 400)
  if (!identity || identity.simulated || !identity.emailVerified) {
    return send({ state: "guest", salesClosed: process.env.LYSTORIA_DUO_MODE !== "live" })
  }
  try {
    const mark = await loadServerBookmark(identity.sub, "the-prestige", identity.stage)
    if (!mark || !canOpenPrestigeAnalysis(mark)) return send({ state: "unfinished" })
    const test = process.env.LYSTORIA_DUO_MODE === "test"
    const tester = process.env.LYSTORIA_DUO_TEST_EMAIL?.trim().toLowerCase()
    const owner = isLibraryOwner(identity.email)
    const testing = test && owner && identity.stage === "production" && !!tester &&
      identity.email?.trim().toLowerCase() === tester
    // Only an explicitly enrolled owner takes the test checkout path.
    if (!testing && owner) return send({ state: "open", rounds: prestigeRounds })
    if (identity.stage !== "production" || (test && !testing)) return send({ state: "offline" })
    if (body.action === "buy" && (request.headers.get("origin") !== "https://lystoria.ru" ||
        body.test !== test)) {
      return send({ state: "offline" }, 403)
    }
    const result = await duoPurchase(identity.sub, body.action === "buy")
    if (result.state === "open") return send({ state: "open", rounds: prestigeRounds }, 200, test)
    return send(result, 200, test && result.state !== "offline")
  } catch {
    return send({ state: "offline" }, 503)
  }
}
