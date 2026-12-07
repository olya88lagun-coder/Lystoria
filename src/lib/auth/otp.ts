import "server-only"
import { sql } from "@/lib/db"
import { randomOtpCode, sha256Hex, safeEqualHex } from "@/lib/auth/crypto"

const CODE_TTL_MS = 10 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000
const MAX_ATTEMPTS = 5

function codePepper(): string {
  return process.env.AUTH_SESSION_SECRET?.trim() || "dev-only-auth-session-secret"
}

export function hashOtpCode(email: string, code: string): string {
  return sha256Hex(`${codePepper()}:otp:${email}:${code}`)
}

export type IssueCodeResult =
  | { ok: true; code: string; cooldownSec: 0 }
  | { ok: false; error: string; retryAfterSec?: number }

export async function issueLoginCode(email: string): Promise<IssueCodeResult> {
  const existing = await sql<{ created_at: string }>(
    `SELECT created_at FROM auth_login_codes WHERE email = $1 LIMIT 1`,
    [email]
  )
  const prev = existing[0]
  if (prev) {
    const age = Date.now() - new Date(prev.created_at).getTime()
    if (age >= 0 && age < RESEND_COOLDOWN_MS) {
      return {
        ok: false,
        error: "Код уже отправлен. Подождите минуту перед новой попыткой.",
        retryAfterSec: Math.ceil((RESEND_COOLDOWN_MS - age) / 1000),
      }
    }
  }

  const code = randomOtpCode()
  const codeHash = hashOtpCode(email, code)
  const expiresAt = new Date(Date.now() + CODE_TTL_MS)
  await sql(
    `INSERT INTO auth_login_codes (email, code_hash, expires_at, attempts, created_at)
     VALUES ($1, $2, $3, 0, NOW())
     ON CONFLICT (email) DO UPDATE SET
       code_hash = EXCLUDED.code_hash,
       expires_at = EXCLUDED.expires_at,
       attempts = 0,
       created_at = NOW()`,
    [email, codeHash, expiresAt.toISOString()]
  )
  return { ok: true, code, cooldownSec: 0 }
}

export type VerifyCodeResult =
  | { ok: true }
  | { ok: false; error: string }

export async function verifyLoginCode(email: string, code: string): Promise<VerifyCodeResult> {
  const cleaned = code.replace(/\s+/g, "")
  if (!/^\d{6}$/.test(cleaned)) {
    return { ok: false, error: "Введите шестизначный код из письма." }
  }

  const rows = await sql<{ code_hash: string; expires_at: string; attempts: number }>(
    `SELECT code_hash, expires_at, attempts FROM auth_login_codes WHERE email = $1 LIMIT 1`,
    [email]
  )
  const row = rows[0]
  if (!row) {
    return { ok: false, error: "Сначала запросите код на эту почту." }
  }
  if (row.attempts >= MAX_ATTEMPTS) {
    await sql(`DELETE FROM auth_login_codes WHERE email = $1`, [email])
    return { ok: false, error: "Слишком много попыток. Запросите новый код." }
  }
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await sql(`DELETE FROM auth_login_codes WHERE email = $1`, [email])
    return { ok: false, error: "Срок кода истёк. Запросите новый." }
  }

  const expected = hashOtpCode(email, cleaned)
  if (!safeEqualHex(row.code_hash, expected)) {
    await sql(
      `UPDATE auth_login_codes SET attempts = attempts + 1 WHERE email = $1`,
      [email]
    )
    return { ok: false, error: "Неверный код. Проверьте письмо и попробуйте снова." }
  }

  await sql(`DELETE FROM auth_login_codes WHERE email = $1`, [email])
  return { ok: true }
}
