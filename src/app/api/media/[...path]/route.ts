import { createHash } from "node:crypto"
import { readFile, stat } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"
import { loadWorldGrantsCached } from "@/lib/grants-cache"
import { guestFreeGrants, isGuestFreeWorld } from "@/lib/guest-access"
import {
  clientKeyFromRequest,
  consumeRateLimitShared,
} from "@/lib/http-limits"
import { canReadMediaPath } from "@/lib/media-access"
import { canOpenArrivalAnalysis, requiresArrivalFullView } from "@/lib/arrival-workspace"
import { canOpenPoetsAnalysis, requiresPoetsFullView } from "@/lib/poets-workspace"
import { canOpenTrumanAnalysis, requiresTrumanFullView } from "@/lib/truman-workspace"
import { canOpenShawshankAnalysis, requiresShawshankFullView } from "@/lib/shawshank-workspace"
import {
  canOpenShutterIslandAnalysis,
  requiresShutterIslandFullView,
} from "@/lib/shutter-island-workspace"
import {
  canOpenStalkerAnalysis,
  requiresStalkerFullView,
} from "@/lib/stalker-workspace"
import { canOpenPrestigeAnalysis, requiresPrestigeFullView } from "@/lib/prestige-workspace"
import { loadServerBookmark } from "@/lib/progress-server"
import { resolveViewer } from "@/lib/auth/viewer"

export const runtime = "nodejs"

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
}

/**
 * Serve curated artwork from content/media (not public/) behind identity,
 * closed-world grants, and shared rate limits.
 * Public anonymous visitors use the free personal-beta grant set, so free-world
 * portraits/places/atmospheres load; paid worlds stay locked without identity.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const parts = (await context.params).path ?? []
  if (parts.length === 0 || parts.some((part) => part === ".." || part === ".")) {
    return NextResponse.json({ error: "Некорректный путь" }, { status: 400 })
  }

  const identity = await resolveViewer(request)
  const viewerKey = identity?.sub ?? "guest"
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

  try {
    const grants = identity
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

    if (
      requiresPrestigeFullView(parts) ||
      requiresArrivalFullView(parts) ||
      requiresPoetsFullView(parts) ||
      requiresTrumanFullView(parts) ||
      requiresShawshankFullView(parts) ||
      requiresShutterIslandFullView(parts) ||
      requiresStalkerFullView(parts)
    ) {
      const workId = requiresPoetsFullView(parts) ? "dead-poets-society" : requiresTrumanFullView(parts) ? "truman-show" : requiresShawshankFullView(parts) ? "shawshank-redemption" : requiresStalkerFullView(parts)
        ? "stalker"
        : requiresShutterIslandFullView(parts)
          ? "shutter-island"
          : requiresArrivalFullView(parts)
            ? "arrival"
            : "the-prestige"
      // Free worlds unlock post-view art by local/server bookmark without forcing
      // a paid grant. Paid exemplars require a signed-in viewer with full view.
      if (!isGuestFreeWorld(workId)) {
        if (!identity) {
          return NextResponse.json({ error: "Сначала войдите и отметьте полный просмотр фильма" }, { status: 403 })
        }
        const stage = identity.stage === "preview" ? "preview" : "production"
        const bookmark = await loadServerBookmark(identity.sub, workId, stage)
        const open =
          workId === "stalker"
            ? canOpenStalkerAnalysis
            : workId === "dead-poets-society" ? canOpenPoetsAnalysis : workId === "truman-show" ? canOpenTrumanAnalysis : workId === "shawshank-redemption" ? canOpenShawshankAnalysis : workId === "shutter-island"
              ? canOpenShutterIslandAnalysis
              : workId === "arrival"
                ? canOpenArrivalAnalysis
                : canOpenPrestigeAnalysis
        if (!bookmark || !open(bookmark)) {
          return NextResponse.json({ error: "Материалы откроются после полного просмотра фильма" }, { status: 403 })
        }
      }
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
