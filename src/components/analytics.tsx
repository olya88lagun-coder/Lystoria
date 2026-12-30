"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { useAccess } from "@/lib/access-context"
import { recordStoryPage } from "@/lib/story-events"

export function Analytics() {
  const pathname = usePathname()
  const { status, allowAnalytics } = useAccess()

  useEffect(() => {
    const permission = status === "loading" ? undefined : status === "ok" ? allowAnalytics : "unavailable"
    recordStoryPage(pathname, permission)
  }, [pathname, status, allowAnalytics])

  return null
}
