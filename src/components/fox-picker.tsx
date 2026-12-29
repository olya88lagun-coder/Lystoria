"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { ArrowRight, Feather, Heart, Search, Shuffle, Sparkles, X } from "lucide-react"
import { foxDeck, moods, type FoxPick, type Mood, type PickFormat } from "@/lib/fox-picks"
import { kindName } from "@/lib/story-links"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"
import { trackStory } from "@/lib/story-events"

const icons = { warm: Heart, mystery: Search, reflect: Feather }
const formats = { any: "Любой", book: "Книга", film: "Фильм", series: "Сериал" }

export function FoxPicker({ initialFormat = "any", label = "Совет лиса" }: { initialFormat?: PickFormat; label?: string } = {}) {
  const { state } = useStore()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [format, chooseFormat] = useState<PickFormat>(initialFormat)
  const [deck, deal] = useState<FoxPick[]>([])
  const [index, show] = useState(0)
  const pick = deck[index]

  function focusTitle() {
    requestAnimationFrame(() => {
      if (!dialog.current?.open) return
      dialog.current.scrollTop = 0
      heading.current?.focus({ preventScroll: true })
    })
  }
  function start() {
    chooseFormat(initialFormat)
    dialog.current?.showModal()
    focusTitle()
    trackStory("pick_start")
  }
  function choose(mood: Mood) {
    deal(foxDeck(mood, format, state.progress))
    show(0)
    focusTitle()
    trackStory("pick_shown")
  }
  function reset() {
    deal([])
    show(0)
    focusTitle()
  }

  return <>
    <button className="fox-pick-trigger" type="button" aria-haspopup="dialog" onClick={start}>
      <Sparkles size={19} aria-hidden />{label}
    </button>
    <dialog ref={dialog} className="fox-picker" aria-labelledby="pick-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}
      onClose={() => { reset(); chooseFormat(initialFormat) }}>
      <div className="pick-paper">
        <button type="button" className="pick-close" aria-label="Закрыть" onClick={() => dialog.current?.close()}><X size={21} aria-hidden /></button>
        <p className="pick-kicker"><Feather size={18} aria-hidden />Совет лиса</p>
        {!pick ? <>
          <h2 id="pick-title" ref={heading} tabIndex={-1}>Чего вам сегодня хочется?</h2>
          <div className="pick-formats" role="group" aria-label="Формат истории">
            {(Object.keys(formats) as PickFormat[]).map(key => <button key={key} type="button"
              aria-pressed={key === format} onClick={() => chooseFormat(key)}>{formats[key]}</button>)}
          </div>
          <div className="pick-moods">
            {(Object.keys(moods) as Mood[]).map(key => {
              const Icon = icons[key]
              return <button key={key} type="button" onClick={() => choose(key)}>
                <Icon aria-hidden size={22} /><span>{moods[key].title}<small>{moods[key].hint}</small></span><ArrowRight aria-hidden size={17} />
              </button>
            })}
          </div>
        </> : <>
          <div className="pick-result" key={pick.work.id}>
            <img src={mediaUrl(pick.work.coverSrc)} width={104} height={144} alt="" />
            <div><small>{kindName[pick.work.kind]} · {pick.work.year}</small>
              <h2 id="pick-title" ref={heading} tabIndex={-1}>{pick.work.title}</h2>
              <p>{pick.work.author}</p>
            </div>
          </div>
          <p className="pick-reason">{pick.reason}</p>
          <Link className="copper-button" href={`/work/${pick.work.id}`} onClick={() => {
            trackStory("pick_open")
            dialog.current?.close()
          }}>Открыть в Листории <ArrowRight size={18} aria-hidden /></Link>
          <div className="pick-options">
            {deck.length > 1 && <button type="button" onClick={() => {
              show((index + 1) % deck.length)
              focusTitle()
              trackStory("pick_next")
            }}><Shuffle size={16} aria-hidden />Ещё совет</button>}
            <button type="button" onClick={reset}>Сменить настроение</button>
          </div>
        </>}
      </div>
    </dialog>
  </>
}
