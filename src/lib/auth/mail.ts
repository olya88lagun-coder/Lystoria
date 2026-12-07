import "server-only"

export type SendLoginCodeResult =
  | { ok: true; delivered: "resend" | "dev-log" }
  | { ok: false; error: string }

export async function sendLoginCodeEmail(email: string, code: string): Promise<SendLoginCodeResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from =
    process.env.AUTH_EMAIL_FROM?.trim() || "Листория <onboarding@resend.dev>"

  const subject = "Код входа в Листорию"
  const text = `Ваш код входа: ${code}\n\nКод действует 10 минут. Если вы не запрашивали вход, просто проигнорируйте письмо.\n`
  const html = `<p>Ваш код входа в Листорию:</p><p style="font-size:28px;letter-spacing:4px;font-weight:700">${code}</p><p>Код действует 10 минут. Если вы не запрашивали вход, проигнорируйте письмо.</p>`

  if (!apiKey) {
    if (process.env.NODE_ENV === "production" || process.env.LYSTORIA_STANDALONE) {
      return {
        ok: false,
        error: "Отправка писем ещё не настроена. Добавьте RESEND_API_KEY.",
      }
    }
    console.info(`[auth-dev] login code for ${email}: ${code}`)
    return { ok: true, delivered: "dev-log" }
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [email], subject, text, html }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    console.error("[auth] Resend error", response.status, detail.slice(0, 500))
    return { ok: false, error: "Не удалось отправить письмо. Попробуйте позже." }
  }
  return { ok: true, delivered: "resend" }
}
