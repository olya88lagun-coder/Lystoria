import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto"

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex")
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url")
}

export function randomOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0")
}

export function safeEqualHex(a: string, b: string): boolean {
  try {
    const left = Buffer.from(a, "utf8")
    const right = Buffer.from(b, "utf8")
    if (left.length !== right.length) return false
    return timingSafeEqual(left, right)
  } catch {
    return false
  }
}
