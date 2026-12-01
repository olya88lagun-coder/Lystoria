import { personalBetaGrants } from "@/lib/access"
import type { WorldAccess } from "@/lib/types"

export type ClientGrant = {
  access: Extract<WorldAccess, "owned" | "plan">
  source: string
}

/** Fetch server grants; fall back to personal-beta seed when offline/local. */
export async function syncWorldAccess(): Promise<Record<string, ClientGrant>> {
  try {
    const response = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    })
    if (!response.ok) {
      return personalBetaGrants()
    }
    const data = (await response.json()) as {
      grants?: Record<string, ClientGrant>
    }
    return data.grants ?? personalBetaGrants()
  } catch {
    return personalBetaGrants()
  }
}
