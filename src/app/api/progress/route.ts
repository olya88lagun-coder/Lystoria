import { NextResponse } from "next/server"
import { guardJsonPost, isGuardResponse } from "@/lib/api-guard"
import { saveServerBookmark } from "@/lib/progress-server"
import type { Bookmark } from "@/lib/types"

type ProgressBody = {
  workId?: string
  bookmark?: Bookmark
}

export async function POST(request: Request) {
  const guarded = await guardJsonPost<ProgressBody>(request, "progress")
  if (isGuardResponse(guarded)) return guarded

  const { identity, body } = guarded

  try {
    if (!body.workId || !body.bookmark) {
      return NextResponse.json(
        { error: "Нужны workId и bookmark" },
        { status: 400 }
      )
    }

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
