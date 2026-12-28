"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Download, X } from "lucide-react"
import { mediaUrl } from "@/lib/media-url"
import type { Note, Work } from "@/lib/types"

type Card = { work: Work; date: string; text: string }

// The screen and the PNG use exactly the same canvas. Break long unspaced words too.
function lines(ctx: CanvasRenderingContext2D, value: string, width: number) {
  const result: string[] = []
  let line = ""
  for (const word of value.trim().split(/\s+/)) {
    if (line && ctx.measureText(line + " " + word).width <= width) {
      line += " " + word
      continue
    }
    if (line) result.push(line)
    line = ""
    for (const char of word) {
      if (ctx.measureText(line + char).width > width) { result.push(line); line = "" }
      line += char
    }
  }
  if (line) result.push(line)
  return result
}

function paint(canvas: HTMLCanvasElement, image: HTMLImageElement | null, card: Card) {
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("canvas")
  ctx.fillStyle = "#faedd2"
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = "#193c30"
  ctx.fillRect(0, 0, 1080, 640)
  if (image) {
    const scale = Math.max(1080 / image.naturalWidth, 640 / image.naturalHeight)
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, 1080, 640)
    ctx.clip()
    ctx.drawImage(image, (1080 - w) / 2, (640 - h) * .35, w, h)
    ctx.restore()
  }
  const shade = ctx.createLinearGradient(0, 0, 0, 640)
  shade.addColorStop(0, "#0c231933")
  shade.addColorStop(.35, "#0c231922")
  shade.addColorStop(.78, "#0c2319df")
  shade.addColorStop(1, "#0c2319")
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 1080, 640)
  ctx.textAlign = "center"
  ctx.fillStyle = "#ffeecd"
  ctx.font = "bold 66px Georgia, serif"
  const title = lines(ctx, card.work.title, 900)
  title.forEach((line, i) => ctx.fillText(line, 540, 550 - (title.length - i - 1) * 76, 900))
  ctx.font = "28px Arial, sans-serif"
  ctx.fillText([card.work.author, card.work.year].filter(Boolean).join("  ·  "), 540, 603, 890)
  ctx.strokeStyle = "#bb9152"
  ctx.lineWidth = 2
  ctx.strokeRect(27, 27, 1026, 1296)
  ctx.fillStyle = "#955521"
  ctx.font = "italic 112px Georgia, serif"
  ctx.fillText("“", 540, 757)
  let size = 49
  let copy: string[]
  do {
    ctx.font = `italic ${size}px Georgia, serif`
    copy = lines(ctx, card.text, 858)
    if (copy.length * size * 1.32 <= 412) break
    size -= 2
  } while (size > 17)
  ctx.fillStyle = "#193629"
  copy.forEach((line, i) => ctx.fillText(line, 540, 954 + (i - (copy.length - 1) / 2) * size * 1.32, 858))
  ctx.fillStyle = "#80552d"
  ctx.fillRect(110, 1198, 860, 2)
  ctx.font = "28px Arial, sans-serif"
  ctx.fillText(["Листория", card.date].filter(Boolean).join("    ·    "), 540, 1267)
}

function loadArt(src?: string): Promise<HTMLImageElement | null> {
  if (!src || !src.startsWith("/api/media/")) return Promise.resolve(null)
  return new Promise(resolve => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

export function Postcard({ work, note, date, children }: { work: Work; note: Note; date: string; children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [open, preview] = useState(false)
  const [url, setUrl] = useState("")
  const [error, fail] = useState(false)
  const chars = Array.from(note.text.trim().replace(/\s+/g, " "))
  const short = chars.length > 200
  const text = short ? chars.slice(0, 199).join("").trimEnd() + "…" : chars.join("")

  useEffect(() => {
    if (!open || !canvas.current) return
    const target = canvas.current
    let disposed = false
    let file = ""
    async function render() {
      try {
        const image = await loadArt(mediaUrl(work.headerSrc)) ?? await loadArt(mediaUrl(work.coverSrc))
        if (disposed) return
        paint(target, image, { work, text, date })
        target.toBlob(blob => {
          if (disposed) return
          if (!blob) { fail(true); return }
          file = URL.createObjectURL(blob)
          setUrl(file)
        }, "image/png")
      } catch { if (!disposed) fail(true) }
    }
    void render()
    return () => { disposed = true; if (file) URL.revokeObjectURL(file) }
  }, [open, work, text, date])

  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => { fail(false); setUrl(""); preview(true); modal.current?.showModal() }}>{children}</button>
    <dialog ref={modal} className="desk-dialog desk-postcard" aria-labelledby="card-title" onClose={() => preview(false)}>
      <button className="desk-close" type="button" aria-label="Закрыть" onClick={() => modal.current?.close()}><X aria-hidden /></button>
      <h2 id="card-title">Открытка из дневника</h2>
      {open && <canvas ref={canvas} width={1080} height={1350} role="img" aria-label={work.title + ". " + text} />}
      <p>{short && "На открытке только начало записи. "}Текст остаётся на вашем устройстве.</p>
      {url ? <a href={url} download={`lystoria-${work.id}.png`} className="desk-primary"><Download size={17} aria-hidden />Скачать PNG</a>
        : <p role="status">{error ? "Не получилось создать открытку. Попробуйте открыть её ещё раз." : "Готовим открытку…"}</p>}
    </dialog>
  </>
}
