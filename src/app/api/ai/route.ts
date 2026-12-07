import { NextResponse } from "next/server"
import { canUseClosedDepth, resolveWorldAccess } from "@/lib/access"
import { loadWorldGrants } from "@/lib/access-server"
import { runAi } from "@/lib/ai/gateway"
import { AI_PAYLOAD_LIMITS } from "@/lib/ai/rate-limit"
import type { AiFeature, AiHistoryMessage } from "@/lib/ai/types"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { loadServerBookmark, normalizeBookmarkForWork } from "@/lib/progress-server"
import { isGuestFreeWorld } from "@/lib/guest-access"
import type { Bookmark } from "@/lib/types"
import { getWork } from "@/lib/works"
import type { DiscussionTarget } from "@/lib/discussion-target"

type AiBody = {
  bookmark?: Bookmark
  discussionTarget?: DiscussionTarget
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
  const guarded = await guardJsonPostAllowGuest<AiBody>(request, "ai")
  if (isGuardResponse(guarded)) return guarded

  const { identity, body } = guarded

  try {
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

    if (guarded.mode === "guest") {
      // Public editorial answers only. Never create an owner, load shared
      // progress, or call the paid provider for an anonymous visitor.
      if (body.workId !== "nineteen-eighty-four" || !isGuestFreeWorld(body.workId)) {
        return NextResponse.json({ error: "Для этого разговора нужен вход." }, { status: 401 })
      }
      const bookmark = body.bookmark && normalizeBookmarkForWork(body.workId, body.bookmark)
      if (!bookmark || bookmark.kind !== "chapter" || bookmark.index < 1) {
        return NextResponse.json({ error: "Сначала укажите прочитанную главу." }, { status: 409 })
      }
      const result = await runAi({ feature: body.feature, workId: body.workId, bookmark, message, history: sanitizeHistory(body.history), discussionTarget: body.discussionTarget, preparedOnly: true })
      return NextResponse.json({ ...result, bookmark }, { headers: { "cache-control": "private, no-store" } })
    }
    const identity = guarded.identity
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

    const work = getWork(body.workId)
    const grants = await loadWorldGrants(identity.sub, {
      email: identity.email,
      emailVerified: identity.emailVerified,
    })
    const access = resolveWorldAccess(body.workId, grants)
    const depthOpen = canUseClosedDepth(access)

    if (work?.hasWorld && !depthOpen && body.feature === "explain") {
      return NextResponse.json(
        {
          error:
            "Режим «Разобраться» открывается с доступом к закрытому миру. Смотрите каталог.",
        },
        { status: 403 }
      )
    }

    const result = await runAi({
      feature: body.feature,
      workId: body.workId,
      bookmark,
      message,
      history: sanitizeHistory(body.history),
      discussionTarget: body.discussionTarget &&
        (body.discussionTarget.kind === "character" || body.discussionTarget.kind === "place" || body.discussionTarget.kind === "scene") &&
        typeof body.discussionTarget.id === "string" &&
        /^[a-z0-9-]{1,100}$/.test(body.discussionTarget.id)
        ? body.discussionTarget : undefined,
      userId: identity.sub,
      /** Thin companion when closed depth is locked. */
      thinWorld: Boolean(work?.hasWorld && !depthOpen),
    })

    return NextResponse.json({ ...result, bookmark }, {
      headers: { "cache-control": "private, no-store" },
    })
  } catch {
    return NextResponse.json(
      { error: "Не удалось получить ответ ИИ" },
      { status: 500 }
    )
  }
}
