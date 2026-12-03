import { notFound } from "next/navigation"
import { WorldCatalog } from "@/components/world-catalog"
import { parseCatalogFilters, type CatalogSearchParams } from "@/lib/catalog-search"

const kinds = { books: "book", films: "film", series: "series" } as const

export default async function CatalogFormatPage({ params, searchParams }: { params: Promise<{ format: string }>; searchParams: Promise<CatalogSearchParams> }) {
  const { format } = await params
  if (!Object.prototype.hasOwnProperty.call(kinds, format)) notFound()
  const kind = kinds[format as keyof typeof kinds]
  const filters = parseCatalogFilters(await searchParams, kind)
  return <WorldCatalog key={format + JSON.stringify(filters)} kind={kind} initialFilters={filters} />
}
