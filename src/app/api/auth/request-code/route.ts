import { NextResponse } from "next/server"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"
import { normalizeEmail } from "@/lib/auth/email"
import { sendLoginCodeEmail } from "@/lib/auth/mail"
import { issueLoginCode } from "@/lib/auth/otp"
import {
  BodyTooLargeError,
  clientKeyFromRequest,
  consumeRateLimitShared,
  readLimitedJsonBody,
} from "@/lib/http-limits"

type Body = { email?: string }

export async function POST(request: Request) {
  const policy = API_ROUTE_POLICIES.auth
  const rate = await consumeRateLimitShared(
    `${policy.id}:request:${clientKeyFromRequest(request, "guest")}`,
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
  if (!email) {
    return NextResponse.json({ error: "Укажите корректный email." }, { status: 400 })
  }

  const issued = await issueLoginCode(email)
  if (!issued.ok) {
    return NextResponse.json(
      { error: issued.error, retryAfterSec: issued.retryAfterSec },
      {
        status: 429,
        headers: issued.retryAfterSec
          ? { "Retry-After": String(issued.retryAfterSec) }
          : undefined,
      }
    )
  }

  const sent = await sendLoginCodeEmail(email, issued.code)
  if (!sent.ok) {
    return NextResponse.json({ error: sent.error }, { status: 503 })
  }

  return NextResponse.json(
    {
      ok: true,
      email,
      delivered: sent.delivered,
      // Dev-only convenience: never expose codes when Resend is configured.
      ...(sent.delivered === "dev-log" ? { devCode: issued.code } : {}),
    },
    { headers: { "cache-control": "private, no-store" } }
  )
}
