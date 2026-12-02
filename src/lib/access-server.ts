import { personalBetaGrants } from "@/lib/access"
import { isLibraryOwner } from "@/lib/library-owner"
import { freePersonalBetaWorldIds, seededLibraryWorldIds } from "@/lib/plans"
import { sql } from "@/lib/db"
import type { WorldAccess } from "@/lib/types"

type AccessRow = {
  work_id: string
  access: WorldAccess
  source: string
}

export type StoredGrant = {
  access: Extract<WorldAccess, "owned" | "plan">
  source: string
}

type PlanRow = {
  plan_id: string
  status: string
  ends_at: string | null
}

type LoadGrantsOptions = {
  /** Viewer email from verified identity — used for owner library. */
  email?: string | null
  /** Require verified email before applying owner allowlist. */
  emailVerified?: boolean
}

/**
 * Load grants and seed personal-library rows.
 * Owner email gets every live closed world; other viewers only free beta
 * (Chernobyl and other paid worlds stay locked until checkout).
 */
export async function loadWorldGrants(
  viewerSub: string,
  options: LoadGrantsOptions = {}
): Promise<Record<string, StoredGrant>> {
  const owner =
    options.emailVerified !== false && isLibraryOwner(options.email)
  const seedIds = seededLibraryWorldIds(owner)

  if (!owner) {
    // Drop earlier mistaken personal-beta gifts of paid worlds (e.g. Chernobyl).
    const free = freePersonalBetaWorldIds()
    const placeholders = free.map((_, index) => `$${index + 2}`).join(", ")
    await sql(
      `DELETE FROM world_access
       WHERE viewer_sub = $1
         AND source = 'personal-beta'
         AND work_id NOT IN (${placeholders})`,
      [viewerSub, ...free]
    )
  }

  for (const workId of seedIds) {
    await sql(
      `INSERT INTO world_access (viewer_sub, work_id, access, source)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (viewer_sub, work_id) DO NOTHING`,
      [viewerSub, workId, "owned", "personal-beta"]
    )
  }

  const rows = await sql<AccessRow>(
    `SELECT work_id, access, source FROM world_access WHERE viewer_sub = $1`,
    [viewerSub]
  )

  const grants: Record<string, StoredGrant> = { ...personalBetaGrants(owner) }
  for (const row of rows) {
    if (row.access === "owned" || row.access === "plan") {
      grants[row.work_id] = { access: row.access, source: row.source }
    }
  }
  return grants
}

export async function grantWorldAccess(
  viewerSub: string,
  workId: string,
  access: "owned" | "plan",
  source: string
): Promise<void> {
  await sql(
    `INSERT INTO world_access (viewer_sub, work_id, access, source, updated_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (viewer_sub, work_id) DO UPDATE
       SET access = EXCLUDED.access,
           source = EXCLUDED.source,
           updated_at = NOW()`,
    [viewerSub, workId, access, source]
  )
}

export async function savePlanEntitlement(
  viewerSub: string,
  planId: string,
  source: string,
  endsAt: Date | null
): Promise<void> {
  await sql(
    `INSERT INTO plan_entitlements (viewer_sub, plan_id, status, source, ends_at, updated_at)
     VALUES ($1, $2, 'active', $3, $4, NOW())
     ON CONFLICT (viewer_sub, plan_id) DO UPDATE
       SET status = 'active',
           source = EXCLUDED.source,
           ends_at = EXCLUDED.ends_at,
           starts_at = NOW(),
           updated_at = NOW()`,
    [viewerSub, planId, source, endsAt?.toISOString() ?? null]
  )
}

export async function listActivePlans(viewerSub: string): Promise<PlanRow[]> {
  return sql<PlanRow>(
    `SELECT plan_id, status, ends_at::text
     FROM plan_entitlements
     WHERE viewer_sub = $1
       AND status = 'active'
       AND (ends_at IS NULL OR ends_at > NOW())`,
    [viewerSub]
  )
}

export async function addWaitlist(
  viewerSub: string,
  catalogId: string
): Promise<void> {
  await sql(
    `INSERT INTO catalog_waitlist (viewer_sub, catalog_id)
     VALUES ($1, $2)
     ON CONFLICT (viewer_sub, catalog_id) DO NOTHING`,
    [viewerSub, catalogId]
  )
}

export async function listWaitlist(viewerSub: string): Promise<string[]> {
  const rows = await sql<{ catalog_id: string }>(
    `SELECT catalog_id FROM catalog_waitlist WHERE viewer_sub = $1`,
    [viewerSub]
  )
  return rows.map((row) => row.catalog_id)
}
