import { liveClosedWorldIds } from "@/lib/catalog"

export type PlanId = "world-chernobyl" | "echo-club"

export type PlanOffer = {
  id: PlanId
  title: string
  blurb: string
  priceRub: number
  /** Worlds unlocked by this offer. */
  workIds: string[]
  access: "owned" | "plan"
  /** Days of club access; null = one-time forever. */
  durationDays: number | null
  badge: string
}

export const PLAN_OFFERS: PlanOffer[] = [
  {
    id: "world-chernobyl",
    title: "Мир «Чернобыль»",
    blurb:
      "Разово открыть курируемый сериальный эталон: герои, атлас АЭС/Припять/власть и режим «Разобраться».",
    priceRub: 490,
    workIds: ["chernobyl"],
    access: "owned",
    durationDays: null,
    badge: "разово",
  },
  {
    id: "echo-club",
    title: "Клуб миров Эхо",
    blurb:
      "Все живые закрытые миры на 30 дней. Полка и закладки без изменений — кураторский слой по подписке.",
    priceRub: 990,
    workIds: liveClosedWorldIds(),
    access: "plan",
    durationDays: 30,
    badge: "на 30 дней",
  },
]

export function getPlan(id: string): PlanOffer | undefined {
  return PLAN_OFFERS.find((plan) => plan.id === id)
}

/** Worlds gifted for personal library use without checkout. */
export function personalBetaWorldIds(): string[] {
  return ["master-and-margarita", "chernobyl", "beartown", "friends"]
}
