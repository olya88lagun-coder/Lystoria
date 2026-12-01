/**
 * Personal-library owner: gets every live closed world without checkout.
 * Everyone else only gets the free personal-beta set (not paid worlds).
 *
 * Override / extend with ECHO_LIBRARY_OWNER_EMAILS (comma-separated).
 */
const DEFAULT_OWNER_EMAILS = ["olya88lagun@gmail.com"]

export function libraryOwnerEmails(): string[] {
  const fromEnv =
    process.env.ECHO_LIBRARY_OWNER_EMAILS?.split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean) ?? []
  return [...new Set([...DEFAULT_OWNER_EMAILS, ...fromEnv])]
}

export function isLibraryOwner(email: string | null | undefined): boolean {
  if (!email) return false
  return libraryOwnerEmails().includes(email.trim().toLowerCase())
}
