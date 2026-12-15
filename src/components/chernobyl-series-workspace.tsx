"use client"

import { SeriesWorkspace } from "./series-workspace"
import type { Work } from "@/lib/types"

/** @deprecated Prefer `SeriesWorkspace` + `getSeriesShell`; kept for existing imports. */
export function ChernobylSeriesWorkspace({
  work,
  initialTab,
}: {
  work: Work
  initialTab?: string
}) {
  return <SeriesWorkspace work={work} initialTab={initialTab} />
}
