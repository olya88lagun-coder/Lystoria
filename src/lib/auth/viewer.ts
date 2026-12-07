import "server-only"
import { getIdentity } from "../../../cursor/identity"
import {
  readEmailSessionFromToken,
  readSessionCookieToken,
} from "@/lib/auth/session"

/** App-facing signed-in viewer (email session or Cursor identity). */
export type AppIdentity = {
  verified: true
  simulated: boolean
  sub: string
  email: string
  emailVerified: boolean
  stage: "production" | "preview"
  source: "email" | "cursor"
}

export async function resolveViewer(request: Request): Promise<AppIdentity | null> {
  const cookieToken =
    parseCookie(request.headers.get("cookie"), "lystoria_session") ??
    (await readSessionCookieToken().catch(() => undefined))
  const emailSession = await readEmailSessionFromToken(cookieToken)
  if (emailSession) {
    return {
      verified: true,
      simulated: false,
      sub: emailSession.viewerSub,
      email: emailSession.email,
      emailVerified: true,
      stage: "production",
      source: "email",
    }
  }

  const cursor = await getIdentity(request)
  if (cursor.verified) {
    return {
      verified: true,
      simulated: cursor.simulated,
      sub: cursor.sub,
      email: cursor.email,
      emailVerified: cursor.emailVerified,
      stage: cursor.stage === "preview" ? "preview" : "production",
      source: "cursor",
    }
  }
  return null
}

function parseCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined
  for (const part of header.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=")
    if (rawKey === name) return decodeURIComponent(rest.join("="))
  }
  return undefined
}
