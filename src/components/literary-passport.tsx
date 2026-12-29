"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { useAccess } from "@/lib/access-context"
import { interests, emptyPreferences, type Interest } from "@/lib/reader-preferences"
import { passport } from "@/lib/reader-portrait"
import { useStore } from "@/lib/store"
import { kindName, storyHref } from "@/lib/story-links"

type Entry = ReturnType<typeof passport>["entries"][number]
const filters = [
  ["all", "Все"], ["book", "Книги"], ["film", "Фильмы"], ["series", "Сериалы"],
  ["done", "Завершённые"], ["heroes", "Любимые герои"],
] as const

function Stamp({ cell }: { cell: number }) {
  return <span aria-hidden className="pass-stamp"
    style={{ backgroundPosition: `${(cell % 4) * 100 / 3}% ${Math.floor(cell / 4) * 50}%` }} />
}

function EntryCard({ entry }: { entry: Entry }) {
  const { work, saved, stamp, hero, itinerary, setting, finished } = entry
  const { state, saveReader } = useStore()
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState(false)
  const reader = state.reader ?? emptyPreferences
  function update(name: string, trait?: Interest) {
    const heroes = { ...reader.heroes }
    if (name) heroes[work.id] = { name, trait }
    else delete heroes[work.id]
    if (saveReader({ ...reader, heroes })) dialog.current?.close()
    else setError(true)
  }
  return <li className="pass-entry">
    <Stamp cell={stamp} />
    <div>
      <span className="pass-tag">{kindName[work.kind]} · {finished ? "Завершено" : "В процессе"}</span>
      <h3><Link href={storyHref(work, saved)}>{work.title}</Link></h3>
      {itinerary.map(stop => <p key={stop.id}>
        {[stop.name, stop.country !== stop.name && stop.country, stop.era].filter(Boolean).join(" · ")}
      </p>)}
      {setting && <p>{setting}</p>}
      {hero && <p className="pass-favorite">{hero.name}{hero.trait && ` · ${interests[hero.trait].label}`}</p>}
      <button className="pass-link" type="button" aria-haspopup="dialog"
        aria-label={`${hero ? "Изменить" : "Выбрать"} героя · ${work.title}`}
        onClick={() => { setError(false); dialog.current?.querySelector("form")?.reset(); dialog.current?.showModal() }}>
        {hero ? "Изменить героя" : "Выбрать героя"} →
      </button>
    </div>
    <dialog ref={dialog} className="pass-dialog" aria-labelledby={`hero-${work.id}`}>
      <p className="pass-tag">{kindName[work.kind]} · {work.title}</p>
      <h2 id={`hero-${work.id}`}>Любимый герой</h2>
      <form key={JSON.stringify(hero)} onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const name = String(data.get("hero") ?? "").trim()
        if (name) update(name, (data.get("trait") || undefined) as Interest | undefined)
      }}>
        <label>Кто вам запомнился?
          <input name="hero" defaultValue={hero?.name} required maxLength={60} pattern={".*\\S.*"} autoComplete="off" />
        </label>
        <label>Что вас привлекло?
          <select name="trait" defaultValue={hero?.trait ?? ""}>
            <option value="">Оставить без ответа</option>
            {Object.entries(interests).map(([id, item]) => <option value={id} key={id}>{item.label}</option>)}
          </select>
        </label>
        <p>Можно выбрать одного героя из этой истории. Ваш выбор повлияет на портрет и сохранится в этом браузере.</p>
        {error && <p role="alert">Не удалось сохранить. Проверьте свободное место в браузере.</p>}
        <div>
          <button type="submit" className="copper-button">Сохранить</button>
          <button type="button" className="pass-link" onClick={() => dialog.current?.close()}>Отмена</button>
          {hero && <button type="button" className="pass-link" onClick={() => update("")}>Убрать героя</button>}
        </div>
      </form>
    </dialog>
  </li>
}

export function LiteraryPassport() {
  const { state, ready } = useStore()
  const { ready: accessReady, canAccessDepth } = useAccess()
  const [filter, setFilter] = useState<typeof filters[number][0]>("all")
  const { entries, countries, places, eras } = passport(state, canAccessDepth)
  const visible = entries.filter(({ work, hero, finished }) =>
    filter === "all" || work.kind === filter || (filter === "heroes" && hero) || (filter === "done" && finished))
  const loaded = ready && accessReady
  return <section className="folio paper-surface">
    <header className="pass-cover">
      <div>
        <p className="pass-tag">Листория · Мои путешествия</p>
        <h1>Литературный паспорт</h1>
        <p>Один штамп за каждую начатую историю. Выберите любимых героев, чтобы Лис лучше узнал ваш вкус.</p>
        <div className="folio-links">
          <Link href="/journeys">Открыть атлас →</Link><Link href="/stats">Мой портрет →</Link>
        </div>
      </div>
      <div className="pass-medal"><Stamp cell={loaded && entries[0] ? entries[0].stamp : 3} /></div>
    </header>
    {!loaded ? <p role="status">Собираем ваши маршруты…</p> : entries.length ? <>
      <dl className="pass-counts">{[
        ["Штампов", entries.length], ["Стран", countries.length], ["Мест на карте", places.length],
        ["Эпох", eras.length], ["Завершено", entries.filter(row => row.finished).length],
      ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {(!!places.length || !!eras.length) && <details className="pass-route">
        <summary>Места и эпохи моих историй</summary>
        {!!countries.length && <p><b>Страны</b> · {countries.join(", ")}</p>}
        {!!places.length && <p><b>На карте</b> · {places.join(", ")}</p>}
        {!!eras.length && <p><b>Эпохи</b> · {eras.join(", ")}</p>}
      </details>}
      <h2>Коллекция штампов</h2>
      <div className="pass-filters" role="group" aria-label="Показать штампы">
        {filters.map(([id, label]) => <button type="button" key={id} aria-pressed={filter === id}
          onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      {visible.length ? <ul className="pass-entries">{visible.map(entry =>
        <EntryCard key={entry.work.id} entry={entry} />)}</ul>
        : <div className="folio-empty"><p>{filter === "heroes" ? "Выберите героя под названием любой истории в коллекции."
          : filter === "done" ? "Здесь появятся прочитанные книги и просмотренные фильмы и сериалы." : "Пока нет таких штампов."}</p>
          <button className="pass-link" type="button" onClick={() => setFilter("all")}>Ко всем штампам →</button></div>}
    </> : <div className="folio-empty">
      <h2>Куда отправимся сначала?</h2>
      <p>Выберите историю и отметьте, до какого места вы дошли. Истории в планах пока не получают штамп.</p>
      <Link href="/catalog" className="copper-button">Выбрать историю</Link>
    </div>}
    <p className="folio-note">Закладки и любимые герои хранятся в этом браузере. Вымышленные места без известного расположения остаются за пределами карты.</p>
  </section>
}
