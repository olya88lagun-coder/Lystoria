import { NextResponse } from "next/server"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { isGuestFreeWorld } from "@/lib/guest-access"
import {
  normalizeBookmarkForWork,
  saveServerBookmark,
} from "@/lib/progress-server"
import type { Bookmark } from "@/lib/types"

type ProgressBody = {
  workId?: string
  bookmark?: Bookmark
}

export async function POST(request: Request) {
  const guarded = await guardJsonPostAllowGuest<ProgressBody>(
    request,
    "progress"
  )
  if (isGuardResponse(guarded)) return guarded

  const { body } = guarded

  try {
    if (!body.workId || !body.bookmark) {
      return NextResponse.json(
        { error: "Нужны workId и bookmark" },
        { status: 400 }
      )
    }

    if (guarded.mode === "guest") {
      if (!isGuestFreeWorld(body.workId)) {
        return NextResponse.json(
          { error: "Этот мир пока закрыт. Самостоятельный вход на сайте ещё не подключён." },
          { status: 401 }
        )
      }
      const normalized = normalizeBookmarkForWork(body.workId, body.bookmark)
      if (!normalized) {
        return NextResponse.json(
          { error: "Некорректная закладка для этого произведения" },
          { status: 400 }
        )
      }
      // Ephemeral: do not write guest bookmarks into the shared database.
      return NextResponse.json(
        { bookmark: normalized, guest: true },
        { headers: { "cache-control": "private, no-store" } }
      )
    }

    const { identity } = guarded
    const saved = await saveServerBookmark(
      identity.sub,
      body.workId,
      body.bookmark,
      identity.stage === "preview" ? "preview" : "production"
    )
    if (!saved) {
      return NextResponse.json(
        { error: "Некорректная закладка для этого произведения" },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { bookmark: saved },
      { headers: { "cache-control": "private, no-store" } }
    )
  } catch (error) {
    console.error(
      "[api/progress]",
      error instanceof Error ? error.message : error
    )
    return NextResponse.json(
      { error: "Не удалось сохранить закладку" },
      { status: 500 }
    )
  }
}
