import { notFound } from "next/navigation"
import { WorkWorkspace } from "@/components/work-workspace"
import { getWork } from "@/lib/works"

export default async function WorkPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const work = getWork(id)
  if (!work) notFound()
  return <WorkWorkspace work={work} />
}