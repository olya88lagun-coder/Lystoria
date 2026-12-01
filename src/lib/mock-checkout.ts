/**
 * Mock checkout may write paid grants only on a bare local/dev process.
 * Published hosts (Cursor apps / Vercel) never invent entitlements — even if
 * someone sets ECHO_MOCK_CHECKOUT on the host.
 */
export function isMockCheckoutArmed(): boolean {
  const hosted =
    Boolean(process.env.CURSOR_APP_ID?.trim()) ||
    Boolean(process.env.VERCEL?.trim())
  if (hosted) return false
  return true
}
