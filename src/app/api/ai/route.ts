import { NextResponse } from "next/server"
import { runAi } from "@/lib/ai/gateway"
import {
  AI_PAYLOAD_LIMITS,
  clientKeyFromRequest,
  consumeRateLimit,
} from "@/lib/ai/rate-limit"
import type { AiFeature, AiHistoryMessage } from "@/lib/ai/types"
import type { Bookmark } from "@/lib/types"

type AiBody = {
  feature?: AiFeature
  workId?: string
  bookmark?: Bookmark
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
  try {
    const body = (await request.json()) as AiBody
    const rate = consumeRateLimit(clientKeyFromRequest(request, body.userId))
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

    if (
      !body.workId ||
      !body.message?.trim() ||
      !body.bookmark ||
      (body.feature !== "companion" && body.feature !== "explain")
    ) {
      return NextResponse.json(
        { error: "Нужны feature (companion|explain), workId, bookmark и message" },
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

    const result = await runAi({
      feature: body.feature,
      workId: body.workId,
      bookmark: body.bookmark,
      message,
      history: sanitizeHistory(body.history),
      userId: body.userId,
    })

    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { error: "Не удалось получить ответ ИИ" },
      { status: 500 }
    )
  }
}
