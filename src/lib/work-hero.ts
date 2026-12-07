import type { Work } from "@/lib/types"

/**
 * Image for the full-bleed work hero.
 * Prefer a wide header, then an optional atmosphere still, then the catalog cover —
 * so current and future books always have something to stretch edge-to-edge.
 */
export function workHeroSrc(
  work: Pick<Work, "headerSrc" | "coverSrc">,
  atmosphereSrc?: string | null,
): string | undefined {
  return work.headerSrc ?? atmosphereSrc ?? work.coverSrc
}
