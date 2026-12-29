import Link from "next/link"

export function BooksNavigation({ active }: { active: "books" | "authors" | "school" }) {
  return <nav className="books-navigation" aria-label="Внутри раздела «Книги»">
    <Link href="/catalog/books" aria-current={active === "books" ? "page" : undefined}>Книги</Link>
    <Link href="/catalog/books/authors" aria-current={active === "authors" ? "page" : undefined}>Авторы</Link>
    <Link href="/catalog/books/school" aria-current={active === "school" ? "page" : undefined}>К уроку</Link>
  </nav>
}
