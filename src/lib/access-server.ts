import { personalBetaGrants } from "@/lib/access"
import { liveClosedWorldIds } from "@/lib/catalog"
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

/** Load grants and seed personal-beta owned rows for live closed worlds. */
export async function loadWorldGrants(
  viewerSub: string
): Promise<Record<string, StoredGrant>> {
  const beta = personalBetaGrants()
  for (const workId of liveClosedWorldIds()) {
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

  const grants: Record<string, StoredGrant> = { ...beta }
  for (const row of rows) {
    if (row.access === "owned" || row.access === "plan") {
      grants[row.work_id] = { access: row.access, source: row.source }
    }
  }
  return grants
}
