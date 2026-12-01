import type { Bookmark } from "@/lib/types"

/** Persist bookmark server-side so /api/ai never trusts a client-crafted boundary. */
export async function syncBookmarkToServer(
  workId: string,
  bookmark: Bookmark
): Promise<{ ok: true; bookmark: Bookmark } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workId, bookmark }),
    })
    const data = (await response.json()) as {
      bookmark?: Bookmark
      error?: string
    }
    if (!response.ok || !data.bookmark) {
      return { ok: false, error: data.error ?? "Не удалось синхронизировать закладку" }
    }
    return { ok: true, bookmark: data.bookmark }
  } catch {
    return { ok: false, error: "Сеть недоступна для синхронизации закладки" }
  }
}
