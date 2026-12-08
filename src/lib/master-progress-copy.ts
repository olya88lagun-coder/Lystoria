export function progressHintForState(opts: {
  chapter: number
  storeReady: boolean
  unit: "chapter" | "report"
}): string | null {
  if (!opts.storeReady) return null
  if (opts.chapter > 0) return null
  return opts.unit === "report"
    ? "Укажите последний полностью прочитанный отчёт. Материалы открываются до его конца."
    : "Укажите последнюю полностью прочитанную главу. Материалы открываются до её конца."
}
