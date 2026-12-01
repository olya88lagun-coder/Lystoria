"use client"

import Link from "next/link"
import { useState } from "react"
import { EchoPanel, EchoSectionTitle } from "@/components/echo-surface"
import { useAccess } from "@/lib/access-context"
import { PLAN_OFFERS } from "@/lib/plans"

export function PlansView() {
  const { buyPlan, canAccessDepth, plans, ready } = useAccess()
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onBuy(planId: string) {
    setPendingId(planId)
    setNotice(null)
    setError(null)
    const result = await buyPlan(planId)
    setPendingId(null)
    if (!result.ok) {
      setError(result.error ?? "Не удалось оформить")
      return
    }
    setNotice(result.notice ?? "Доступ открыт.")
  }

  return (
    <div className="space-y-8">
      <EchoPanel className="space-y-3">
        <p className="text-sm uppercase tracking-[0.22em] text-[#d4a05a]/90">
          Планы доступа
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#f4efe4] sm:text-5xl">
          Открыть закрытый мир
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#d7cbb6]/85 sm:text-base">
          Платим за курацию, не за токены. Сейчас демо-оплата без карты: доступ
          записывается сразу. На личном этапе бесплатны «Мастер и Маргарита»,
          «Медвежий угол» и «Друзья»; «Чернобыль» — через план.
        </p>
      </EchoPanel>

      <section className="grid gap-5 lg:grid-cols-2">
        {PLAN_OFFERS.map((offer) => {
          const already =
            offer.workIds.length > 0 &&
            offer.workIds.every((id) => canAccessDepth(id))
          const activePlan = plans.some((p) => p.plan_id === offer.id)
          return (
            <EchoPanel key={offer.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <EchoSectionTitle
                  title={offer.title}
                  subtitle={offer.blurb}
                />
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.14em] text-[#d7cbb6]">
                  {offer.badge}
                </span>
              </div>
              <p className="font-[family-name:var(--font-display)] text-3xl text-[#f4efe4]">
                {offer.priceRub} ₽
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pendingId === offer.id || !ready}
                  onClick={() => void onBuy(offer.id)}
                  className="rounded-full bg-[#d4a05a] px-4 py-2 text-sm text-[#10241c] transition hover:bg-[#e0b36f] disabled:opacity-50"
                >
                  {pendingId === offer.id
                    ? "Оформляем…"
                    : already
                      ? "Уже открыто"
                      : "Запросить оплату"}
                </button>
                {offer.workIds.includes("chernobyl") ? (
                  <Link
                    href="/work/chernobyl"
                    className="rounded-full border border-white/15 px-4 py-2 text-sm text-[#f4efe4] hover:bg-white/5"
                  >
                    К Чернобылю
                  </Link>
                ) : null}
              </div>
              {already || activePlan ? (
                <p className="text-xs text-[#d7cbb6]/70">
                  {activePlan
                    ? "План уже активен на вашем аккаунте."
                    : "Миры из этого плана уже открыты."}
                </p>
              ) : null}
            </EchoPanel>
          )
        })}
      </section>

      {notice ? (
        <p className="rounded-2xl border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-4 py-3 text-sm text-[#f0d7a8]">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-2xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-100">
          {error}
        </p>
      ) : null}

      <EchoPanel className="space-y-2">
        <EchoSectionTitle
          title="Что входит"
          subtitle="Свободный слой остаётся. Платный — кураторская глубина."
        />
        <ul className="space-y-2 text-sm leading-6 text-[#d7cbb6]/85">
          <li>Свободно: полка, закладка, дневник, тонкий собеседник.</li>
          <li>
            С миром: герои, атлас, «Разобраться», полный каркас без спойлеров.
          </li>
          <li>
            Боевая оплата (ЮKassa) ещё не подключена: на сервере платные гранты
            без платежа больше не выдаются.
          </li>
        </ul>
      </EchoPanel>
    </div>
  )
}
