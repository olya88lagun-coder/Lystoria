/**
 * Personal-library owner: gets every live closed world without checkout.
 * Everyone else only gets the free personal-beta set (not paid worlds).
 *
 * On the published host set ECHO_LIBRARY_OWNER_EMAILS (comma-separated,
 * verified Cursor emails only). Matching uses verified identity email only —
 * never trust a client-supplied address. Local/dev uses an invented address
 * that matches cursor/identity.dev — never a real person's email in the repo.
 *
 * Owner unlock is intentionally operator configuration. Paid checkout stays
 * blocked on the hosted mock path regardless of this list.
 */
const LOCAL_DEV_OWNER_EMAILS = ["library-owner@example.com"]

function isPublishedHost(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(process.env.LYSTORIA_STANDALONE || process.env.CURSOR_APP_ID || process.env.VERCEL)
}

export function libraryOwnerEmails(): string[] {
  const fromEnv =
    process.env.ECHO_LIBRARY_OWNER_EMAILS?.split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean) ?? []
  // Never ship a default owner email on the published host.
  const defaults = isPublishedHost() ? [] : LOCAL_DEV_OWNER_EMAILS
  return [...new Set([...defaults, ...fromEnv])]
}

export function isLibraryOwner(email: string | null | undefined): boolean {
  if (!email) return false
  return libraryOwnerEmails().includes(email.trim().toLowerCase())
}
