"use client"

import Link from "next/link"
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
      className:
        "border-white/15 bg-black/35 text-[#d7cbb6]",
    }
  }
  if (owned) {
    return {
      label: "Открыт",
      className:
        "border-[#d4a05a]/40 bg-[#d4a05a]/15 text-[#f0d7a8]",
    }
  }
  return {
    label: "Закрыт",
    className: "border-white/20 bg-black/40 text-[#f4efe4]",
  }
}

export function WorldCatalog() {
  const { canAccessDepth, ready } = useAccess()
  const entries = catalogEntries()

  return (
    <div className="space-y-8">
      <EchoPanel className="space-y-3">
        <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
          Каталог миров
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          Закрытые миры Эхо
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#d7cbb6]/85 sm:text-base">
          Полка — ваши закладки. Каталог — курируемые миры: герои, атлас и
          разбор без спойлеров. Личный этап открывает живые миры сразу; оплата
          появится позже.
        </p>
      </EchoPanel>

      <section className="grid gap-6 sm:grid-cols-2">
        {entries.map((entry) => {
          const owned =
            entry.status === "live" && entry.workId
              ? canAccessDepth(entry.workId)
              : false
          const badge = statusBadge(entry, owned)
          const body = (
            <>
              <div className="relative">
                <BookCover
                  title={entry.title}
                  author={entry.author}
                  tone={entry.coverTone}
                  coverSrc={entry.coverSrc}
                />
                <span
                  className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] backdrop-blur-sm ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <div className="space-y-2 px-1">
                <p className="text-sm text-[#d7cbb6]/75">
                  {kindLabel[entry.kind]}
                  {entry.year ? ` · ${entry.year}` : ""}
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                  {entry.title}
                </h2>
                {entry.author ? (
                  <p className="text-sm text-[#d4a05a]/90">{entry.author}</p>
                ) : null}
                <p className="text-sm leading-6 text-[#d7cbb6]/85">
                  {entry.blurb}
                </p>
              </div>
            </>
          )

          if (entry.status === "live" && entry.workId) {
            return (
              <Link
                key={entry.id}
                href={`/work/${entry.workId}`}
                className="group space-y-4 rounded-[1.6rem] border border-white/10 bg-black/20 p-4 transition hover:border-[#d4a05a]/35 hover:bg-black/30"
              >
                {body}
              </Link>
            )
          }

          return (
            <div
              key={entry.id}
              className="space-y-4 rounded-[1.6rem] border border-dashed border-white/15 bg-black/15 p-4 opacity-90"
            >
              {body}
              <p className="px-1 text-xs uppercase tracking-[0.16em] text-[#d7cbb6]/55">
                В очереди каталога — без оплаты пока
              </p>
            </div>
          )
        })}
      </section>

      {!ready ? (
        <p className="text-sm text-[#d7cbb6]/70">Сверяем доступ…</p>
      ) : (
        <EchoPanel>
          <EchoSectionTitle
            title="Как устроен доступ"
            subtitle="Тонкий слой бесплатен. Курируемый мир — по доступу."
          />
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[#d7cbb6]/85">
            <li>Свободно: полка, закладка, дневник, тонкий собеседник.</li>
            <li>
              С доступом к миру: герои, атлас, «Разобраться», полный контекст
              Эхо.
            </li>
            <li>
              Сейчас личный этап: живые миры открыты вам автоматически.
            </li>
          </ul>
        </EchoPanel>
      )}
    </div>
  )
}
