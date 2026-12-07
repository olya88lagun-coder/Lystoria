import { NextResponse } from "next/server"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"
import { resolveViewer } from "@/lib/auth/viewer"
import {
  clientKeyFromRequest,
  consumeRateLimitShared,
} from "@/lib/http-limits"

export async function GET(request: Request) {
  const policy = API_ROUTE_POLICIES.auth
  const rate = await consumeRateLimitShared(
    `${policy.id}:me:${clientKeyFromRequest(request, "guest")}`,
    Date.now(),
    policy.rateLimit
  )
  if (!rate.ok) {
    return NextResponse.json(
      { error: policy.rateLimitMessage, retryAfterSec: rate.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    )
  }

  const identity = await resolveViewer(request)
  if (!identity) {
    return NextResponse.json(
      { authenticated: false },
      { headers: { "cache-control": "private, no-store" } }
    )
  }
  return NextResponse.json(
    {
      authenticated: true,
      email: identity.email,
      source: identity.source,
    },
    { headers: { "cache-control": "private, no-store" } }
  )
}
