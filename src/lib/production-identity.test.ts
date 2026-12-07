import { afterEach, describe, expect, it, vi } from "vitest"
import { getIdentity } from "../../cursor/identity"
import { isLibraryOwner, libraryOwnerEmails } from "./library-owner"

afterEach(() => vi.unstubAllEnvs())

function environment(mode: string, standalone = "") {
  vi.stubEnv("NODE_ENV", mode)
  vi.stubEnv("LYSTORIA_STANDALONE", standalone)
  vi.stubEnv("CURSOR_APP_ID", "")
  vi.stubEnv("VERCEL", "")
  vi.stubEnv("ECHO_LIBRARY_OWNER_EMAILS", "")
}

describe("production identity boundary", () => {
  it("does not impersonate the local owner on a production VPS without platform env", async () => {
    environment("production")
    expect(await getIdentity(new Request("https://lystoria.ru/api/access"))).toEqual({ verified: false, reason: "missing_header" })
    expect(libraryOwnerEmails()).toEqual([])
    expect(isLibraryOwner("library-owner@example.com")).toBe(false)
  })
  it("also refuses the simulated owner in standalone mode", async () => {
    environment("development", "1")
    expect(await getIdentity(new Request("http://localhost/api/access"))).toEqual({ verified: false, reason: "missing_header" })
    expect(libraryOwnerEmails()).toEqual([])
  })
  it("keeps simulation available for local development only", async () => {
    environment("development")
    expect(await getIdentity(new Request("http://localhost/api/access"))).toMatchObject({ verified: true, simulated: true })
    expect(isLibraryOwner("library-owner@example.com")).toBe(true)
  })
  it("retains explicitly configured owner addresses in production", () => {
    environment("production")
    vi.stubEnv("ECHO_LIBRARY_OWNER_EMAILS", "Owner@example.org")
    expect(libraryOwnerEmails()).toEqual(["owner@example.org"])
    expect(isLibraryOwner("owner@example.org")).toBe(true)
  })
  it("cannot use a made-up identity header to recover simulated privileges", async () => {
    environment("production")
    expect(await getIdentity(new Request("https://lystoria.ru/api/access", { headers: { "x-cursor-identity-v2": "fake" } }))).toMatchObject({ verified: false })
  })
})
