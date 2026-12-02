import { createHash } from "node:crypto"
import { readFile, stat } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"
import { loadWorldGrantsCached } from "@/lib/grants-cache"
import { guestFreeGrants } from "@/lib/guest-access"
import {
  clientKeyFromRequest,
  consumeRateLimitShared,
} from "@/lib/http-limits"
import { canReadMediaPath } from "@/lib/media-access"
import { getIdentity } from "../../../../../cursor/identity"

export const runtime = "nodejs"

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
}

function isPublicShelfAsset(parts: string[]): boolean {
  return parts[0] === "covers" || parts[0] === "brand"
}

/**
 * Serve curated artwork from content/media (not public/) behind identity,
 * closed-world grants, and shared rate limits.
 * Shelf covers and brand art stay readable for anonymous public visitors.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const parts = (await context.params).path ?? []
  if (parts.length === 0 || parts.some((part) => part === ".." || part === ".")) {
    return NextResponse.json({ error: "Некорректный путь" }, { status: 400 })
  }

  const identity = await getIdentity(request)
  const viewerKey = identity.verified ? identity.sub : "guest"
  const policy = API_ROUTE_POLICIES.media
  const rateKey = `${policy.id}:${clientKeyFromRequest(request, viewerKey)}`
  const rate = await consumeRateLimitShared(
    rateKey,
    Date.now(),
    policy.rateLimit
  )
  if (!rate.ok) {
    return NextResponse.json(
      {
        error: policy.rateLimitMessage,
        retryAfterSec: rate.retryAfterSec,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    )
  }

  if (!identity.verified && !isPublicShelfAsset(parts)) {
    return NextResponse.json(
      { error: "Нужен вход Cursor для этого файла" },
      { status: 401 }
    )
  }

  try {
    const grants = identity.verified
      ? await loadWorldGrantsCached(identity.sub, {
          email: identity.email,
          emailVerified: identity.emailVerified,
        })
      : guestFreeGrants()

    const allowed = canReadMediaPath(parts, grants)
    if (!allowed.ok) {
      return NextResponse.json(
        { error: allowed.error },
        { status: allowed.status }
      )
    }

    const mediaRoot = path.resolve(process.cwd(), "content/media")
    const filePath = path.resolve(mediaRoot, ...parts)
    if (!filePath.startsWith(mediaRoot + path.sep)) {
      return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 })
    }

    const info = await stat(filePath)
    if (!info.isFile()) {
      return NextResponse.json({ error: "Не найдено" }, { status: 404 })
    }
    const ext = path.extname(filePath).toLowerCase()
    const type = MIME[ext]
    if (!type) {
      return NextResponse.json({ error: "Тип файла не поддерживается" }, { status: 415 })
    }

    const etag = `"${createHash("sha1")
      .update(`${filePath}:${info.size}:${info.mtimeMs}`)
      .digest("base64url")}"`
    if (request.headers.get("if-none-match") === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          etag,
          "cache-control": "private, max-age=604800, stale-while-revalidate=86400",
        },
      })
    }

    const body = await readFile(filePath)
    return new NextResponse(body, {
      status: 200,
      headers: {
        "content-type": type,
        "content-length": String(body.byteLength),
        etag,
        "cache-control": "private, max-age=604800, stale-while-revalidate=86400",
      },
    })
  } catch {
    return NextResponse.json({ error: "Не найдено" }, { status: 404 })
  }
}
