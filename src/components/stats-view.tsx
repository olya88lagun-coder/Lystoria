"use client"

import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import { mediaUrl } from "@/lib/media-url"
import { kindName } from "@/lib/story-links"
import { selectNotes } from "@/lib/notes"
import { useStore } from "@/lib/store"
import type { WorkKind } from "@/lib/types"
import { portrait } from "@/lib/reader-portrait"
import { interests, questions, emptyPreferences, type ReaderPreferences } from "@/lib/reader-preferences"

const kindLabels: Record<WorkKind, string> = {
  book: "Книги",
  film: "Фильмы",
  series: "Сериалы",
}

function share(values: Record<string, number>) {
  const total = Object.values(values).reduce((sum, value) => sum + value, 0) || 1
  return Object.entries(values)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      percent: Math.round((value / total) * 100),
    }))
}

function PortraitQuestions() {
  const { state, saveReader } = useStore()
  const reader = state.reader ?? emptyPreferences
  const [error, setError] = useState(false)
  function update(answers: ReaderPreferences["answers"]) {
    setError(!saveReader({ ...reader, answers }))
  }
  return <section className="portrait-prompts">
    <h2>Уточнить портрет</h2>
    <p>Ответьте на любой вопрос. Повторное нажатие снимает выбор.</p>
    {questions.map(({ id, title, options }) => <fieldset key={id}>
      <legend>{title}</legend>
      <div className="pass-filters">{options.map(([key, label]) =>
        <button type="button" key={key} aria-pressed={reader.answers[id] === key}
          onClick={() => update({ ...reader.answers, [id]: reader.answers[id] === key ? undefined : key })}>
          {label}
        </button>)}</div>
    </fieldset>)}
    {error && <p role="alert">Не получилось сохранить ответ. Проверьте свободное место в браузере.</p>}
    {Object.keys(reader.answers).length > 0 && <div className="folio-links">
      <a href="#reader-result" className="pass-link">К обновлённому портрету ↑</a>
      <button className="pass-link" type="button" onClick={() => update({})}>Очистить ответы</button>
    </div>}
  </section>
}

export function StatsView() {
  const { state, ready, resetAll } = useStore()
  const resetDialog = useRef<HTMLDialogElement>(null)
  const stats = useMemo(() => {
    const { stories, themes, suggestions } = portrait(state)
    const touched = stories.map(item => item.work)
    const finished = stories.filter(item => item.finished)
    const genres: Record<string, number> = {}
    const countries: Record<string, number> = {}
    const kinds: Record<string, number> = {}

    for (const work of touched) {
      if (work.genre) genres[work.genre] = (genres[work.genre] ?? 0) + 1
      if (work.country) countries[work.country] = (countries[work.country] ?? 0) + 1
      const kindKey = kindLabels[work.kind]
      kinds[kindKey] = (kinds[kindKey] ?? 0) + 1
    }

    return {
      themes,
      touched: touched.length,
      finished: finished.length,
      notes: selectNotes(state.notes).length,
      chats: state.chats.filter((item) => item.role === "user").length,
      genres: share(genres),
      countries: share(countries),
      kinds: share(kinds),
      suggestions,
      sample: touched.length === 0,
      streak: state.streak.count,
      sparks: state.sparks,
    }
  }, [state])

  const lead = stats.themes[0]
  return <section className="personal-page taste-page paper-surface">
    <div className="taste-body">
      <p className="story-eyebrow">Мой вкус · Читатель и зритель</p>
      <h1>Мой портрет</h1>
      {!ready ? <p role="status">Собираем ваши истории…</p> : <>
        <section id="reader-result" className="portrait-letter" aria-live="polite">
          <span className="fox-portrait" data-pose="reading" aria-hidden />
          <div>
            <span className="pass-tag">{lead ? `Лис заметил · ${interests[lead.key].label}` : "Слово Лиса"}</span>
            <h2>{lead ? interests[lead.key].title : "Что вас увлекает в историях?"}</h2>
            <p>{lead ? interests[lead.key].text : "Оставьте первую закладку или выберите ответ ниже. Я предложу историю и объясню, чем она может вас заинтересовать."}</p>
            <Link href="/passport">{stats.sample ? "Литературный паспорт" : "Мои герои и штампы"} →</Link>
          </div>
        </section>
        {lead && <section className="portrait-reasons">
          <h2>Что вас привлекает</h2>
          <p>Нажмите на тему, чтобы увидеть, какие истории и ответы на неё повлияли.</p>
          <div>{stats.themes.slice(0, 3).map(({ key, sources }) =>
            <details key={key}>
              <summary>{interests[key].label}</summary>
              <ul>{sources.map((line, index) => <li key={index}>{line}</li>)}</ul>
            </details>)}</div>
        </section>}
        <PortraitQuestions />
        <p className="folio-note">Ваши ответы и герои остаются в этом браузере. Сильнее всего на портрет влияют ваши ответы и причины выбора героев, затем оценки и закладки. Тексты дневника и бесед с Лисом не анализируются.</p>
        {stats.suggestions.length > 0 && <section>
          <h2>Что попробовать дальше</h2>
          <div className="taste-next">{stats.suggestions.map(({ work, reason, invitation }) => <Link key={work.id} href={`/work/${work.id}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="portrait-cover" src={mediaUrl(work.coverSrc)} alt="" loading="lazy" />
            <span><small>{kindName[work.kind]} · {interests[reason].label}</small>{work.title}
              <small>{invitation}</small></span>
          </Link>)}</div>
        </section>}
        <h2>Мои истории в цифрах</h2>
        <dl className="taste-counts">{[
          ["Начато или завершено", stats.touched], ["Завершено", stats.finished],
          ["Заметки", stats.notes], ["Вопросы лису", stats.chats],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {stats.sample ? <div className="taste-empty">
          <h2>Первая закладка</h2>
          <p>Откройте книгу, фильм или сериал и поставьте первую закладку. Здесь появятся ваши жанры, страны и форматы.</p>
          <Link className="copper-button" href="/catalog">Выбрать историю</Link>
        </div> : <>
          <div className="taste-charts">
            {([["Форматы", stats.kinds], ["Жанры", stats.genres], ["Страны произведений", stats.countries]] as const)
              .map(([title, rows]) => rows.length > 0 && <section key={title}>
                <h2>{title}</h2>
                <ul>{rows.map(row => <li key={row.label}>
                  <span>{row.label}</span><b>{row.percent}%</b>
                  <div aria-hidden><i style={{ width: `${row.percent}%` }} /></div>
                </li>)}</ul>
              </section>)}
          </div>
        </>}
        <div className="taste-footer">
          <span>Дней подряд · {stats.streak}</span><span>Искры · {stats.sparks}</span>
          <Link href="/games">Шесть слов дня →</Link>
          <button type="button" onClick={() => resetDialog.current?.showModal()}>Сбросить данные в этом браузере</button>
        </div>
        <dialog className="taste-reset" ref={resetDialog} aria-labelledby="reset-heading" aria-describedby="reset-body">
          <h2 id="reset-heading">Удалить местные записи?</h2>
          <p id="reset-body">Будут удалены закладки, заметки, письма, любимые герои, ответы, переписка и статистика в этом браузере. Отменить это действие нельзя.</p>
          <form method="dialog">
            <button type="submit">Оставить всё</button>
            <button type="button" onClick={() => { resetDialog.current?.close(); resetAll() }}>Удалить данные</button>
          </form>
        </dialog>
      </>}
    </div>
  </section>
}
