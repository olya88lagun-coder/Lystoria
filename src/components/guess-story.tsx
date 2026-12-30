"use client"

import { trackStory } from "@/lib/story-events"
import { useState } from "react"
import Link from "next/link"
import { roundSize, storyRound } from "@/lib/game-stories"
import { mediaUrl } from "@/lib/media-url"
import { kindName } from "@/lib/story-links"

type Round = ReturnType<typeof storyRound>

export function GuessStory({ initial }: { initial: Round }) {
  const [round, setRound] = useState(initial)
  const [scores, setScores] = useState<number[]>([])
  const [hints, setHints] = useState(1)
  const [answer, setAnswer] = useState("")
  const index = scores.length
  const points = scores.reduce((sum, n) => sum + n, 0)

  if (index === roundSize) {
    return <div className="play-finish">
      <p className="play-label">Пять историй · Итоги</p>
      <h2>Угадано {scores.filter(Boolean).length} из {roundSize}</h2>
      <p>Вы набрали {points} из {roundSize * 3} очков. Откройте любую историю, чтобы познакомиться с ней поближе.</p>
      <ul className="play-round-list">{round.map(({ card }, i) =>
        <li key={card.id}><Link href={`/work/${card.id}`}>{card.work.title} ↗</Link>
          <span>{scores[i] ? `+${scores[i]}` : "Не угадано"}</span></li>)}</ul>
      <button type="button" className="copper-button" onClick={() => {
        setRound(storyRound(round.map(({ card }) => card.id)))
        setScores([])
      }}>Ещё пять историй</button>
    </div>
  }

  const { card, options } = round[index]
  const award = answer === card.id ? 4 - hints : 0
  return <div className="play-guess">
    <div className="play-meta">
      <span className="play-label">{kindName[card.work.kind]} · {index + 1} из {roundSize}</span>
      <span>Очки · {points + award}</span>
    </div>
    {answer ? <div className="play-reveal" role="status">
      <div className="play-edition">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" src={mediaUrl(card.work.coverSrc)} />
        <div>
          <p className="play-label">{award ? `Верно · +${award}` : "Ответ Лиса"}</p>
          <h2>{card.work.title}</h2>
          <p>{card.work.author} · {card.work.year}</p>
        </div>
      </div>
      {!award && <p>Ваш выбор — «{options.find(work => work.id === answer)?.title}».</p>}
      <p>{card.clues.join(" ")}</p>
      <div className="play-actions">
        <button type="button" className="copper-button" onClick={() => {
          if (index + 1 === roundSize) trackStory("guess_finish")
          setScores([...scores, award])
          setAnswer("")
          setHints(1)
        }}>{index + 1 === roundSize ? "Итоги игры" : "Следующая история"}</button>
        <Link href={`/work/${card.id}`}>Открыть историю ↗</Link>
      </div>
    </div> : <>
      <h2>Узнаёте историю?</h2>
      <ol className="play-clues" aria-live="polite">{card.clues.slice(0, hints).map((clue, i) =>
        <li key={clue}><span aria-hidden>{i + 1}</span>{clue}</li>)}</ol>
      <div className="play-choices">
        {options.map(work => <button key={work.id} type="button" onClick={() => setAnswer(work.id)}>
          {work.title}
        </button>)}
      </div>
      <div className="play-actions">
        {hints < 3 && <button type="button" className="play-more" onClick={() => setHints(hints + 1)}>
          Ещё подсказка
        </button>}
        <span>{hints === 1 ? "С первой подсказки — 3 очка" : hints === 2 ? "Со второй подсказки — 2 очка" : "С третьей подсказки — 1 очко"}</span>
      </div>
    </>}
  </div>
}
