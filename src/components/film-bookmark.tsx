"use client"

import { useState, type FormEvent } from "react"
import { EchoPanel, EchoSectionTitle } from "./echo-surface"
import { useStore } from "@/lib/store"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { filmTimeBookmark, filmViewingProgress } from "@/lib/film-viewing"
import type { Bookmark, Work } from "@/lib/types"

export function FilmBookmark({ work }: { work: Work }) {
  const { ready, getProgress, patchProgress } = useStore()
  const progress = getProgress(work.id)
  const watched = progress.status === "finished"
  const seconds = progress.bookmark.kind === "timecode" ? progress.bookmark.seconds : 0
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function save(bookmark: Bookmark, finished: boolean) {
    if (pending || !ready) return
    setPending(true)
    setError(null)
    setMessage(null)
    try {
      const next = filmViewingProgress(bookmark, finished, work.durationMinutes)
      const synced = await syncBookmarkToServer(work.id, next.bookmark)
      if (!synced.ok) { setError(synced.error); return }
      patchProgress(work.id, { ...next, bookmark: synced.bookmark })
      setMessage(finished ? "Отмечено: фильм просмотрен." : "Закладка сохранена.")
    } finally { setPending(false) }
  }

  function saveTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const bookmark = filmTimeBookmark(Number(data.get("hours")), Number(data.get("minutes")))
    if (!bookmark) { setError("Укажите часы и минуты: минуты от 0 до 59, общее время до 8 часов."); return }
    void save(bookmark, false)
  }

  return <EchoPanel>
    <EchoSectionTitle title="Мой просмотр" />
    <div className="film-viewing-controls">
      <label className={`film-watched-toggle ${watched ? "is-watched" : ""}`}>
        <input type="checkbox" checked={watched} disabled={pending || !ready} onChange={event => void save(progress.bookmark, event.target.checked)} />
        <span><strong>Фильм просмотрен</strong><small>{watched ? "Отметка сохранена на вашей полке" : "Поставьте галочку, если досмотрели до конца"}</small></span>
      </label>
      {error && <p className="film-viewing-error" role="alert">{error}</p>}
      {pending && <p role="status">Сохраняем…</p>}
      {message && <p className="film-viewing-message" role="status">{message}</p>}
      <details className="film-position-details">
        <summary>{watched ? "Смотреть заново — поставить закладку" : "Ещё смотрю — сохранить место"}</summary>
        <form key={`${work.id}:${seconds}`} onSubmit={saveTime}>
          <fieldset disabled={pending || !ready}>
            <legend>Время с плеера</legend>
            <div className="film-clock-fields">
              <label htmlFor="film-hours">Часы<input id="film-hours" name="hours" type="number" inputMode="numeric" min={0} max={8} step={1} required defaultValue={Math.floor(seconds / 3600)} /></label>
              <label htmlFor="film-minutes">Минуты<input id="film-minutes" name="minutes" type="number" inputMode="numeric" min={0} max={59} step={1} required defaultValue={Math.floor(seconds % 3600 / 60)} /></label>
            </div>
            <p>Для отметки 1 час 25 минут укажите: часы — 1, минуты — 25.</p>
            <button type="submit" className="copper-button">Сохранить место</button>
          </fieldset>
        </form>
      </details>
    </div>
  </EchoPanel>
}
