import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { WorkWorkspace } from "@/components/work-workspace"
import { getWork } from "@/lib/works"


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const work = getWork(id)
  if (!work || !["eugene-onegin", "master-and-margarita"].includes(id)) return {}
  const description = id === "eugene-onegin"
    ? "Евгений Онегин: герои и связи, строфа, письма, разборы сцен и мастерская сочинения. Исследуйте книгу без спойлеров до вашей главы."
    : "Мастер и Маргарита: герои и связи, время романа, параллели, разборы сцен и мастерская сочинения. Материалы до вашей главы."
  const title = `${work.title} — ${work.author} · Листория`
  const url = `https://lystoria.ru/work/${id}`
  return {
    title, description, alternates: { canonical: url },
    twitter: { card: "summary_large_image", title, description, images: [`https://lystoria.ru/og/${id}.jpg`] },
    openGraph: { title, description, url, type: "website", locale: "ru_RU", siteName: "Листория", images: [{ url: `https://lystoria.ru/og/${id}.jpg`, width: 1200, height: 630, alt: `${work.title} · Листория` }] },
  }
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
