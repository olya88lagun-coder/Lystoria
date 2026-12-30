import { publicMetadata } from "@/lib/public-metadata"
import { notFound } from "next/navigation"
import { WorldCatalog } from "@/components/world-catalog"
import { parseCatalogFilters, type CatalogSearchParams } from "@/lib/catalog-search"

const kinds = { books: "book", films: "film", series: "series" } as const

const sections = {
  books: ["Книги", "Выберите роман, отметьте главу и разберитесь в поступках героев. Сохраняйте заметки и напишите письмо себе в последнюю главу."],
  films: ["Фильмы", "Выберите фильм для разговора после титров. Разбирайте сцены с лисом, сравнивайте впечатления вдвоём и сохраняйте свои версии."],
  series: ["Сериалы", "Отметьте просмотренную серию. Вспомните героев и их связи, обсудите детали эпизода и сохраните свои версии событий."],
} as const

export async function generateMetadata({ params }: { params: Promise<{ format: string }> }) {
  const { format } = await params
  if (!Object.prototype.hasOwnProperty.call(sections, format)) return {}
  const [label, description] = sections[format as keyof typeof sections]
  return publicMetadata({
    path: `/catalog/${format}`,
    title: label + " — каталог историй · Листория",
    description,
  })
}

export default async function CatalogFormatPage({ params, searchParams }: { params: Promise<{ format: string }>; searchParams: Promise<CatalogSearchParams> }) {
  const { format } = await params
  if (!Object.prototype.hasOwnProperty.call(kinds, format)) notFound()
  const kind = kinds[format as keyof typeof kinds]
  const filters = parseCatalogFilters(await searchParams, kind)
  return <WorldCatalog key={format + JSON.stringify(filters)} kind={kind} initialFilters={filters} />
}
