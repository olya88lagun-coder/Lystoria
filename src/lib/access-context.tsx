"use client"

import {
  createContext,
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
import { syncWorldAccess, type ClientGrant } from "@/lib/sync-access"

type AccessValue = {
  ready: boolean
  grants: Record<string, ClientGrant>
  resolve: (workId: string) => ResolvedAccess
  canAccessDepth: (workId: string) => boolean
}

const AccessContext = createContext<AccessValue | null>(null)

export function AccessProvider({ children }: { children: ReactNode }) {
  const [grants, setGrants] = useState<Record<string, ClientGrant>>(() =>
    personalBetaGrants()
  )
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    void syncWorldAccess().then((next) => {
      if (cancelled) return
      setGrants(next)
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<AccessValue>(
    () => ({
      ready,
      grants,
      resolve: (workId) => resolveWorldAccess(workId, grants),
      canAccessDepth: (workId) =>
        canUseClosedDepth(resolveWorldAccess(workId, grants)),
    }),
    [grants, ready]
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
