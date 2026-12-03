"use client"

import Link from "next/link"
import { useState } from "react"
import { BookCover } from "@/components/book-cover"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { useAccess } from "@/lib/access-context"
import { catalogEntries, type CatalogEntry } from "@/lib/catalog"
import type { WorkKind } from "@/lib/types"

const kindLabel: Record<WorkKind, string> = {
  book: "книга",
  film: "фильм",
  series: "сериал",
}

function statusBadge(entry: CatalogEntry, owned: boolean) {
  if (entry.status === "soon") {
    return {
      label: "Скоро",
      className: "border-white/15 bg-black/35 text-[#d7cbb6]",
    }
  }
  if (owned) {
    return {
      label: "Открыт",
      className: "border-[#d4a05a]/40 bg-[#d4a05a]/15 text-[#f0d7a8]",
    }
  }
  return {
    label: "Закрыт",
    className: "border-white/20 bg-black/40 text-[#f4efe4]",
  }
}

export function WorldCatalog({ kind }: { kind?: WorkKind } = {}) {
  const { canAccessDepth, followSoon, ready, status, syncError, waitlist } =
    useAccess()
  const [pendingSoon, setPendingSoon] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const entries = catalogEntries().filter(entry => !kind || entry.kind === kind)

  async function onWaitlist(catalogId: string) {
    setPendingSoon(catalogId)
    setMessage(null)
    const result = await followSoon(catalogId)
    setPendingSoon(null)
    setMessage(
      result.ok
        ? "Записали интерес — сообщим, когда мир появится."
        : (result.error ?? "Не удалось записаться")
    )
  }

  return (
    <div className="space-y-8">
      <EchoPanel className="space-y-3">
        <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
          Книги, фильмы и сериалы
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          {kind === "book" ? "Книги" : kind === "film" ? "Фильмы" : kind === "series" ? "Сериалы" : "Каталог Листории"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#d7cbb6]/85 sm:text-base">
          Здесь живут подготовленные истории: герои, места, эпохи и темы для
          разговора. Выберите произведение и посмотрите, что для него подготовлено.
          «Скоро» — истории, которые ещё предстоит подготовить.
        </p>
        <Link
          href="/room"
          className="inline-flex rounded-full bg-[#d4a05a] px-4 py-2 text-sm text-[#10241c] transition hover:bg-[#e0b36f]"
        >
          Моя комната
        </Link>
      </EchoPanel>

      <nav className="catalog-format-nav" aria-label="Разделы каталога">
        {[
          { href: "/catalog", label: "Всё", selected: !kind },
          { href: "/catalog/books", label: "Книги", selected: kind === "book" },
          { href: "/catalog/films", label: "Фильмы", selected: kind === "film" },
          { href: "/catalog/series", label: "Сериалы", selected: kind === "series" },
        ].map(item => <Link key={item.href} href={item.href} aria-current={item.selected ? "page" : undefined}>{item.label}</Link>)}
      </nav>

      {ready && status !== "ok" && syncError ? (
        <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-[#f0d7a8]">
          {syncError}
          {status === "unauthorized"
            ? " Откройте сайт, войдя в Cursor — иначе миры остаются закрытыми."
            : null}
        </p>
      ) : null}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {entries.map((entry) => {
          const owned =
            entry.status === "live" && entry.workId
              ? canAccessDepth(entry.workId)
              : false
          const badge = statusBadge(entry, owned)
          const waiting = waitlist.includes(entry.id)
          const body = (
            <>
              <div className="relative">
                <BookCover
                  title={entry.title}
                  author={entry.author}
                  tone={entry.coverTone}
                  coverSrc={entry.coverSrc}
                  compact
                />
                <span
                  className={`absolute right-2 top-2 rounded-full border px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <div className="space-y-1 px-0.5">
                <p className="text-[11px] text-[#d7cbb6]/75">
                  {kindLabel[entry.kind]}
                  {entry.year ? ` · ${entry.year}` : ""}
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-base leading-snug text-[#f4efe4] sm:text-lg">
                  {entry.title}
                </h2>
                {entry.author ? (
                  <p className="text-xs text-[#d4a05a]/90">{entry.author}</p>
                ) : null}
                <p className="line-clamp-2 text-xs leading-5 text-[#d7cbb6]/85">
                  {entry.blurb}
                </p>
              </div>
            </>
          )

          if (entry.status === "live" && entry.workId) {
            return (
              <div
                key={entry.id}
                className="space-y-2.5 rounded-2xl border border-white/10 bg-black/20 p-2.5 sm:p-3"
              >
                <Link
                  href={`/work/${entry.workId}`}
                  className="group block space-y-2.5"
                >
                  {body}
                </Link>
                <div className="flex flex-wrap gap-2 px-0.5">
                  {owned ? (
                    <Link
                      href={`/work/${entry.workId}`}
                      className="rounded-full border border-[#d4a05a]/35 bg-[#d4a05a]/10 px-2.5 py-1 text-[11px] text-[#f0d7a8]"
                    >
                      Войти в мир
                    </Link>
                  ) : (
                    <Link
                      href={`/work/${entry.workId}?tab=bookmark`}
                      className="rounded-full bg-[#d4a05a] px-2.5 py-1 text-[11px] text-[#10241c]"
                    >
                      Посмотреть мир
                    </Link>
                  )}
                </div>
              </div>
            )
          }

          return (
            <div
              key={entry.id}
              className="space-y-2.5 rounded-2xl border border-dashed border-white/15 bg-black/15 p-2.5 sm:p-3"
            >
              {body}
              <div className="flex flex-wrap gap-2 px-0.5">
                <button
                  type="button"
                  disabled={!ready || waiting || pendingSoon === entry.id}
                  onClick={() => void onWaitlist(entry.id)}
                  className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[11px] text-[#f4efe4] transition hover:bg-white/5 disabled:opacity-60"
                >
                  {waiting
                    ? "В листе ожидания"
                    : pendingSoon === entry.id
                      ? "Записываем…"
                      : "В лист ожидания"}
                </button>
              </div>
            </div>
          )
        })}
      </section>

      {message ? <p className="text-sm text-[#d7cbb6]">{message}</p> : null}

      {!ready ? (
        <p className="text-sm text-[#d7cbb6]/70">Сверяем доступ…</p>
      ) : (
        <EchoPanel>
          <EchoSectionTitle
            title="У каждой истории — свой мир"
            subtitle="Одна знакомая комната, множество новых путешествий."
          />
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[#d7cbb6]/85">
            <li>
              Полка хранит закладки, дневник — личные мысли и впечатления.
            </li>
            <li>
              Подготовленные миры дополняют историю портретами, связями героев,
              местами и хронологией.
            </li>
            <li>Герои и события раскрываются постепенно, до твоей закладки.</li>
          </ul>
        </EchoPanel>
      )}
    </div>
  )
}
