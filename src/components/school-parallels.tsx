"use client"

import { readingUnitLabel } from "@/lib/reading-editions"
import { useState } from "react"
import { Check, Copy, ExternalLink, LockKeyhole } from "lucide-react"
import type { StudyParallel, StudyParallelSide } from "@/lib/literary-study"

export function SchoolParallels({ parallels, workId = "" }: { parallels: StudyParallel[]; workId?: string }) {
  const [highlight, setHighlight] = useState(true)
  return <div className="school-parallels-lab">
    {!!parallels.length && <button className="school-toggle" aria-pressed={highlight} onClick={() => setHighlight(value => !value)}>{highlight && <Check size={15} aria-hidden="true" />}Выделить ключевые слова</button>}
    {parallels.map(parallel => <article className="school-parallel" key={parallel.id}><h3>{parallel.title}</h3><p>{parallel.question}</p><div>{[parallel.a, parallel.b].map((side, index) => <ParallelSide key={index} workId={workId} side={side} highlight={highlight} />)}</div></article>)}
    {!parallels.length && <p className="school-empty">Параллели откроются по мере чтения. Каждая сторона сопоставления имеет свою границу.</p>}
  </div>
}

function ParallelSide({ side, highlight, workId }: { side: StudyParallelSide; highlight: boolean; workId: string }) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  if (side.locked) return <section className="school-parallel-locked"><LockKeyhole size={24} aria-hidden="true" /><h4>Другая сторона пока закрыта</h4><p>Откроется у закладки «{readingUnitLabel(workId, side.chapter)}». Текст и пояснение появятся у вашей закладки.</p></section>
  const quote = side.quote
  const source = side.source
  const observation = side.observation
  async function copy() {
    try {
      await navigator.clipboard.writeText(`«${quote?.text}»\n${quote?.locator}\n${source.label}: ${source.url}\n\nНаблюдение: ${observation}`)
      setCopied(true); setFailed(false)
    } catch { setFailed(true) }
  }
  return <section><p className="school-eyebrow">{readingUnitLabel(workId, side.chapter)}</p><h4>{side.label}</h4>
    {quote && <><blockquote className="school-parallel-quote">{highlight && quote.focus && quote.text.includes(quote.focus) ? <>{quote.text.split(quote.focus)[0]}<mark>{quote.focus}</mark>{quote.text.slice(quote.text.indexOf(quote.focus) + quote.focus.length)}</> : quote.text}</blockquote><p className="school-quote-locator">{quote.locator}</p><button className="school-copy-quote" aria-label="Скопировать цитату, место в тексте и ссылку на источник" onClick={copy}>{copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{copied ? "Цитата и ссылка скопированы" : "Скопировать цитату и ссылку"}</button><small className="school-copy-hint">В буфер попадут цитата, место в романе и ссылка на полный текст.</small>{failed && <p role="status">Браузер не разрешил копирование. Выделите отрывок вручную.</p>}</>}
    <p className="school-eyebrow">Наблюдение</p><p>{side.observation}</p><a href={side.source.url} target="_blank" rel="noreferrer">К полному тексту<ExternalLink size={13} aria-hidden="true" /></a>
  </section>
}
