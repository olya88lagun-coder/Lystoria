import { expect, it } from "vitest"
import { duoResult, foxLine, showCheckout, trial, type Pair } from "./prestige-duo"
import { prestigeRounds } from "./prestige-duo-rounds"
import { confirmationLink, paymentState } from "./prestige-duo-payment"

it("keeps a separate trial and seven distinct questions with three fox responses each", () => {
  const all = [trial, ...prestigeRounds]
  expect(new Set(all.map(r => r.question)).size).toBe(8)
  for (const round of all) {
    expect(new Set(round.choices).size).toBe(2)
    expect(foxLine(round, [1,0])).toBe(foxLine(round, [0,1]))
    expect(new Set([foxLine(round,[0,0]), foxLine(round,[1,1]), foxLine(round,[0,1])]).size).toBe(3)
  }
  for (let count = 0; count <= 7; count++) {
    const answers = prestigeRounds.map((_, i): Pair => [1, Number(i < count)])
    const result = duoResult(prestigeRounds, answers)
    expect(result.same).toBe(count)
    if (count < 7) expect(result.invitation).toContain(prestigeRounds[count].title)
  }
})

const order = { order_id: "order", payment_id: "id", paid_at: null, stale: false }
const paid = { metadata: { product: "prestige-duo-v1", order: "order" }, status: "succeeded", paid: true,
  amount: { value: "99.00", currency: "RUB" }, test: false, id: "id" }

it("ties access to the server order, exact amount, mode and confirmed payment", () => {
  expect(paymentState(paid, order, false)).toBe("open")
  for (const change of [
    { id: "another" }, { test: true }, { paid: false }, { status: "waiting_for_capture" },
    { amount: { value: "1.00", currency: "RUB" } }, { amount: { value: "99.00", currency: "USD" } },
    { metadata: { ...paid.metadata, order: "other" } }, { metadata: { ...paid.metadata, product: "different" } },
  ]) expect(() => paymentState({ ...paid, ...change }, order, false)).toThrow()
  expect(paymentState({ ...paid, refunded_amount: { value: "99.00" } }, order, false)).toBe("canceled")
  expect(paymentState({ ...paid, status: "canceled", paid: false }, order, false)).toBe("canceled")
  expect(paymentState({ ...paid, status: "pending", paid: false }, order, false)).toBe("pending")
  expect(confirmationLink("https://yoomoney.ru/pay")).toBe("https://yoomoney.ru/pay")
  expect(() => confirmationLink("https://yoomoney.ru.example.com/")).toThrow()
})

it("lets a pair try the evening before starting checkout and keeps returning orders accessible", () => {
  expect(showCheckout("available", false)).toBe(false)
  expect(showCheckout("available", true)).toBe(true)
  for (const state of ["pending", "canceled"] as const) expect(showCheckout(state, false)).toBe(true)
  for (const state of ["guest", "offline", "unfinished", "open", "redirect", undefined] as const) {
    expect(showCheckout(state, true)).toBe(false)
    expect(showCheckout(state, false)).toBe(false)
  }
})
