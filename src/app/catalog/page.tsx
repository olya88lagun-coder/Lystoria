import { publicMetadata } from "@/lib/public-metadata"
import { WorldCatalog } from "@/components/world-catalog"
import { parseCatalogFilters, type CatalogSearchParams } from "@/lib/catalog-search"

export const metadata = publicMetadata({
  path: "/catalog",
  title: "Каталог книг, фильмов и сериалов · Листория",
  description: "Выберите историю для обсуждения с лисом. Найдите героев и места действия, отметьте главу или серию, сохраните свои мысли.",
})

export default async function CatalogPage({ searchParams }: { searchParams: Promise<CatalogSearchParams> }) {
  const filters = parseCatalogFilters(await searchParams)
  return <WorldCatalog key={JSON.stringify(filters)} initialFilters={filters} />
}
