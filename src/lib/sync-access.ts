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

export type AccessSyncStatus = "ok" | "unauthorized" | "error"

export type AccessSnapshot = {
  status: AccessSyncStatus
  guest?: boolean
  allowAnalytics?: boolean
  grants: Record<string, ClientGrant>
  plans: ClientPlan[]
  waitlist: string[]
  error?: string
}

function emptySnapshot(
  status: Exclude<AccessSyncStatus, "ok">,
  error?: string
): AccessSnapshot {
  return {
    status,
    grants: {},
    plans: [],
    waitlist: [],
    error,
  }
}

/**
 * Fetch server grants.
 * Never invent owned worlds on auth/network failure — that falsely shows
 * closed worlds as «открыт» (e.g. when /api/access returns unauthorized).
 */
export async function syncWorldAccess(): Promise<AccessSnapshot> {
  try {
    const response = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    })
    if (response.status === 401 || response.status === 403) {
      return emptySnapshot(
        "unauthorized",
        "Не удалось сверить доступ. Войдите по email и попробуйте снова."
      )
    }
    if (!response.ok) {
      return emptySnapshot(
        "error",
        "Не удалось сверить доступ. Миры пока закрыты."
      )
    }
    const data = (await response.json()) as {
      guest?: boolean
      allowAnalytics?: boolean
      grants?: Record<string, ClientGrant>
      plans?: ClientPlan[]
      waitlist?: string[]
    }
    return {
      status: "ok",
      guest: data.guest === true,
      allowAnalytics: data.allowAnalytics === true,
      grants: data.grants ?? {},
      plans: data.plans ?? [],
      waitlist: data.waitlist ?? [],
    }
  } catch {
    return emptySnapshot(
      "error",
      "Нет связи с сервером доступа. Миры пока закрыты."
    )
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
