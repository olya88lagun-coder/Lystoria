import { readFile, stat } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { requireIdentity } from "../../../../../cursor/identity"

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
 * Serve curated artwork from /public behind the same identity gate as the app.
 * Hosted private apps often fail plain /portraits/... fetches; /api/media keeps
 * cookies on the request and streams the file.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const identity = await requireIdentity(request)
  if (identity instanceof Response) return identity

  const parts = (await context.params).path ?? []
  if (parts.length === 0 || parts.some((part) => part === ".." || part === ".")) {
    return NextResponse.json({ error: "Некорректный путь" }, { status: 400 })
  }

  const publicRoot = path.resolve(process.cwd(), "public")
  const filePath = path.resolve(publicRoot, ...parts)
  if (!filePath.startsWith(publicRoot + path.sep)) {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 })
  }

  try {
    const info = await stat(filePath)
    if (!info.isFile()) {
      return NextResponse.json({ error: "Не найдено" }, { status: 404 })
    }
    const ext = path.extname(filePath).toLowerCase()
    const type = MIME[ext]
    if (!type) {
      return NextResponse.json({ error: "Тип файла не поддерживается" }, { status: 415 })
    }
    const body = await readFile(filePath)
    return new NextResponse(body, {
      status: 200,
      headers: {
        "content-type": type,
        "content-length": String(body.byteLength),
        "cache-control": "private, max-age=86400",
      },
    })
  } catch {
    return NextResponse.json({ error: "Не найдено" }, { status: 404 })
  }
}
