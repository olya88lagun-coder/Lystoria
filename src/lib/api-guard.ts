import { NextResponse } from "next/server"
import {
  BodyTooLargeError,
  clientKeyFromRequest,
  consumeRateLimitShared,
  readLimitedJsonBody,
  type RateLimitConfig,
} from "@/lib/http-limits"
import { resolveViewer, type AppIdentity } from "@/lib/auth/viewer"

export type ApiRoutePolicy = {
  /** Stable id used in rate-limit buckets (`route:<id>:user:...`). */
  id: string
  maxBodyBytes: number
  rateLimit: RateLimitConfig
  rateLimitMessage: string
}

/** Canonical policies — every mutating API route must pick one of these. */
export const API_ROUTE_POLICIES = {
  ai: {
    id: "ai",
    maxBodyBytes: 48_000,
    rateLimit: { windowMs: 60_000, maxRequests: 20 },
    rateLimitMessage:
      "Слишком много запросов к собеседнику. Подождите немного.",
  },
  progress: {
    id: "progress",
    maxBodyBytes: 8_000,
    rateLimit: { windowMs: 60_000, maxRequests: 60 },
    rateLimitMessage:
      "Слишком много сохранений закладки. Подождите немного.",
  },
  access: {
    id: "access",
    maxBodyBytes: 2_000,
    rateLimit: { windowMs: 60_000, maxRequests: 30 },
    rateLimitMessage:
      "Слишком много запросов к каталогу доступа. Подождите немного.",
  },
  checkout: {
    id: "checkout",
    maxBodyBytes: 4_000,
    rateLimit: { windowMs: 60_000, maxRequests: 12 },
    rateLimitMessage:
      "Слишком много попыток оплаты. Подождите немного.",
  },
  world: {
    id: "world",
    maxBodyBytes: 8_000,
    rateLimit: { windowMs: 60_000, maxRequests: 60 },
    rateLimitMessage:
      "Слишком много запросов к миру. Подождите немного.",
  },
  media: {
    id: "media",
    maxBodyBytes: 0,
    rateLimit: { windowMs: 60_000, maxRequests: 600 },
    rateLimitMessage:
      "Слишком много запросов к изображениям. Подождите немного.",
  },
  auth: {
    id: "auth",
    maxBodyBytes: 4_000,
    rateLimit: { windowMs: 60_000, maxRequests: 20 },
    rateLimitMessage: "Слишком много попыток входа. Подождите немного.",
  },
} as const satisfies Record<string, ApiRoutePolicy>

export type ApiRouteId = keyof typeof API_ROUTE_POLICIES

export type GuardedJsonPost<T> = {
  identity: AppIdentity
  body: T
  policy: ApiRoutePolicy
}

export type GuardedJsonPostAllowGuest<T> =
  | {
      mode: "verified"
      identity: AppIdentity
      body: T
      policy: ApiRoutePolicy
    }
  | {
      mode: "guest"
      identity: null
      body: T
      policy: ApiRoutePolicy
    }

async function rateLimitOrReject(
  request: Request,
  policy: ApiRoutePolicy,
  viewerKey: string
): Promise<Response | null> {
  const rateKey = `${policy.id}:${clientKeyFromRequest(request, viewerKey)}`
  const rate = await consumeRateLimitShared(
    rateKey,
    Date.now(),
    policy.rateLimit
  )
  if (!rate.ok) {
    return NextResponse.json(
      {
        error: policy.rateLimitMessage,
        retryAfterSec: rate.retryAfterSec,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    )
  }
  return null
}

async function readBodyOrReject<T>(
  request: Request,
  policy: ApiRoutePolicy
): Promise<T | Response> {
  try {
    return await readLimitedJsonBody<T>(request, policy.maxBodyBytes)
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return NextResponse.json(
        {
          error: `Тело запроса слишком большое (максимум ${policy.maxBodyBytes} байт).`,
        },
        { status: 413 }
      )
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Некорректный JSON в теле запроса" },
        { status: 400 }
      )
    }
    throw error
  }
}

/**
 * Shared entry for mutating API routes:
 * identity → rate limit → bounded JSON body.
 */
export async function guardJsonPost<T>(
  request: Request,
  routeId: ApiRouteId
): Promise<GuardedJsonPost<T> | Response> {
  const policy = API_ROUTE_POLICIES[routeId]
  if (!policy) {
    return NextResponse.json(
      { error: "Неизвестный маршрут API" },
      { status: 500 }
    )
  }

  const identity = await resolveViewer(request)
  if (!identity) {
    return NextResponse.json(
      { error: "Нужен вход. Войдите по email на сайте." },
      { status: 401 }
    )
  }

  const limited = await rateLimitOrReject(request, policy, identity.sub)
  if (limited) return limited

  const body = await readBodyOrReject<T>(request, policy)
  if (body instanceof Response) return body
  return { identity, body, policy }
}

/**
 * Like guardJsonPost, but anonymous public visitors may continue as guests.
 */
export async function guardJsonPostAllowGuest<T>(
  request: Request,
  routeId: ApiRouteId
): Promise<GuardedJsonPostAllowGuest<T> | Response> {
  const policy = API_ROUTE_POLICIES[routeId]
  if (!policy) {
    return NextResponse.json(
      { error: "Неизвестный маршрут API" },
      { status: 500 }
    )
  }

  const identity = await resolveViewer(request)
  if (identity) {
    const limited = await rateLimitOrReject(request, policy, identity.sub)
    if (limited) return limited
    const body = await readBodyOrReject<T>(request, policy)
    if (body instanceof Response) return body
    return { mode: "verified", identity, body, policy }
  }

  const limited = await rateLimitOrReject(request, policy, "guest")
  if (limited) return limited
  const body = await readBodyOrReject<T>(request, policy)
  if (body instanceof Response) return body
  return { mode: "guest", identity: null, body, policy }
}

export function isGuardResponse<T>(
  value: GuardedJsonPost<T> | GuardedJsonPostAllowGuest<T> | Response
): value is Response {
  return value instanceof Response
}
