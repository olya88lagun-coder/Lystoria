import { chapters, seasons } from "./reading-progress"
import { getWork } from "./works"
import type { WorkProgress } from "./types"

// A plan, old status or mismatched mark must not unlock a later stop.
export function validTravelMark(id: string, saved?: WorkProgress) {
  if (!saved || saved.status === "want" || saved.workId !== id) return
  const work = getWork(id)
  const mark = saved.bookmark
  if (work?.kind === "book" && mark.kind === "chapter" &&
    Number.isInteger(mark.index) && mark.index > 0 && mark.index <= chapters[id]) return mark
  if (work?.kind === "series" && mark.kind === "episode" &&
    Number.isInteger(mark.season) && Number.isInteger(mark.episode) &&
    mark.episode > 0 && mark.episode <= seasons[id]?.[mark.season - 1]) return mark
  if (work?.kind === "film" && mark.kind === "timecode" &&
    Number.isFinite(mark.seconds) && mark.seconds > 0 && mark.seconds <= 8 * 3600) return mark
}
