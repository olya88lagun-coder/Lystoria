import { WorldCatalog } from "@/components/world-catalog"
import { parseCatalogFilters, type CatalogSearchParams } from "@/lib/catalog-search"

export const metadata = {
  title: "Каталог книг, фильмов и сериалов · Листория",
  description: "Выберите историю для обсуждения с лисом. Найдите героев и места действия, отметьте главу или серию, сохраните свои мысли.",
  alternates: { canonical: "https://lystoria.ru/catalog" },
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<CatalogSearchParams> }) {
  const filters = parseCatalogFilters(await searchParams)
  return <WorldCatalog key={JSON.stringify(filters)} initialFilters={filters} />
}
