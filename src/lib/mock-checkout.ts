/**
 * Mock checkout may write paid grants only in local/dev or when explicitly armed.
 * Published hosts without ECHO_MOCK_CHECKOUT must not invent entitlements.
 */
export function isMockCheckoutArmed(): boolean {
  if (process.env.ECHO_MOCK_CHECKOUT?.trim() === "1") return true
  // Same hosted signals as cursor/identity local-sim path.
  const hosted =
    Boolean(process.env.CURSOR_APP_ID?.trim()) ||
    Boolean(process.env.VERCEL?.trim())
  return !hosted
}
