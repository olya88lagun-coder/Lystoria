import { NextResponse } from "next/server"
import {
  listActivePlans,
  listWaitlist,
  loadWorldGrants,
} from "@/lib/access-server"
import { guardJsonPostAllowGuest, isGuardResponse } from "@/lib/api-guard"
import { catalogEntries } from "@/lib/catalog"
import { guestFreeGrants } from "@/lib/guest-access"
import { isLibraryOwner } from "@/lib/library-owner"
import { PLAN_OFFERS } from "@/lib/plans"

type AccessBody = Record<string, never>

/** Seed personal-beta grants and return catalog + access map for the viewer. */
export async function POST(request: Request) {
  const guarded = await guardJsonPostAllowGuest<AccessBody>(request, "access")
  if (isGuardResponse(guarded)) return guarded

  try {
    if (guarded.mode === "guest") {
      // Public anonymous visitors: free shelf only, no DB writes.
      return NextResponse.json(
        {
          grants: guestFreeGrants(),
          plans: [],
          waitlist: [],
          offers: PLAN_OFFERS,
          catalog: catalogEntries(),
          guest: true,
          allowAnalytics: true,
        },
        { headers: { "cache-control": "private, no-store" } }
      )
    }

    const { identity } = guarded
    const [grants, plans, waitlist] = await Promise.all([
      loadWorldGrants(identity.sub, {
        email: identity.email,
        emailVerified: identity.emailVerified,
      }),
      listActivePlans(identity.sub),
      listWaitlist(identity.sub),
    ])
    return NextResponse.json(
      {
        grants,
        plans,
        waitlist,
        // Decide server-side. Do not send owner addresses or identity to analytics.
        allowAnalytics: identity.stage === "production" && !identity.simulated &&
          !(identity.emailVerified && isLibraryOwner(identity.email)),
        offers: PLAN_OFFERS,
        catalog: catalogEntries(),
      },
      { headers: { "cache-control": "private, no-store" } }
    )
  } catch {
    return NextResponse.json(
      { error: "Не удалось загрузить доступ к мирам" },
      { status: 500 }
    )
  }
}
