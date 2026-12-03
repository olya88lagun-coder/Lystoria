import { WorldCatalog } from "@/components/world-catalog"
import { parseCatalogFilters, type CatalogSearchParams } from "@/lib/catalog-search"

export default async function CatalogPage({ searchParams }: { searchParams: Promise<CatalogSearchParams> }) {
  const filters = parseCatalogFilters(await searchParams)
  return <WorldCatalog key={JSON.stringify(filters)} initialFilters={filters} />
}
