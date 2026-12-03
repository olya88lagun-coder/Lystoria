import { notFound } from "next/navigation"
import { WorldCatalog } from "@/components/world-catalog"

const kinds = { books: "book", films: "film", series: "series" } as const

export default async function CatalogFormatPage({ params }: { params: Promise<{ format: string }> }) {
  const { format } = await params
  if (!Object.prototype.hasOwnProperty.call(kinds, format)) notFound()
  return <WorldCatalog kind={kinds[format as keyof typeof kinds]} />
}
