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
 * Free personal-beta worlds without checkout (guests + signed-in free tier).
 * Paid exemplars (Prestige, Chernobyl) stay out of this list.
 */
export function freePersonalBetaWorldIds(): string[] {
  return [
    "anna-karenina",
    "hero-of-our-time",
    "war-and-peace",
    "east-of-eden",
    "harry-potter-film",
    "harry-potter-book",
    "master-and-margarita",
    "beartown",
    "pride-and-prejudice",
    "friends",
    "little-prince",
    "crime-and-punishment",
    "dead-souls",
    "nineteen-eighty-four",
    "arrival",
    "jane-eyre",
    "dead-poets-society",
    "truman-show",
    "shawshank-redemption",
    "shutter-island",
    "flowers-for-algernon",
    "stalker",
    "eugene-onegin",
  ]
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
