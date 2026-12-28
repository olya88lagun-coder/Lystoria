import "server-only"
import { randomUUID } from "node:crypto"
import { sql } from "@/lib/db"
import { duoPrice } from "./prestige-duo"

const amount = { value: duoPrice.toFixed(2), currency: "RUB" }
const product = "prestige-duo-v1"
const endpoint = "https://api.yookassa.ru/v3/payments"

type Order = { order_id: string; payment_id: string | null; paid_at: string | null; stale: boolean }
type Payment = {
  id: string
  test: boolean
  amount: typeof amount
  metadata: { product: string; order: string }
  confirmation?: { confirmation_url?: string }
  refunded_amount?: { value: string }
  paid: boolean
  status: string
}

export function paymentState(payment: Payment, order: Order, test: boolean) {
  if (!payment.id || (order.payment_id && order.payment_id !== payment.id) ||
      payment.test !== test || payment.metadata?.product !== product ||
      payment.metadata?.order !== order.order_id || payment.amount?.value !== amount.value ||
      payment.amount.currency !== amount.currency) throw new Error("Unexpected payment")
  if (payment.status === "canceled" || Number(payment.refunded_amount?.value ?? 0) > 0) return "canceled"
  if (payment.status === "succeeded" && payment.paid === true) return "open"
  if (payment.status === "pending") return "pending"
  throw new Error("Unconfirmed payment")
}

export function confirmationLink(raw?: string) {
  if (!raw) return null
  const url = new URL(raw)
  if (url.protocol !== "https:" || url.username || url.password || url.port || !/(^|\.)(yoomoney|yookassa)\.ru$/.test(url.hostname)) {
    throw new Error("Unexpected destination")
  }
  return url.href
}

type Result =
  | { state: "open" }
  | { state: "offline" | "available" | "pending" | "canceled" }
  | { state: "redirect"; url: string }

export async function duoPurchase(sub: string, buy: boolean): Promise<Result> {
  const mode = process.env.LYSTORIA_DUO_MODE
  const shop = process.env.LYSTORIA_DUO_SHOP_ID?.trim()
  const secret = process.env.LYSTORIA_DUO_SECRET?.trim()
  // Do not reuse the site's demo checkout, test payments, or a club/world grant.
  if (!process.env.DATABASE_URL?.trim() || !["live","test","paused"].includes(mode ?? "")) return { state: "offline" }
  const test = mode === "test"
  // Refuse mismatched credentials before sending even a single payment request.
  if ((test && !secret?.startsWith("test_")) || (mode === "live" && secret?.startsWith("test_"))) {
    return { state: "offline" }
  }
  const key = test ? "test" : "live"
  const select = `SELECT order_id, payment_id, paid_at, created_at < NOW() - INTERVAL '23 hours' AS stale
    FROM prestige_duo_orders WHERE viewer_sub = $1 AND mode = $2 AND closed_at IS NULL`
  let [order] = await sql<Order>(select, [sub, key])
  if ((mode !== "live" && !test) || !shop || !secret) {
    return { state: order?.paid_at ? "open" : "offline" }
  }
  if (!order && !buy) return { state: "available" }
  if (!order) {
    await sql(`INSERT INTO prestige_duo_orders(viewer_sub, mode, order_id)
      VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`, [sub, key, randomUUID()])
    order = (await sql<Order>(select, [sub, key]))[0]
  }
  if (!order) throw new Error("Order unavailable")
  const { payment_id: id, order_id: ref } = order
  if (!id && !buy) return { state: "available" }
  // No redirect could have been given before the payment ID was persisted.
  if (!id && order.stale) {
    await sql("UPDATE prestige_duo_orders SET closed_at=NOW() WHERE order_id=$1 AND payment_id IS NULL", [ref])
    return { state: "canceled" }
  }
  const response = await fetch(id ? endpoint + "/" + encodeURIComponent(id) : endpoint, {
    method: id ? "GET" : "POST",
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(9000),
    headers: {
      Authorization: "Basic " + Buffer.from(shop + ":" + secret).toString("base64"),
      "Content-Type": "application/json",
      ...(!id ? { "Idempotence-Key": ref } : {}),
    },
    body: id ? undefined : JSON.stringify({
      amount, capture: true, metadata: { product, order: ref },
      description: "Листория · После титров · Престиж · доступ для двоих",
      confirmation: { type: "redirect", return_url: "https://lystoria.ru/work/the-prestige?tab=duo" },
    }),
  })
  if (!response.ok) throw new Error("Payment service unavailable")
  const payment: Payment = await response.json()
  const state = paymentState(payment, order, test)
  if (state === "canceled") {
    await sql("UPDATE prestige_duo_orders SET closed_at=NOW() WHERE order_id=$1", [ref])
    return { state }
  }
  const updated = await sql(`UPDATE prestige_duo_orders SET payment_id=$2,
    paid_at=CASE WHEN $3 THEN COALESCE(paid_at, NOW()) ELSE paid_at END
    WHERE order_id=$1 AND closed_at IS NULL AND (payment_id IS NULL OR payment_id=$2) RETURNING order_id`,
    [ref, payment.id, state === "open"])
  if (!updated.length) throw new Error("Order changed")
  if (state === "pending" && buy) {
    const url = confirmationLink(payment.confirmation?.confirmation_url)
    if (url) return { state: "redirect", url }
  }
  return { state }
}
