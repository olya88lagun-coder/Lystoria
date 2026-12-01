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
  personalBetaGrants,
  resolveWorldAccess,
  type ResolvedAccess,
} from "@/lib/access"
import {
  joinWaitlist,
  purchasePlan,
  syncWorldAccess,
  type ClientGrant,
  type ClientPlan,
} from "@/lib/sync-access"

type AccessValue = {
  ready: boolean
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
  const [grants, setGrants] = useState<Record<string, ClientGrant>>(() =>
    personalBetaGrants()
  )
  const [plans, setPlans] = useState<ClientPlan[]>([])
  const [waitlist, setWaitlist] = useState<string[]>([])
  const [ready, setReady] = useState(false)

  const refresh = useCallback(async () => {
    const next = await syncWorldAccess()
    setGrants(next.grants)
    setPlans(next.plans)
    setWaitlist(next.waitlist)
    setReady(true)
  }, [])

  useEffect(() => {
    let cancelled = false
    void syncWorldAccess().then((next) => {
      if (cancelled) return
      setGrants(next.grants)
      setPlans(next.plans)
      setWaitlist(next.waitlist)
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const buyPlan = useCallback(async (planId: string) => {
    const result = await purchasePlan(planId)
    if (result.ok) {
      if (result.grants) setGrants(result.grants)
      if (result.plans) setPlans(result.plans)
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
    [buyPlan, followSoon, grants, plans, ready, refresh, waitlist]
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
