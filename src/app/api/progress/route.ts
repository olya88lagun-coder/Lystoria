import { NextResponse } from "next/server"
import { requireIdentity } from "../../../../cursor/identity"
import {
  BodyTooLargeError,
  readLimitedJsonBody,
} from "@/lib/ai/rate-limit"
import { saveServerBookmark } from "@/lib/progress-server"
import type { Bookmark } from "@/lib/types"

/** Bookmark payloads are tiny; keep a hard cap before JSON.parse. */
const PROGRESS_MAX_BODY_BYTES = 8_000

type ProgressBody = {
  workId?: string
  bookmark?: Bookmark
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request)
  if (identity instanceof Response) return identity

  try {
    const body = await readLimitedJsonBody<ProgressBody>(
      request,
      PROGRESS_MAX_BODY_BYTES
    )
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
    if (error instanceof BodyTooLargeError) {
      return NextResponse.json(
        {
          error: `Тело запроса слишком большое (максимум ${PROGRESS_MAX_BODY_BYTES} байт).`,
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
      { error: "Не удалось сохранить закладку" },
      { status: 500 }
    )
  }
}
