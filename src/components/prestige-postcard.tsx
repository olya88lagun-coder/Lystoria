"use client"

import { useEffect, useRef, useState } from "react"
import { duoArt, duoResult, type DuoRound, type Pair } from "@/lib/prestige-duo"
import { mediaUrl } from "@/lib/media-url"
import { trackStory } from "@/lib/story-events"

export function DuoPostcard({ rounds, answers }: { rounds: DuoRound[]; answers: Pair[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [png, setPng] = useState("")
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const card = canvas.current!
    const ctx = card.getContext("2d")
    if (!ctx) { setFailed(true); return }
    let closed = false
    const { title, same } = duoResult(rounds, answers)
    async function draw(c: CanvasRenderingContext2D) {
      const art = new Image()
      art.src = mediaUrl(duoArt)!
      await Promise.all([art.decode().catch(() => null), document.fonts.ready])
      if (closed) return
      c.fillStyle = "#102e27"
      c.fillRect(0, 0, 1080, 1350)
      if (art.naturalWidth) {
        const scale = Math.max(1080 / art.naturalWidth, 600 / art.naturalHeight)
        const w = art.naturalWidth * scale, h = art.naturalHeight * scale
        c.save()
        c.beginPath()
        c.rect(0, 0, 1080, 600)
        c.clip()
        c.drawImage(art, (1080-w)/2, (600-h)/2, w, h)
        c.restore()
      }
      const shade = c.createLinearGradient(0, 0, 0, 600)
      shade.addColorStop(0,"#081c19a8")
      shade.addColorStop(.45,"#081c1970")
      shade.addColorStop(1,"#102e27")
      c.fillStyle = shade
      c.fillRect(0,0,1080,600)
      c.strokeStyle = "#d4a866"
      c.lineWidth = 2
      c.strokeRect(36,36,1008,1278)
      const gold = "#f1ca8d", cream = "#fff1d6"
      function line(value: string, y: number, font: string, color = cream, x = 540, align: CanvasTextAlign = "center") {
        c.textAlign = align
        c.fillStyle = color
        c.font = font
        c.fillText(value, x, y, 895)
      }
      line("Л И С Т О Р И Я     ✦     П О С Л Е   Т И Т Р О В",119,"bold 27px Arial",gold)
      line("Престиж",332,"italic 140px Georgia")
      line(title,475,"74px Georgia")
      line("Одинаковых ответов — " + same + " из " + rounds.length,553,"36px Arial",gold)
      rounds.forEach((round,i) => {
        const y = 652 + i*78
        line("0"+(i+1), y, "30px Arial",gold,110,"left")
        line(round.title,y,"40px Georgia",cream,188,"left")
        const match = answers[i][0] === answers[i][1]
        line(match ? "совпали" : "разошлись",y,"32px Arial",match ? gold : cream,966,"right")
        c.fillStyle = "#d4a86655"
        c.fillRect(110,y+26,856,1)
      })
      line("Один фильм. Два взгляда.",1225,"italic 43px Georgia",gold)
      line("lystoria.ru",1280,"26px Arial")
      setPng(card.toDataURL("image/png"))
    }
    void draw(ctx).catch(() => { if (!closed) setFailed(true) })
    return () => { closed = true }
  }, [answers, rounds])
  return <>
    <canvas ref={canvas} width={1080} height={1350} role="img" aria-label="Открытка со списком совпадений по семи сценам" />
    {png && <a className="pd-primary" download="Lystoria-Prestige.png" href={png} onClick={() => trackStory("duo_card")}>Скачать открытку в PNG</a>}
    {failed && <p role="status">Не удалось подготовить файл. Сохраните итог снимком экрана.</p>}
  </>
}
