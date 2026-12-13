"use client"

import { useId, useState } from "react"
import { Download, ExternalLink } from "lucide-react"
import type { StanzaLesson } from "@/lib/classic-education"
import { stanzaRhymes, stanzaStress, stanzaTurns, stanzaSvg } from "@/lib/stanza-analysis"

type View = "rhyme" | "meter" | "thought"

export function SchoolStanzaLab({ lesson }: { lesson: StanzaLesson }) {
  const [view, setView] = useState<View>("rhyme")
  const [selected, setSelected] = useState(0)
  const id = useId()
  const lines = lesson.reveal?.lines ?? lesson.sampleStanzas[0]?.text.split("\n") ?? []
  const turn = stanzaTurns.find(turn => selected >= turn.from && selected <= turn.to)!
  const missing = [2, 4, 6, 8].filter(syllable => !stanzaStress[selected]?.includes(syllable))

  function download() {
    const url = URL.createObjectURL(new Blob([stanzaSvg(lines, view, selected)], { type: "image/svg+xml;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `onegin-stanza-${view}.svg`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <div className="school-stanza-lab">
    <header><p className="school-eyebrow">Зачем это на сайте</p><h3>{lesson.title}</h3><p>Онегинская строфа — повторяющаяся форма, в которой Пушкин строит рассказ. Разберите одну строфу: найдите рифмы, почувствуйте ритм и проследите, как меняется мысль. Так поэтическая форма становится частью сюжета.</p></header>
    <div className="school-lab-toolbar" role="group" aria-label="Слой разбора строфы">
      {([{ id: "rhyme", label: "Рифмы" }, { id: "meter", label: "Ритм и размер" }, { id: "thought", label: "Ход мысли" }] as const).map(item => <button key={item.id} aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>)}
      <button className="school-lab-export" onClick={download}><Download size={16} aria-hidden="true" />Скачать схему SVG</button>
    </div>
    <div className="school-stanza-layout">
      <ol className="school-stanza-lines school-stanza-interactive" aria-label="Первая строфа первой главы">
        {lines.map((line, index) => <li key={index} data-rhyme={view === "rhyme" ? stanzaRhymes[index] : undefined} data-turn={view === "thought" ? stanzaTurns.findIndex(turn => index >= turn.from && index <= turn.to) : undefined}>
          <button aria-label={`${index + 1} ${line}${view === "rhyme" ? ` ${stanzaRhymes[index]}` : ""}`} aria-pressed={selected === index} aria-describedby={selected === index ? `${id}-detail` : undefined} onClick={() => setSelected(index)}>
            <span className="school-line-number" aria-hidden="true">{index + 1}</span>{" "}
            <span>{view === "meter" ? <MeterLine line={line} index={index} /> : line}</span>
            {view === "rhyme" && <> <b aria-hidden="true">{stanzaRhymes[index]}</b></>}
          </button>
        </li>)}
      </ol>
      <aside className="school-stanza-detail" id={`${id}-detail`} aria-live="polite">
        <p className="school-eyebrow">Строка {selected + 1}</p>
        {view === "rhyme" && <><h4>{stanzaRhymes[selected]} · {stanzaRhymes[selected] === stanzaRhymes[selected].toUpperCase() ? "женское окончание" : "мужское окончание"}</h4><p>Рифмуется со строкой {stanzaRhymes.split("").findIndex((rhyme, index) => rhyme === stanzaRhymes[selected] && index !== selected) + 1}. Заглавная буква означает ударение на предпоследнем слоге, строчная — на последнем.</p><p className="school-formula">AbAb · CCdd · EffE · gg</p><p>Три четверостишия и заключительное двустишие. Цвет помогает увидеть пары; буквы передают ту же связь.</p></>}
        {view === "meter" && <><h4>Четырёхстопный ямб</h4><p className="school-meter-formula">∪ — | ∪ — | ∪ — | ∪ —</p><p>Сильные места: слоги 2, 4, 6 и 8. В тексте подчёркнуты гласные этих позиций; выделены обычные словесные ударения.</p><p>{missing.length ? `В этой строке сильное место ${missing.join(", ")} не несёт обычного словесного ударения. Такой пропуск называют пиррихием.` : "В этой строке все четыре сильных места совпадают с обычными словесными ударениями."}</p><small>Редакционная схема чтения. Односложные слова допускают дополнительное смысловое ударение: например, «мой» в начале. Читайте вслух и проверяйте интонацию.</small></>}
        {view === "thought" && <><h4>{turn.label}</h4><p>{turn.note}</p><p>Строки {turn.from + 1}–{turn.to + 1}. Совпадение с границей четверостишия здесь помогает заметить смену интонации; это наблюдение о данной строфе.</p></>}
      </aside>
    </div>
    <a className="school-lab-source" href="https://rvb.ru/pushkin/01text/04onegin/01onegin/0836-01.htm" target="_blank" rel="noreferrer">А. С. Пушкин · глава I, строфа I · РВБ <ExternalLink size={14} aria-hidden="true" /></a>
  </div>
}

function MeterLine({ line, index }: { line: string; index: number }) {
  let syllable = 0
  return <span className="school-meter-text" aria-hidden="true">{Array.from(line).map((letter, charIndex) => {
    if (!/[аеёиоуыэюя]/i.test(letter)) return letter
    syllable += 1
    return <span key={charIndex} data-strong={syllable <= 8 && syllable % 2 === 0 || undefined} data-stress={stanzaStress[index]?.includes(syllable) || undefined}>{letter}</span>
  })}</span>
}
