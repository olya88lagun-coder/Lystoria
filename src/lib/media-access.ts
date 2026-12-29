import "server-only"

import {
  canUseClosedDepth,
  resolveWorldAccess,
} from "@/lib/access"
import type { StoredGrant } from "@/lib/access-server"
import { getWork } from "@/lib/works"
import { isArrivalHeaderPath } from "@/lib/arrival-workspace"
import { isPoetsHeaderPath } from "@/lib/poets-workspace"
import { isTrumanHeaderPath } from "@/lib/truman-workspace"
import { isShawshankHeaderPath } from "@/lib/shawshank-workspace"
import { isShutterIslandHeaderPath } from "@/lib/shutter-island-workspace"
import { isStalkerHeaderPath } from "@/lib/stalker-workspace"
import { isPrestigeHeaderPath } from "@/lib/prestige-workspace"

/**
 * Map a public/ media path to the work it belongs to, if any.
 * Covers stay browsable on the shelf; depth art requires a world grant.
 */
export function workIdFromMediaPath(parts: string[]): string | null {
  if (parts.length === 0) return null
  const [root, second] = parts
  if (!root || !second) return null

  if (root === "covers" || root === "atmospheres") {
    const stem = second.replace(/\.[^.]+$/, "")
    // Season / variant stills share the work id:
    // true-detective-s1-hero.jpg → true-detective
    const seasonStem = stem.match(/^(.+)-s\d+(?:-.*)?$/)
    if (seasonStem?.[1]) return seasonStem[1]
    return stem
  }
  if (root === "portraits" || root === "places") {
    return second
  }
  return null
}

export function canReadMediaPath(
  parts: string[],
  grants: Record<string, StoredGrant>
): { ok: true } | { ok: false; status: 403 | 404; error: string } {
  const workId = workIdFromMediaPath(parts)
  if (!workId) {
    // Only known shared brand assets (mascot etc.) — never arbitrary paths.
    if (parts[0] === "brand") {
      return { ok: true }
    }
    return { ok: false, status: 404, error: "Не найдено" }
  }

  const work = getWork(workId)
  if (!work) {
    return { ok: false, status: 404, error: "Не найдено" }
  }

  // Shelf covers must stay visible for locked closed worlds in the catalog.
  if (parts[0] === "covers") {
    return { ok: true }
  }

  if (!work.hasWorld) {
    return { ok: true }
  }

  // Public hero illustrations are deliberately spoiler-safe. Every other
  // closed-film illustration needs the normal grant and full-view check in
  // the media route.
  if (
    (workId === "the-prestige" && isPrestigeHeaderPath(parts)) ||
    (workId === "arrival" && isArrivalHeaderPath(parts)) ||
    isPoetsHeaderPath(parts) ||
    isTrumanHeaderPath(parts) ||
    isShawshankHeaderPath(parts) ||
    (workId === "shutter-island" && isShutterIslandHeaderPath(parts)) ||
    (workId === "stalker" && isStalkerHeaderPath(parts))
  ) {
    return { ok: true }
  }

  const access = resolveWorldAccess(workId, grants)
  if (!canUseClosedDepth(access)) {
    return {
      ok: false,
      status: 403,
      error: "Нужен доступ к закрытому миру",
    }
  }
  return { ok: true }
}
