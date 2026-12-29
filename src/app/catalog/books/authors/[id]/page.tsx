import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AuthorProfile } from "@/components/book-authors"
import { authors, getAuthor } from "@/lib/authors"

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() { return authors.map(author => ({ id: author.id })) }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = getAuthor((await params).id)
  if (!author) return { title: "Автор не найден — Листория" }
  return { title: `${author.name} — биография и история создания книг · Листория`, description: author.introduction }
}

export default async function AuthorPage({ params }: Props) {
  const author = getAuthor((await params).id)
  if (!author) notFound()
  return <AuthorProfile author={author} />
}
