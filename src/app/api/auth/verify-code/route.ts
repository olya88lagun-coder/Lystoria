import { NextResponse } from "next/server"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"
import { normalizeEmail } from "@/lib/auth/email"
import { verifyLoginCode } from "@/lib/auth/otp"
import {
  SESSION_COOKIE,
  createEmailSession,
  sessionCookieOptions,
} from "@/lib/auth/session"
import {
  BodyTooLargeError,
  clientKeyFromRequest,
  consumeRateLimitShared,
  readLimitedJsonBody,
} from "@/lib/http-limits"

type Body = { email?: string; code?: string }

export async function POST(request: Request) {
  const policy = API_ROUTE_POLICIES.auth
  const rate = await consumeRateLimitShared(
    `${policy.id}:verify:${clientKeyFromRequest(request, "guest")}`,
    Date.now(),
    policy.rateLimit
  )
  if (!rate.ok) {
    return NextResponse.json(
      { error: policy.rateLimitMessage, retryAfterSec: rate.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    )
  }

  let body: Body
  try {
    body = await readLimitedJsonBody<Body>(request, policy.maxBodyBytes)
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return NextResponse.json({ error: "Слишком большое тело запроса" }, { status: 413 })
    }
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 })
  }

  const email = normalizeEmail(body.email)
  const code = typeof body.code === "string" ? body.code : ""
  if (!email) {
    return NextResponse.json({ error: "Укажите корректный email." }, { status: 400 })
  }

  const verified = await verifyLoginCode(email, code)
  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: 400 })
  }

  const { token, session } = await createEmailSession(email)
  const response = NextResponse.json(
    { ok: true, email: session.email },
    { headers: { "cache-control": "private, no-store" } }
  )
  response.cookies.set(
    SESSION_COOKIE,
    token,
    sessionCookieOptions(30 * 24 * 60 * 60)
  )
  return response
}
