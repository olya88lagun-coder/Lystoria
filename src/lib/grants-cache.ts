import {
  loadWorldGrants,
  type StoredGrant,
} from "@/lib/access-server"

type CacheEntry = {
  expiresAt: number
  grants: Record<string, StoredGrant>
}

const TTL_MS = 15_000
const cache = new Map<string, CacheEntry>()

function cacheKey(
  viewerSub: string,
  email: string | null | undefined,
  emailVerified?: boolean
) {
  return `${viewerSub}:${(email ?? "").trim().toLowerCase()}:${emailVerified === false ? "0" : "1"}`
}

/**
 * Short TTL cache so a cast/atlas page does not hit Postgres once per image.
 */
export async function loadWorldGrantsCached(
  viewerSub: string,
  options: { email?: string | null; emailVerified?: boolean } = {}
): Promise<Record<string, StoredGrant>> {
  const key = cacheKey(viewerSub, options.email, options.emailVerified)
  const hit = cache.get(key)
  const now = Date.now()
  if (hit && hit.expiresAt > now) {
    return hit.grants
  }
  const grants = await loadWorldGrants(viewerSub, options)
  cache.set(key, { grants, expiresAt: now + TTL_MS })
  return grants
}

/** Drop cache after checkout / access mutations. */
export function invalidateWorldGrantsCache(
  viewerSub: string,
  email?: string | null
) {
  if (email !== undefined) {
    cache.delete(cacheKey(viewerSub, email))
    return
  }
  for (const key of cache.keys()) {
    if (key.startsWith(`${viewerSub}:`)) cache.delete(key)
  }
}
