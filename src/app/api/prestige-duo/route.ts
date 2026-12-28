import { NextResponse } from "next/server"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { isLibraryOwner } from "@/lib/library-owner"
import { loadServerBookmark } from "@/lib/progress-server"
import { canOpenPrestigeAnalysis } from "@/lib/prestige-workspace"
import { prestigeRounds } from "@/lib/prestige-duo-rounds"
import { duoPurchase } from "@/lib/prestige-duo-payment"
import type { DuoAccess } from "@/lib/prestige-duo"

const send = (value: DuoAccess, status = 200) =>
  NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } })

export async function POST(request: Request) {
  const guarded = await guardJsonPostAllowGuest<{ action?: string; test?: boolean }>(request, "checkout")
  if (isGuardResponse(guarded)) return guarded
  const { body, identity } = guarded
  if (body?.action !== "status" && body?.action !== "buy") return send({ state: "offline" }, 400)
  if (!identity || identity.simulated || !identity.emailVerified) return send({ state: "guest" })
  try {
    const mark = await loadServerBookmark(identity.sub, "the-prestige", identity.stage)
    if (!mark || !canOpenPrestigeAnalysis(mark)) return send({ state: "unfinished" })
    const open = () => send({ state: "open", rounds: prestigeRounds })
    if (isLibraryOwner(identity.email)) return open()
    if (identity.stage !== "production") return send({ state: "offline" })
    if (body.action === "buy" && (request.headers.get("origin") !== "https://lystoria.ru" ||
        body.test !== (process.env.LYSTORIA_DUO_MODE === "test"))) {
      return send({ state: "offline" }, 403)
    }
    const result = await duoPurchase(identity.sub, body.action === "buy")
    if (result.state === "open") return open()
    if (process.env.LYSTORIA_DUO_MODE === "test" && result.state !== "offline") {
      return NextResponse.json({ ...result, test: true }, { headers: { "Cache-Control": "private, no-store" } })
    }
    return result.state === "redirect" ? send(result) : send({ state: result.state })
  } catch {
    return send({ state: "offline" }, 503)
  }
}
