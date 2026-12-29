import { NextResponse } from "next/server"
import { canUseClosedDepth, resolveWorldAccess } from "@/lib/access"
import { loadWorldGrants } from "@/lib/access-server"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { guestFreeGrants, isGuestFreeWorld } from "@/lib/guest-access"
import { loadServerBookmark, normalizeBookmarkForWork } from "@/lib/progress-server"
import { discoveries, firstMeeting } from "@/lib/reading-details"
import { atFinalPage, filmSeen, meetingRead, potterBook, potterFilm } from "@/lib/second-look"
import type { Bookmark } from "@/lib/types"

type RequestBody = {
  bookId: string
  mode: "finale" | "meeting"
  book?: Bookmark
  film?: Bookmark
}

const headers = { "Cache-Control": "private, no-store" }

export async function POST(request: Request) {
  const viewer = await guardJsonPostAllowGuest<RequestBody>(request, "world")
  if (isGuardResponse(viewer)) return viewer
  const { mode, bookId, book, film } = viewer.body ?? {}
  const meeting = mode === "meeting"
  if (typeof bookId !== "string" || !Object.hasOwn(discoveries, bookId)
    || (meeting ? bookId !== potterBook : mode !== "finale")) {
    return NextResponse.json({ error: "Разбор не найден." }, { status: 404 })
  }

  try {
    const ids = meeting ? [potterBook, potterFilm] : [bookId]
    const { identity } = viewer
    const grants = identity ? await loadWorldGrants(identity.sub, {
      email: identity.email, emailVerified: identity.emailVerified,
    }) : guestFreeGrants()
    if (!ids.every(id => (identity || isGuestFreeWorld(id)) && canUseClosedDepth(resolveWorldAccess(id, grants)))) {
      return NextResponse.json({ error: "Для разбора нужен доступ к истории." }, { status: 403 })
    }

    // Only guests use the submitted marks. Never substitute one work's progress for the other's.
    const [chapter, viewing] = await Promise.all(ids.map(id => {
      if (identity) return loadServerBookmark(identity.sub, id, identity.stage === "preview" ? "preview" : "production")
      const mark = id === potterFilm ? film : book
      return mark ? normalizeBookmarkForWork(id, mark) : null
    }))
    const allowed = meeting ? meetingRead(chapter) && filmSeen(viewing) : atFinalPage(bookId, chapter)
    if (!allowed) {
      return NextResponse.json({ error: meeting
        ? "Проверьте закладку в книге и отметку о полном просмотре фильма."
        : "Сохраните закладку на последней странице книги." }, { status: 409, headers })
    }

    return NextResponse.json(meeting ? [firstMeeting] : discoveries[bookId], { headers })
  } catch {
    return NextResponse.json({ error: "Не удалось открыть разбор. Попробуйте ещё раз." }, { status: 500 })
  }
}
