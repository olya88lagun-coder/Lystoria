import { NextResponse } from "next/server"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"
import {
  SESSION_COOKIE,
  clearSessionCookie,
  readSessionCookieToken,
  revokeEmailSession,
  sessionCookieOptions,
} from "@/lib/auth/session"
import {
  clientKeyFromRequest,
  consumeRateLimitShared,
} from "@/lib/http-limits"

export async function POST(request: Request) {
  const policy = API_ROUTE_POLICIES.auth
  const rate = await consumeRateLimitShared(
    `${policy.id}:logout:${clientKeyFromRequest(request, "guest")}`,
    Date.now(),
    policy.rateLimit
  )
  if (!rate.ok) {
    return NextResponse.json(
      { error: policy.rateLimitMessage, retryAfterSec: rate.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    )
  }

  const token = await readSessionCookieToken().catch(() => undefined)
  await revokeEmailSession(token)
  await clearSessionCookie().catch(() => undefined)
  const response = NextResponse.json(
    { ok: true },
    { headers: { "cache-control": "private, no-store" } }
  )
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0))
  return response
}
