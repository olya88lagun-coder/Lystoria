import { NextResponse } from "next/server"
import { loadWorldGrants } from "@/lib/access-server"
import { guardJsonPost, isGuardResponse } from "@/lib/api-guard"
import { catalogEntries } from "@/lib/catalog"

type AccessBody = Record<string, never>

/** Seed personal-beta grants and return catalog + access map for the viewer. */
export async function POST(request: Request) {
  const guarded = await guardJsonPost<AccessBody>(request, "access")
  if (isGuardResponse(guarded)) return guarded

  const { identity } = guarded

  try {
    const grants = await loadWorldGrants(identity.sub)
    return NextResponse.json(
      {
        grants,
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
