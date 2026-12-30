"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  canUseClosedDepth,
  resolveWorldAccess,
  type ResolvedAccess,
} from "@/lib/access"
import {
  joinWaitlist,
  purchasePlan,
  syncWorldAccess,
  type AccessSyncStatus,
  type ClientGrant,
  type ClientPlan,
} from "@/lib/sync-access"

type AccessValue = {
  guest: boolean
  allowAnalytics: boolean
  ready: boolean
  status: AccessSyncStatus | "loading"
  syncError: string | null
  grants: Record<string, ClientGrant>
  plans: ClientPlan[]
  waitlist: string[]
  resolve: (workId: string) => ResolvedAccess
  canAccessDepth: (workId: string) => boolean
  refresh: () => Promise<void>
  buyPlan: (planId: string) => Promise<{ ok: boolean; error?: string; notice?: string }>
  followSoon: (
    catalogId: string
  ) => Promise<{ ok: boolean; error?: string }>
}

const AccessContext = createContext<AccessValue | null>(null)

export function AccessProvider({ children }: { children: ReactNode }) {
  const [allowAnalytics, setAllowAnalytics] = useState(false)
  const [guest, setGuest] = useState(false)
  const [grants, setGrants] = useState<Record<string, ClientGrant>>({})
  const [plans, setPlans] = useState<ClientPlan[]>([])
  const [waitlist, setWaitlist] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState<AccessSyncStatus | "loading">("loading")
  const [syncError, setSyncError] = useState<string | null>(null)

  const applySnapshot = useCallback(
    (next: Awaited<ReturnType<typeof syncWorldAccess>>) => {
      setAllowAnalytics(next.allowAnalytics === true)
      setGuest(next.guest === true)
      setGrants(next.grants)
      setPlans(next.plans)
      setWaitlist(next.waitlist)
      setStatus(next.status)
      setSyncError(next.error ?? null)
      setReady(true)
    },
    []
  )

  const refresh = useCallback(async () => {
    const next = await syncWorldAccess()
    applySnapshot(next)
  }, [applySnapshot])

  useEffect(() => {
    let cancelled = false
    void syncWorldAccess().then((next) => {
      if (cancelled) return
      applySnapshot(next)
    })
    return () => {
      cancelled = true
    }
  }, [applySnapshot])

  const buyPlan = useCallback(async (planId: string) => {
    const result = await purchasePlan(planId)
    if (result.ok) {
      if (result.grants) setGrants(result.grants)
      if (result.plans) setPlans(result.plans)
      setStatus("ok")
      setSyncError(null)
    }
    return {
      ok: result.ok,
      error: result.error,
      notice: result.notice,
    }
  }, [])

  const followSoon = useCallback(async (catalogId: string) => {
    const result = await joinWaitlist(catalogId)
    if (result.ok && result.waitlist) {
      setWaitlist(result.waitlist)
    }
    return { ok: result.ok, error: result.error }
  }, [])

  const value = useMemo<AccessValue>(
    () => ({
      ready,
      allowAnalytics,
      guest,
      status,
      syncError,
      grants,
      plans,
      waitlist,
      resolve: (workId) => resolveWorldAccess(workId, grants),
      canAccessDepth: (workId) =>
        canUseClosedDepth(resolveWorldAccess(workId, grants)),
      refresh,
      buyPlan,
      followSoon,
    }),
    [
      allowAnalytics,
      buyPlan,
      followSoon,
      grants,
      guest,
      plans,
      ready,
      refresh,
      status,
      syncError,
      waitlist,
    ]
  )

  return (
    <AccessContext.Provider value={value}>{children}</AccessContext.Provider>
  )
}

export function useAccess() {
  const value = useContext(AccessContext)
  if (!value) {
    throw new Error("useAccess must be used within AccessProvider")
  }
  return value
}
