import { NextResponse } from "next/server"
import {
  listActivePlans,
  listWaitlist,
  loadWorldGrants,
} from "@/lib/access-server"
import { guardJsonPost, isGuardResponse } from "@/lib/api-guard"
import { catalogEntries } from "@/lib/catalog"
import { PLAN_OFFERS } from "@/lib/plans"

type AccessBody = Record<string, never>

/** Seed personal-beta grants and return catalog + access map for the viewer. */
export async function POST(request: Request) {
  const guarded = await guardJsonPost<AccessBody>(request, "access")
  if (isGuardResponse(guarded)) return guarded

  const { identity } = guarded

  try {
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
