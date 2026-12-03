import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "lystoria",
      sha: process.env.LYSTORIA_GIT_SHA ?? null,
    },
    { headers: { "cache-control": "no-store" } },
  )
}
