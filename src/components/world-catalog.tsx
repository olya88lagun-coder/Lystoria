"use client"

import Link from "next/link"
import { BooksNavigation } from "./books-navigation"
import { useEffect, useState } from "react"
import { BookOpen, Search, X } from "lucide-react"
import { BookCover } from "./book-cover"
import { CatalogCard, levelLabels } from "./catalog-card"
import { useAccess } from "@/lib/access-context"
import { useStore } from "@/lib/store"
import { catalogEntries } from "@/lib/catalog"
import { catalogQuery, filterCatalog, parseCatalogFilters, type CatalogFilters } from "@/lib/catalog-search"
import { personalShelf } from "@/lib/personal-shelf"
import type { WorkKind } from "@/lib/types"

const formats = [
  { href: "/catalog", label: "Всё", kind: undefined },
  { href: "/catalog/books", label: "Книги", kind: "book" },
  { href: "/catalog/films", label: "Фильмы", kind: "film" },
  { href: "/catalog/series", label: "Сериалы", kind: "series" },
] as const

export function WorldCatalog({ kind, initialFilters = parseCatalogFilters(undefined, kind) }: { kind?: WorkKind; initialFilters?: CatalogFilters } = {}) {
  const { canAccessDepth, followSoon, ready, status, refresh, waitlist } = useAccess()
  const { state, ready: shelfReady, patchProgress } = useStore()
  const [filters, setFilters] = useState(initialFilters)
  const [pendingSoon, setPendingSoon] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const entries = catalogEntries()
  const scope = entries.filter(entry => entry.status === "live" && (!kind || entry.kind === kind))
  const available = filterCatalog(entries, { ...filters, kind })
  // Content filters describe published materials; upcoming entries have no such materials yet.
  const upcoming = filters.readyWorld ? [] : filterCatalog(entries, { query: filters.query, kind, status: "soon" })
  const genres = [...new Set(scope.map(entry => entry.genre).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b, "ru"))
  const moods = [...new Set(scope.map(entry => entry.mood).filter((value): value is string => Boolean(value)))]
  const levels = [...new Set(scope.map(entry => entry.level))]
  const onShelf = new Set(shelfReady ? personalShelf(state).map(work => work.id) : [])
  const activeFilters = Boolean(filters.query || filters.genre || filters.mood || filters.level || filters.readyWorld)

  useEffect(() => {
    function restoreFilters() {
      setFilters(parseCatalogFilters(Object.fromEntries(new URLSearchParams(window.location.search)), kind))
    }
    window.addEventListener("popstate", restoreFilters)
    return () => window.removeEventListener("popstate", restoreFilters)
  }, [kind])

  function updateFilters(next: CatalogFilters) {
    setFilters(next)
    window.history.replaceState(null, "", window.location.pathname + catalogQuery(next))
  }

  async function onWaitlist(catalogId: string) {
    setPendingSoon(catalogId)
    setMessage(null)
    try {
      const result = await followSoon(catalogId)
      setMessage(result.ok ? "Интерес сохранён. История остаётся в разделе «Готовим»." : "Не удалось сохранить интерес. Попробуйте ещё раз позже.")
    } catch {
      setMessage("Не удалось сохранить интерес. Попробуйте ещё раз позже.")
    } finally {
      setPendingSoon(null)
    }
  }

  return (
    <div className="catalog-page paper-surface">
      <header className="catalog-intro">
        <nav className="catalog-breadcrumb" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span>/</span>{kind ? <><Link href="/catalog">Каталог</Link><span>/</span><span>{formats.find(format => format.kind === kind)?.label}</span></> : <span>Каталог</span>}</nav>
        <p className="story-eyebrow">Библиотека Листории</p>
        <h1>{kind ? formats.find(format => format.kind === kind)?.label : "Найдите свою историю"}</h1>
        <p>Книги, фильмы и сериалы, с которыми хочется остаться подольше. Выберите историю для разговора, исследования или личных заметок.</p>
        <p className="catalog-intro-note">Чтение и просмотр — вне сайта. Наполнение каждой истории указано на карточке.</p>
      </header>

      <nav className="catalog-tabs" aria-label="Разделы каталога">
        {formats.map(format => <Link key={format.href} href={format.href + catalogQuery({ query: filters.query, readyWorld: filters.readyWorld })} aria-current={kind === format.kind ? "page" : undefined}>{format.label}<span>{entries.filter(entry => entry.status === "live" && (!format.kind || entry.kind === format.kind)).length}</span></Link>)}
      </nav>

      {kind === "book" && <BooksNavigation active="books" />}

      <section className="catalog-controls" aria-label="Поиск и фильтры каталога">
        <form className="catalog-search" onSubmit={event => event.preventDefault()} role="search">
          <label htmlFor="catalog-search-input">Какую историю ищем?</label>
          <div><Search size={20} aria-hidden="true" /><input id="catalog-search-input" type="search" name="q" value={filters.query} onChange={event => updateFilters({ ...filters, query: event.target.value })} maxLength={200} placeholder="Название, автор или создатель" aria-label="Поиск по названию или автору" aria-controls="catalog-results" />{filters.query && <button type="button" onClick={() => updateFilters({ ...filters, query: "" })} aria-label="Очистить поиск"><X size={18} aria-hidden="true" /></button>}</div>
        </form>
        <label className="catalog-ready-filter"><input type="checkbox" checked={Boolean(filters.readyWorld)} onChange={event => updateFilters({ ...filters, readyWorld: event.target.checked })} aria-controls="catalog-results" /><span>С готовым миром<small>Иллюстрации, герои и подготовленный разбор</small></span></label>
        <div className="catalog-selects">
          {genres.length > 1 && <label>Жанр<select value={filters.genre} onChange={event => updateFilters({ ...filters, genre: event.target.value })}><option value="">Все жанры</option>{genres.map(genre => <option key={genre}>{genre}</option>)}</select></label>}
          {moods.length > 1 && <label>Настроение<select value={filters.mood} onChange={event => updateFilters({ ...filters, mood: event.target.value })}><option value="">Любое настроение</option>{moods.map(mood => <option key={mood}>{mood}</option>)}</select></label>}
          {levels.length > 1 && <label>Наполнение<select value={filters.level} onChange={event => updateFilters({ ...filters, level: event.target.value as CatalogFilters["level"] })}><option value="">Все материалы</option>{levels.map(level => <option key={level} value={level}>{levelLabels[level]}</option>)}</select></label>}
        </div>
      </section>

      {ready && status !== "ok" && <div className="catalog-access-notice" role="status"><p>Не удалось проверить доступ к расширенным материалам. Каталог и личные заметки доступны.</p><button type="button" onClick={() => void refresh()}>Проверить снова</button></div>}

      <section id="catalog-results" className="catalog-results" aria-labelledby="available-title">
        <div className="catalog-results-heading"><h2 id="available-title">Доступные истории</h2><span role="status" aria-live="polite">Найдено: {available.length} из {scope.length}</span>{activeFilters && <button type="button" onClick={() => updateFilters(parseCatalogFilters())}>Сбросить поиск и фильтры</button>}</div>
        {available.length ? <div className="catalog-grid">{available.map(entry => <CatalogCard key={entry.id} entry={entry} access={entry.freeMaterials ? "Рисованный мир и разбор — бесплатно" : entry.level === "guide" ? "Путеводитель, закладка и заметки — бесплатно" : entry.level === "card" ? "Базовые возможности доступны бесплатно" : !ready ? "Проверяем доступ к миру…" : status !== "ok" ? "Доступ к миру пока не проверен" : canAccessDepth(entry.workId!) ? "Мир доступен вам" : "Закладка и заметки доступны. Мир требует отдельного доступа."} onShelf={onShelf.has(entry.workId!)} shelfReady={shelfReady} onAdd={() => {
          if (shelfReady && !onShelf.has(entry.workId!)) patchProgress(entry.workId!, { status: "want" })
        }} />)}</div> : <div className="catalog-empty"><BookOpen size={35} strokeWidth={1.3} aria-hidden="true" /><h3>Истории не найдены</h3><p>Попробуйте другое название, имя автора или уберите часть фильтров. Каталог постепенно пополняется.</p><button type="button" onClick={() => updateFilters(parseCatalogFilters())} className="copper-button">Сбросить поиск и фильтры</button>{kind && filters.query && <Link href={"/catalog" + catalogQuery({ query: filters.query, readyWorld: filters.readyWorld })} className="story-text-link">Искать во всех форматах</Link>}</div>}
      </section>

      {upcoming.length > 0 && <section className="catalog-upcoming" aria-labelledby="upcoming-title"><div className="catalog-upcoming-heading"><p className="story-kicker">Планы каталога</p><h2 id="upcoming-title">Истории впереди</h2><p>Эти произведения ещё не доступны для исследования. Можно отметить интерес, чтобы помочь нам выбрать очередь подготовки.</p></div><div className="catalog-upcoming-list">{upcoming.map(entry => <article key={entry.id} className="catalog-upcoming-card"><BookCover title={entry.title} tone={entry.coverTone} compact /><div><span className="catalog-soon">Планируем</span><h3>{entry.title}</h3><p>{entry.author}</p><button type="button" disabled={!ready || waitlist.includes(entry.id) || pendingSoon !== null} onClick={() => void onWaitlist(entry.id)}>{waitlist.includes(entry.id) ? "Интерес сохранён" : pendingSoon === entry.id ? "Сохраняем…" : "Мне интересно"}</button></div></article>)}</div></section>}
      {message && <p className="catalog-feedback" role="status">{message}</p>}
      <aside className="catalog-explainer"><h2>У каждой истории — своя глубина</h2><p>Базовая карточка помогает сохранить закладку и мысли. Подготовленный путеводитель дополняет историю пояснениями. В избранных рисованных мирах есть герои, их связи и места действия.</p><p>Наличие материалов и доступ к ним обозначаются отдельно. Платную подписку мы пока не запускаем.</p><Link href="/about" className="story-text-link">Как устроена Листория</Link></aside>
    </div>
  )
}
