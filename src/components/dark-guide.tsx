"use client"

import { useState } from "react"
import { darkBookmark, darkSeasonLengths, type DarkScene } from "@/lib/dark-guide"
import type { Bookmark } from "@/lib/types"
import "./dark-guide.css"

export function DarkBookmark({ bookmark, saving, error, save }: {
  bookmark: Bookmark
  saving: boolean
  error: string | null
  save: (value: Bookmark) => void
}) {
  const current = bookmark.kind === "episode" && darkBookmark(bookmark.season, bookmark.episode)
  const [season, setSeason] = useState(current ? current.season : 1)
  const [episode, setEpisode] = useState(current ? current.episode : 0)
  const next = darkBookmark(season, episode)
  return (
    <form className="winden-picker" onSubmit={event => {
      event.preventDefault()
      if (next && !saving) save(next)
    }}>
      <h2>Где вы остановились?</h2>
      <p>Выберите последнюю серию, которую досмотрели. Если вернуться назад, подсказки к следующим сериям снова скроются.</p>
      <label>Сезон
        <select value={season} disabled={saving} onChange={e => {
          const value = Number(e.target.value)
          setSeason(value)
          setEpisode(current && current.season === value ? current.episode : 0)
        }}>
          {darkSeasonLengths.map((length, i) => <option key={i} value={i + 1}>Сезон {i + 1} · {length} серий</option>)}
        </select>
      </label>
      <label>Серия
        <select value={episode} disabled={saving} onChange={e => setEpisode(Number(e.target.value))}>
          {season === 1 && <option value={0}>Ещё не смотрю</option>}
          {season > 1 && <option value={0} disabled>Выберите серию</option>}
          {Array.from({ length: darkSeasonLengths[season - 1] }, (_, i) =>
            <option key={i} value={i + 1}>Серия {i + 1}</option>
          )}
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="winden-action" disabled={saving || (season > 1 && !episode)}>
        {saving ? "Сохраняем…" : "Сохранить закладку"}
      </button>
    </form>
  )
}

export function DarkPath({ bookmark, scenes, onEdit, onDiscuss, ready }: {
  bookmark: Bookmark
  scenes?: DarkScene[]
  ready: boolean
  onEdit: () => void
  onDiscuss: () => void
}) {
  const [picked, pick] = useState<DarkScene>()
  const current = bookmark.kind === "episode" && darkBookmark(bookmark.season, bookmark.episode)
  // Ignore a stale response while the bookmark moves backwards.
  const available = current && current.episode
    ? scenes?.filter(s => s.season < current.season || (s.season === current.season && s.episode <= current.episode))
    : undefined
  const scene = available?.find(s => s.episode === picked?.episode && s.season === picked?.season) ?? available?.at(-1)
  return (
    <section className="winden-path" aria-labelledby="winden-scenes">
      <div>
        <h3 id="winden-scenes">{current && current.episode ? current.label : "Подсказки к сериям"}</h3>
        <button type="button" className="winden-action" onClick={onEdit}>
          {current && current.episode ? "Изменить закладку" : "Выбрать серию"}
        </button>
      </div>
      {scene && available ? (
        <>
          <label>Вспомнить сцену · закладка останется на месте
            <select value={available.indexOf(scene)} onChange={e => pick(available[Number(e.target.value)])}>
              {available.map((s, i) => <option key={i} value={i}>{s.season}×{s.episode} · {s.label}</option>)}
            </select>
          </label>
          <article key={scene.label} aria-live="polite">
            <h4>{scene.label}</h4>
            <p>{scene.hint}</p>
            <details><summary>{scene.question}</summary><p>{scene.reading}</p></details>
          </article>
          <button type="button" className="winden-link" onClick={onDiscuss}>Обсудить просмотренные серии с лисом</button>
        </>
      ) : (
        <p>{!ready && current && current.episode ? "Открываем сцены…" : current && current.episode
          ? "Подсказки пока недоступны. Проверьте соединение и обновите страницу."
          : "Отметьте последнюю просмотренную серию. Для каждой откроется одна сцена с вопросом и разбором. У каждой сцены своё название в Листории."}</p>
      )}
    </section>
  )
}
