import type { Metadata } from "next"
import { AuthorsDirectory } from "@/components/book-authors"

export const metadata: Metadata = { title: "Авторы книг — Листория", description: "Биографии писателей, истории создания книг, документы и вопросы для чтения в Листории." }

export default function AuthorsPage() { return <AuthorsDirectory /> }
