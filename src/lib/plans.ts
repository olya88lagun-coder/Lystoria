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
    title: "Клуб миров Листории",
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

/**
 * Free personal-beta worlds gifted without checkout.
 *
 * Temporary (no public sign-in on VPS): every live closed world is open so the
 * creator can review the full site. After sign-in, shrink to the permanent free
 * set in docs/superpowers/specs/2026-12-07-access-free-paid-notes.md.
 */
export function freePersonalBetaWorldIds(): string[] {
  return liveClosedWorldIds()
}

/** @deprecated Use freePersonalBetaWorldIds or owner seed via isLibraryOwner. */
export function personalBetaWorldIds(): string[] {
  return freePersonalBetaWorldIds()
}

/** Full personal library for the owner — every live closed world. */
export function ownerLibraryWorldIds(): string[] {
  return liveClosedWorldIds()
}

/** Worlds to seed for this viewer without checkout. */
export function seededLibraryWorldIds(isOwner: boolean): string[] {
  return isOwner ? ownerLibraryWorldIds() : freePersonalBetaWorldIds()
}
