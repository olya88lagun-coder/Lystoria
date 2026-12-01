import { personalBetaGrants } from "@/lib/access"
import type { WorldAccess } from "@/lib/types"

export type ClientGrant = {
  access: Extract<WorldAccess, "owned" | "plan">
  source: string
}

export type ClientPlan = {
  plan_id: string
  status: string
  ends_at: string | null
}

export type AccessSnapshot = {
  grants: Record<string, ClientGrant>
  plans: ClientPlan[]
  waitlist: string[]
}

/** Fetch server grants; fall back to personal-beta seed when offline/local. */
export async function syncWorldAccess(): Promise<AccessSnapshot> {
  try {
    const response = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    })
    if (!response.ok) {
      return {
        grants: personalBetaGrants(),
        plans: [],
        waitlist: [],
      }
    }
    const data = (await response.json()) as {
      grants?: Record<string, ClientGrant>
      plans?: ClientPlan[]
      waitlist?: string[]
    }
    return {
      grants: data.grants ?? personalBetaGrants(),
      plans: data.plans ?? [],
      waitlist: data.waitlist ?? [],
    }
  } catch {
    return {
      grants: personalBetaGrants(),
      plans: [],
      waitlist: [],
    }
  }
}

export async function purchasePlan(planId: string): Promise<{
  ok: boolean
  error?: string
  grants?: Record<string, ClientGrant>
  plans?: ClientPlan[]
  notice?: string
}> {
  const response = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "purchase", planId }),
  })
  const data = (await response.json()) as {
    ok?: boolean
    error?: string
    grants?: Record<string, ClientGrant>
    plans?: ClientPlan[]
    notice?: string
    mode?: string
  }
  if (!response.ok || data.ok === false) {
    return {
      ok: false,
      error:
        data.error ??
        (response.status === 503
          ? "Оплата ещё не подключена"
          : "Оформление не удалось"),
    }
  }
  return {
    ok: true,
    grants: data.grants,
    plans: data.plans,
    notice: data.notice,
  }
}

export async function joinWaitlist(catalogId: string): Promise<{
  ok: boolean
  error?: string
  waitlist?: string[]
}> {
  const response = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "waitlist", catalogId }),
  })
  const data = (await response.json()) as {
    ok?: boolean
    error?: string
    waitlist?: string[]
  }
  if (!response.ok) {
    return { ok: false, error: data.error ?? "Не удалось записаться" }
  }
  return { ok: true, waitlist: data.waitlist }
}
