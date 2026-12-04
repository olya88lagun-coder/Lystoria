import type { Metadata } from "next"
import { AuthorsDirectory } from "@/components/book-authors"

export const metadata: Metadata = { title: "Авторы книг — Листория", description: "Писатели в каталоге Листории: краткие биографии, особенности творчества и доступные книги." }

export default function AuthorsPage() { return <AuthorsDirectory /> }
