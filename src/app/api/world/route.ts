import { NextResponse } from "next/server"
import { loadWorldGrants } from "@/lib/access-server"
import { guardJsonPost, isGuardResponse } from "@/lib/api-guard"
import { loadServerBookmark } from "@/lib/progress-server"
import { getWork } from "@/lib/works"
import { buildWorldPayload } from "@/lib/world-payload"

type WorldBody = {
  workId?: string
}

/**
 * Curated world depth uses only the server-stored bookmark boundary.
 * Clients must POST /api/progress first — never trust a body.bookmark here.
 */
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
    const bookmark = await loadServerBookmark(
      identity.sub,
      body.workId,
      stage
    )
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
