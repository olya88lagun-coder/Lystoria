import "server-only"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { randomToken, sha256Hex, safeEqualHex } from "@/lib/auth/crypto"
import { viewerSubForEmail } from "@/lib/auth/email"

export const SESSION_COOKIE = "lystoria_session"
const SESSION_DAYS = 30

export type EmailSession = {
  id: string
  viewerSub: string
  email: string
}

function sessionPepper(): string {
  return process.env.AUTH_SESSION_SECRET?.trim() || "dev-only-auth-session-secret"
}

export function hashSessionToken(token: string): string {
  return sha256Hex(`${sessionPepper()}:${token}`)
}

export async function createEmailSession(email: string): Promise<{ token: string; session: EmailSession }> {
  const id = randomToken(18)
  const token = randomToken(32)
  const viewerSub = viewerSubForEmail(email)
  const tokenHash = hashSessionToken(token)
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await sql(
    `INSERT INTO auth_sessions (id, viewer_sub, email, token_hash, expires_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, viewerSub, email, tokenHash, expiresAt.toISOString()]
  )
  return { token, session: { id, viewerSub, email } }
}

export async function readEmailSessionFromToken(token: string | undefined | null): Promise<EmailSession | null> {
  if (!token) return null
  const tokenHash = hashSessionToken(token)
  const rows = await sql<{ id: string; viewer_sub: string; email: string; token_hash: string; expires_at: string }>(
    `SELECT id, viewer_sub, email, token_hash, expires_at
     FROM auth_sessions
     WHERE token_hash = $1
     LIMIT 1`,
    [tokenHash]
  )
  const row = rows[0]
  if (!row) return null
  if (!safeEqualHex(row.token_hash, tokenHash)) return null
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await sql(`DELETE FROM auth_sessions WHERE id = $1`, [row.id])
    return null
  }
  return { id: row.id, viewerSub: row.viewer_sub, email: row.email }
}

export async function revokeEmailSession(token: string | undefined | null): Promise<void> {
  if (!token) return
  const tokenHash = hashSessionToken(token)
  await sql(`DELETE FROM auth_sessions WHERE token_hash = $1`, [tokenHash])
}

export function sessionCookieOptions(maxAgeSec: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || Boolean(process.env.LYSTORIA_STANDALONE),
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSec,
  }
}

export async function readSessionCookieToken(): Promise<string | undefined> {
  const jar = await cookies()
  return jar.get(SESSION_COOKIE)?.value
}

export async function setSessionCookie(token: string): Promise<void> {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, sessionCookieOptions(SESSION_DAYS * 24 * 60 * 60))
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, "", sessionCookieOptions(0))
}
