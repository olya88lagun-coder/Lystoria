/** Normalize and validate an email for auth. Returns null if unusable. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null
  const email = raw.trim().toLowerCase()
  if (email.length < 5 || email.length > 254) return null
  // Practical check — not a full RFC parser.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  return email
}

export function viewerSubForEmail(email: string): string {
  return `email:${email}`
}
