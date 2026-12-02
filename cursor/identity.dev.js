// Build shim for Next/Turbopack: identity.ts imports ./identity.dev.js.
// Keep in sync with identity.dev.ts (the editable simulated viewer).

export const DEV_VIEWER = {
  sub: "user:dev",
  // Invented local address — keep in sync with LOCAL_DEV_OWNER_EMAILS.
  email: "library-owner@example.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
}
