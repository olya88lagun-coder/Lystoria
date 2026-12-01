import { seededLibraryWorldIds } from "@/lib/plans"
import type { WorldAccess } from "@/lib/types"
import { getWork } from "@/lib/works"

/** Effective access for UI/API — free thin layer, or closed-world grant. */
export type ResolvedAccess =
  | { kind: "free"; reason: "thin-work" }
  | { kind: "owned"; access: Extract<WorldAccess, "owned" | "plan">; source: string }
  | { kind: "locked"; reason: "closed-world" }

export function isClosedWorld(workId: string): boolean {
  return Boolean(getWork(workId)?.hasWorld)
}

/**
 * Resolve access for a work.
 * Thin works (no curated world) are always free.
 * Closed worlds need an owned/plan grant in `grants`.
 */
export function resolveWorldAccess(
  workId: string,
  grants: Record<string, { access: WorldAccess; source?: string }>
): ResolvedAccess {
  const work = getWork(workId)
  if (!work) {
    return { kind: "locked", reason: "closed-world" }
  }
  if (!work.hasWorld) {
    return { kind: "free", reason: "thin-work" }
  }
  const grant = grants[workId]
  if (grant?.access === "owned" || grant?.access === "plan") {
    return {
      kind: "owned",
      access: grant.access,
      source: grant.source ?? "grant",
    }
  }
  return { kind: "locked", reason: "closed-world" }
}

export function canUseClosedDepth(resolved: ResolvedAccess): boolean {
  return resolved.kind === "owned" || resolved.kind === "free"
}

/**
 * Personal-library seed grants.
 * Non-owners: free beta worlds only.
 * Owner: every live closed world (source still personal-beta / personal-library).
 */
export function personalBetaGrants(
  isOwner = false
): Record<string, { access: "owned"; source: "personal-beta" }> {
  return Object.fromEntries(
    seededLibraryWorldIds(isOwner).map((id) => [
      id,
      { access: "owned" as const, source: "personal-beta" as const },
    ])
  )
}
