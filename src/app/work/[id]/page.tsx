import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { WorkWorkspace } from "@/components/work-workspace"
import { catalogEntries } from "@/lib/catalog"
import { publicMetadata } from "@/lib/public-metadata"
import { workSearchCopy } from "@/lib/work-search-copy"
import { getWork } from "@/lib/works"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const work = getWork(id)
  if (!work) return {}
  const entry = catalogEntries().find(item => item.workId === id)
  const ready = entry?.worldReadiness === "ready"
  const copy = ready ? workSearchCopy[id] : undefined
  const subject = copy?.subject ?? (ready && work.kind === "film" ? "мир фильма" : work.author ?? work.genre)
  const title = [work.title, subject].filter(Boolean).join(" — ") + " · Листория"
  const description = copy?.description ?? [work.author, entry?.blurb, entry?.coverage].filter(Boolean).join(" · ")
  return publicMetadata({ path: `/work/${id}`, title, description, work })
}

export default async function WorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string }>
}) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams])
  const work = getWork(id)
  if (!work) notFound()
  return <WorkWorkspace key={id} work={work} initialTab={tab} />
}
