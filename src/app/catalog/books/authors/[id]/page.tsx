import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AuthorProfile } from "@/components/book-authors"
import { publicMetadata } from "@/lib/public-metadata"
import { authorBooks, authors, getAuthor } from "@/lib/authors"

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() { return authors.map(author => ({ id: author.id })) }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = getAuthor((await params).id)
  if (!author) return { title: "Автор не найден — Листория" }
  const books = authorBooks(author.id)
  const work = books.length === 1 ? books[0] : undefined
  return publicMetadata({
    path: `/catalog/books/authors/${author.id}`,
    title: `${author.name} — биография и история создания книг · Листория`,
    description: author.introduction,
    work,
  })
}

export default async function AuthorPage({ params }: Props) {
  const author = getAuthor((await params).id)
  if (!author) notFound()
  return <AuthorProfile author={author} />
}
