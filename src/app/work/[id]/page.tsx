import { notFound } from "next/navigation"
import { WorkWorkspace } from "@/components/work-workspace"
import { getWork } from "@/lib/works"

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
