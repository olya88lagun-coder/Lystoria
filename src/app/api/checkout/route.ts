import { NextResponse } from "next/server"
import {
  addWaitlist,
  grantWorldAccess,
  listActivePlans,
  listWaitlist,
  loadWorldGrants,
  savePlanEntitlement,
} from "@/lib/access-server"
import { invalidateWorldGrantsCache } from "@/lib/grants-cache"
import { guardJsonPost, isGuardResponse } from "@/lib/api-guard"
import { catalogEntries } from "@/lib/catalog"
import { isMockCheckoutArmed } from "@/lib/mock-checkout"
import { getPlan, type PlanId } from "@/lib/plans"

type CheckoutBody = {
  action?: "purchase" | "waitlist"
  planId?: string
  catalogId?: string
}

/**
 * Waitlist always works.
 * Purchase grants only when mock checkout is armed (local / explicit flag).
 * Hosted apps without arming get a clear «payment coming» response — no fake paid access.
 */
export async function POST(request: Request) {
  const guarded = await guardJsonPost<CheckoutBody>(request, "checkout")
  if (isGuardResponse(guarded)) return guarded

  const { identity, body } = guarded
  const action = body.action ?? "purchase"

  try {
    if (action === "waitlist") {
      if (!body.catalogId?.trim()) {
        return NextResponse.json(
          { error: "Нужен catalogId для листа ожидания" },
          { status: 400 }
        )
      }
      const entry = catalogEntries().find((item) => item.id === body.catalogId)
      if (!entry || entry.status !== "soon") {
        return NextResponse.json(
          { error: "В лист ожидания можно только тизеры «скоро»" },
          { status: 400 }
        )
      }
      await addWaitlist(identity.sub, entry.id)
      return NextResponse.json(
        {
          ok: true,
          waitlist: await listWaitlist(identity.sub),
        },
        { headers: { "cache-control": "private, no-store" } }
      )
    }

    const plan = getPlan(body.planId ?? "")
    if (!plan) {
      return NextResponse.json(
        { error: "Неизвестный план. Доступны world-chernobyl и echo-club." },
        { status: 400 }
      )
    }

    if (!isMockCheckoutArmed()) {
      return NextResponse.json(
        {
          ok: false,
          mode: "unavailable",
          plan: {
            id: plan.id,
            title: plan.title,
            priceRub: plan.priceRub,
          },
          error:
            "Оплата ещё не подключена. Доступ к платным мирам появится с ЮKassa — без демо-грантов на сервере.",
        },
        { status: 503 }
      )
    }

    const source = "mock-checkout"
    const endsAt =
      plan.durationDays != null
        ? new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000)
        : null

    await savePlanEntitlement(identity.sub, plan.id as PlanId, source, endsAt)
    for (const workId of plan.workIds) {
      await grantWorldAccess(identity.sub, workId, plan.access, source)
    }
    invalidateWorldGrantsCache(identity.sub, identity.email)

    const grants = await loadWorldGrants(identity.sub, {
      email: identity.email,
      emailVerified: identity.emailVerified,
    })
    const plans = await listActivePlans(identity.sub)

    return NextResponse.json(
      {
        ok: true,
        mode: "mock",
        plan: {
          id: plan.id,
          title: plan.title,
          priceRub: plan.priceRub,
          endsAt: endsAt?.toISOString() ?? null,
        },
        grants,
        plans,
        notice:
          "Локальный mock-checkout: доступ записан только потому что сервер явно разрешил демо-оплату.",
      },
      { headers: { "cache-control": "private, no-store" } }
    )
  } catch {
    return NextResponse.json(
      { error: "Не удалось завершить оформление" },
      { status: 500 }
    )
  }
}
