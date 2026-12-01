import Link from "next/link"

export default function WordsPage() {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-[#d7cbb6]">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#f4efe4]">
        Ритуал ума
      </h1>
      <p className="mt-4 max-w-lg">
        Слова и мотивы дня вернутся позже. Пока основной путь — закладка и
        рабочее пространство произведения.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-[#d4a05a] px-5 py-3 text-sm text-[#10241c]"
      >
        На полку
      </Link>
    </div>
  )
}