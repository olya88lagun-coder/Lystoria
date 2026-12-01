import { NextResponse } from "next/server"
import { requireIdentity } from "../../../../cursor/identity"
import { runAi } from "@/lib/ai/gateway"
import {
  AI_PAYLOAD_LIMITS,
  BodyTooLargeError,
  clientKeyFromRequest,
  consumeRateLimit,
  readLimitedJsonBody,
} from "@/lib/ai/rate-limit"
import type { AiFeature, AiHistoryMessage } from "@/lib/ai/types"
import { loadServerBookmark } from "@/lib/progress-server"

type AiBody = {
  feature?: AiFeature
  workId?: string
  message?: string
  history?: { role: "user" | "assistant"; content: string }[]
  userId?: string
}

function sanitizeHistory(
  history: AiBody["history"]
): AiHistoryMessage[] {
  if (!history?.length) return []
  return history
    .slice(-AI_PAYLOAD_LIMITS.maxHistoryItems)
    .filter(
      (item): item is { role: "user" | "assistant"; content: string } =>
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string"
    )
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, AI_PAYLOAD_LIMITS.maxHistoryItemChars),
    }))
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request)
  if (identity instanceof Response) return identity

  const rate = consumeRateLimit(clientKeyFromRequest(request, identity.sub))
  if (!rate.ok) {
    return NextResponse.json(
      {
        error: "Слишком много запросов к собеседнику. Подождите немного.",
        retryAfterSec: rate.retryAfterSec,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    )
  }

  try {
    const body = await readLimitedJsonBody<AiBody>(request)

    if (
      !body.workId ||
      !body.message?.trim() ||
      (body.feature !== "companion" && body.feature !== "explain")
    ) {
      return NextResponse.json(
        { error: "Нужны feature (companion|explain), workId и message" },
        { status: 400 }
      )
    }

    const message = body.message.trim()
    if (message.length > AI_PAYLOAD_LIMITS.maxMessageChars) {
      return NextResponse.json(
        {
          error: `Сообщение слишком длинное (максимум ${AI_PAYLOAD_LIMITS.maxMessageChars} символов).`,
        },
        { status: 413 }
      )
    }

    if (
      Array.isArray(body.history) &&
      body.history.length > AI_PAYLOAD_LIMITS.maxHistoryItems * 2
    ) {
      return NextResponse.json(
        {
          error: `История слишком длинная (максимум ${AI_PAYLOAD_LIMITS.maxHistoryItems} сообщений).`,
        },
        { status: 413 }
      )
    }

    const bookmark = await loadServerBookmark(
      identity.sub,
      body.workId,
      identity.stage === "preview" ? "preview" : "production"
    )
    if (!bookmark) {
      return NextResponse.json(
        {
          error:
            "Сначала сохраните закладку на сервере — иначе собеседник не знает границу без спойлеров.",
        },
        { status: 409 }
      )
    }

    const result = await runAi({
      feature: body.feature,
      workId: body.workId,
      bookmark,
      message,
      history: sanitizeHistory(body.history),
      userId: identity.sub,
    })

    return NextResponse.json(result, {
      headers: { "cache-control": "private, no-store" },
    })
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return NextResponse.json(
        {
          error: `Тело запроса слишком большое (максимум ${AI_PAYLOAD_LIMITS.maxBodyBytes} байт).`,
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
    return NextResponse.json(
      { error: "Не удалось получить ответ ИИ" },
      { status: 500 }
    )
  }
}
