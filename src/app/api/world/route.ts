import { NextResponse } from "next/server"
import { loadWorldGrants } from "@/lib/access-server"
import { guardJsonPost, isGuardResponse } from "@/lib/api-guard"
import {
  loadServerBookmark,
  normalizeBookmarkForWork,
} from "@/lib/progress-server"
import type { Bookmark } from "@/lib/types"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"

type WorldBody = {
  workId?: string
  bookmark?: Bookmark
}

/** Return curated world depth only after identity + WorldAccess checks. */
export async function POST(request: Request) {
  const guarded = await guardJsonPost<WorldBody>(request, "world")
  if (isGuardResponse(guarded)) return guarded

  const { identity, body } = guarded
  if (!body.workId) {
    return NextResponse.json({ error: "Нужен workId" }, { status: 400 })
  }

  const work = getWork(body.workId)
  if (!work) {
    return NextResponse.json({ error: "Произведение не найдено" }, { status: 404 })
  }

  try {
    const stage = identity.stage === "preview" ? "preview" : "production"
    const serverBookmark = await loadServerBookmark(
      identity.sub,
      body.workId,
      stage
    )
    const rawBookmark = serverBookmark ?? body.bookmark
    const bookmark = rawBookmark
      ? normalizeBookmarkForWork(body.workId, rawBookmark)
      : null
    if (!bookmark) {
      return NextResponse.json(
        {
          error:
            "Сначала сохраните закладку — мир открывается от серверной границы.",
        },
        { status: 409 }
      )
    }

    const grants = await loadWorldGrants(identity.sub)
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
