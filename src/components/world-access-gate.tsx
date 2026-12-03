"use client"

import Link from "next/link"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"

export function WorldAccessGate({
  title = "Закрытый мир",
  subtitle = "Герои, атлас и глубокий разбор открываются с доступом к курируемому миру.",
}: {
  title?: string
  subtitle?: string
}) {
  return (
    <EchoPanel className="space-y-4">
      <EchoSectionTitle title={title} subtitle={subtitle} />
      <p className="text-sm leading-6 text-[#d7cbb6]/85">
        Закладка, дневник и тонкий собеседник остаются. Курируемый слой — после
        входа Cursor и доступа к миру из каталога.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/catalog"
          className="inline-flex rounded-full bg-[#d4a05a] px-4 py-2 text-sm text-[#10241c] transition hover:bg-[#e0b36f]"
        >
          Личная библиотека
        </Link>
        <Link
          href="/room"
          className="inline-flex rounded-full border border-white/15 px-4 py-2 text-sm text-[#f4efe4] transition hover:bg-white/5"
        >
          В комнату
        </Link>
      </div>
    </EchoPanel>
  )
}
