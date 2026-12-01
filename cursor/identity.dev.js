// Build shim for Next/Turbopack: identity.ts imports ./identity.dev.js.
// Keep in sync with identity.dev.ts (the editable simulated viewer).

export const DEV_VIEWER = {
  sub: "user:dev",
  // Match library owner so local depth matches personal library.
  email: "olya88lagun@gmail.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
}
