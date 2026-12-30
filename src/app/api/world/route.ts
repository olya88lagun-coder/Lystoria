import { NextResponse } from "next/server"
import { loadWorldGrants } from "@/lib/access-server"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { guestFreeGrants, isGuestFreeWorld } from "@/lib/guest-access"
import {
  loadServerBookmark,
  normalizeBookmarkForWork,
} from "@/lib/progress-server"
import type { Bookmark } from "@/lib/types"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"

type WorldBody = {
  workId?: string
  restore?: boolean
  /** Accepted only for anonymous free-world guests; signed-in viewers use the server bookmark. */
  bookmark?: Bookmark
}

/**
 * Curated world depth uses the server-stored bookmark for signed-in viewers.
 * Public anonymous guests may open free personal-beta worlds with a
 * normalized body bookmark (never paid/closed worlds).
 */
export async function POST(request: Request) {
  const guarded = await guardJsonPostAllowGuest<WorldBody>(request, "world")
  if (isGuardResponse(guarded)) return guarded

  const { body } = guarded
  if (!body.workId) {
    return NextResponse.json({ error: "Нужен workId" }, { status: 400 })
  }

  const work = getWork(body.workId)
  if (!work) {
    return NextResponse.json({ error: "Произведение не найдено" }, { status: 404 })
  }

  try {
    if (guarded.mode === "guest") {
      if (!isGuestFreeWorld(body.workId)) {
        return NextResponse.json(
          { error: "Этот мир закрыт для гостя. Войдите по email или оформите доступ." },
          { status: 401 }
        )
      }
      if (!body.bookmark) {
        return NextResponse.json(
          { error: "Нужна закладка для гостевого просмотра" },
          { status: 400 }
        )
      }
      const bookmark = normalizeBookmarkForWork(body.workId, body.bookmark)
      if (!bookmark) {
        return NextResponse.json(
          { error: "Некорректная закладка для этого произведения" },
          { status: 400 }
        )
      }
      const payload = buildWorldPayload(
        body.workId,
        bookmark,
        guestFreeGrants()
      )
      return NextResponse.json(payload, {
        headers: { "cache-control": "private, no-store" },
      })
    }

    const { identity } = guarded
    const stage = identity.stage === "preview" ? "preview" : "production"
    const saved = await loadServerBookmark(identity.sub, body.workId, stage)
    // A first visit can show the free cover without persisting an artificial zero.
    // Never substitute a client-supplied chapter for the server bookmark.
    const bookmark = saved ?? (body.restore === true && (body.workId === "war-and-peace" || body.workId === "hero-of-our-time") && isGuestFreeWorld(body.workId)
      ? { kind: "chapter" as const, index: 0, label: "Начало" }
      : null)
    if (!bookmark) {
      return NextResponse.json(
        {
          error:
            "Сначала сохраните закладку — мир открывается только от серверной границы.",
        },
        { status: 409 }
      )
    }

    const grants = await loadWorldGrants(identity.sub, {
      email: identity.email,
      emailVerified: identity.emailVerified,
    })
    const payload = buildWorldPayload(body.workId, bookmark, grants)
    return NextResponse.json(payload, {
      headers: { "cache-control": "private, no-store" },
    })
  } catch {
    return NextResponse.json(
      { error: "Не удалось загрузить мир" },
      { status: 500 }
    )
  }
}
