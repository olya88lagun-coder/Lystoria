import { publicMetadata } from "@/lib/public-metadata"
import { AuthorsDirectory } from "@/components/book-authors"

export const metadata = publicMetadata({
  path: "/catalog/books/authors",
  title: "Авторы книг — Листория",
  description: "Биографии писателей, истории создания книг, документы и вопросы для чтения в Листории.",
})

export default function AuthorsPage() { return <AuthorsDirectory /> }
