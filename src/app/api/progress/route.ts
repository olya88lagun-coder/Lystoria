import { NextResponse } from "next/server"
import { requireIdentity } from "../../../../cursor/identity"
import { saveServerBookmark } from "@/lib/progress-server"
import type { Bookmark } from "@/lib/types"

type ProgressBody = {
  workId?: string
  bookmark?: Bookmark
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request)
  if (identity instanceof Response) return identity

  try {
    const body = (await request.json()) as ProgressBody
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
  } catch {
    return NextResponse.json(
      { error: "Не удалось сохранить закладку" },
      { status: 500 }
    )
  }
}
