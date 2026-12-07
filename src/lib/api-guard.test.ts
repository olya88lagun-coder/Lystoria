import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { API_ROUTE_POLICIES } from "@/lib/api-guard"

const apiRoot = join(process.cwd(), "src/app/api")

function listRouteFiles(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      out.push(...listRouteFiles(full))
      continue
    }
    if (name === "route.ts" || name === "route.js") {
      out.push(full)
    }
  }
  return out
}

describe("API route policies", () => {
  it("declares identity + rate limit + body cap for every known route", () => {
    expect(Object.keys(API_ROUTE_POLICIES).sort()).toEqual(
      ["access", "ai", "auth", "checkout", "media", "progress", "world"].sort()
    )
    for (const [id, policy] of Object.entries(API_ROUTE_POLICIES)) {
      if (id !== "media") {
        expect(policy.maxBodyBytes).toBeGreaterThan(0)
      }
      expect(policy.rateLimit.maxRequests).toBeGreaterThan(0)
      expect(policy.rateLimit.windowMs).toBeGreaterThan(0)
    }
  })

  it("forces mutating app/api routes through guardJsonPost (no raw request.json)", () => {
    const routes = listRouteFiles(apiRoot)
    expect(routes.length).toBeGreaterThan(0)

    for (const file of routes) {
      const source = readFileSync(file, "utf8")
      // Health is public and read-only; it has no mutating body to guard.
      if (file === join(apiRoot, "health", "route.ts")) {
        expect(source, file).toMatch(/export\s+async\s+function\s+GET\s*\(/)
        expect(source, file).not.toMatch(/export\s+(?:async\s+)?function\s+(?:POST|PUT|PATCH|DELETE)\s*\(/)
        expect(source, file).not.toMatch(/(?:request|req)\.json\s*\(/)
        continue
      }
      // GET media stream resolves viewer optionally (covers/brand allow guests).
      if (file.includes(`${join("api", "media")}`)) {
        expect(source, file).toContain("resolveViewer")
        continue
      }
      // Auth OTP routes use the auth policy + limited JSON helper, not guardJsonPost.
      if (file.includes(`${join("api", "auth")}`)) {
        expect(source, file).toMatch(/API_ROUTE_POLICIES\.auth|readLimitedJsonBody|guardJsonPost/)
        expect(source, file).not.toMatch(/request\.json\s*\(/)
        continue
      }
      expect(source, file).toMatch(/guardJsonPost(AllowGuest)?/)
      expect(source, file).not.toMatch(/request\.json\s*\(/)
      expect(source, file).not.toMatch(/req\.json\s*\(/)
    }
  })
})
