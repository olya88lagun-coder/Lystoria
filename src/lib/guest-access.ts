import "server-only"

import { personalBetaGrants } from "@/lib/access"
import type { StoredGrant } from "@/lib/access-server"
import { freePersonalBetaWorldIds } from "@/lib/plans"
import { getWork } from "@/lib/works"

/**
 * Public apps may have no Cursor identity header for anonymous visitors.
 * Guests only receive the free personal-beta set — never paid worlds.
 */
export function guestFreeGrants(): Record<string, StoredGrant> {
  return personalBetaGrants(false)
}

export function isGuestFreeWorld(workId: string): boolean {
  if (freePersonalBetaWorldIds().includes(workId)) return true
  const work = getWork(workId)
  return Boolean(work && !work.hasWorld)
}
