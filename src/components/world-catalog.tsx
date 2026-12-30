"use client"

import Link from "next/link"
import { trackStory, type EmptyReason } from "@/lib/story-events"
import { mediaUrl } from "@/lib/media-url"
import { useEffect, useState } from "react"
import { ArrowDownUp, BookOpen, Check, Feather, GraduationCap, Search, SlidersHorizontal, X } from "lucide-react"
import { FoxPicker } from "./fox-picker"
import { BookCover } from "./book-cover"
import { CatalogCard, levelLabels } from "./catalog-card"
import { useAccess } from "@/lib/access-context"
import { useStore } from "@/lib/store"
import { catalogEntries } from "@/lib/catalog"
import { catalogFormatFilters, catalogQuery, catalogSearchHelp, collections, filterCatalog, parseCatalogFilters, type CatalogFilters } from "@/lib/catalog-search"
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
  const [filtersOpen, setFiltersOpen] = useState(false)
  const collection = collections.find(item => item.id === filters.collection)
  const selectedCount = [filters.genre, filters.mood, filters.level, filters.readyWorld, collection].filter(Boolean).length
  const [pendingSoon, setPendingSoon] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const entries = catalogEntries()
  const scope = entries.filter(entry => entry.status === "live" && (!kind || entry.kind === kind))
  const available = filterCatalog(entries, { ...filters, kind })
  // Content filters describe published materials; upcoming entries have no such materials yet.
  const upcoming = selectedCount ? [] : filterCatalog(entries, { query: filters.query, kind, status: "soon" })
  const help = !available.length && !upcoming.length ? catalogSearchHelp(entries, filters, kind) : undefined
  const genres = [...new Set(scope.map(entry => entry.genre).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b, "ru"))
  const moods = [...new Set(scope.map(entry => entry.mood).filter((value): value is string => Boolean(value)))]
  const levels = [...new Set(scope.map(entry => entry.level))]
  const onShelf = new Set(shelfReady ? personalShelf(state).map(work => work.id) : [])
  const chips = [
    { label: collection?.title, clear: { collection: undefined } },
    { label: filters.genre, clear: { genre: "" } },
    { label: filters.mood, clear: { mood: "" } },
    { label: filters.level && levelLabels[filters.level], clear: { level: "" as const } },
    { label: filters.readyWorld ? "С готовым миром" : "", clear: { readyWorld: false } },
  ]
  const activeFilters = Boolean(filters.query || selectedCount)

  useEffect(() => {
    function restoreFilters() {
      setFilters(parseCatalogFilters(Object.fromEntries(new URLSearchParams(window.location.search)), kind))
    }
    // App Router may remount the cached, unfiltered page after the back event.
    restoreFilters()
    window.addEventListener("popstate", restoreFilters)
    window.addEventListener("pageshow", restoreFilters)
    return () => {
      window.removeEventListener("popstate", restoreFilters)
      window.removeEventListener("pageshow", restoreFilters)
    }
  }, [kind])

  const reason: EmptyReason | undefined = available.length || upcoming.length || help?.planned || !activeFilters ? undefined
    : help && help.filters.query !== filters.query ? "typo"
    : help?.allFormats ? "format"
    : help ? "filters" : "unmatched"
  useEffect(() => {
    if (!reason || filtersOpen || (filters.query && !/[\p{L}\p{N}]/u.test(filters.query))) return
    const timer = window.setTimeout(() => trackStory("catalog_empty", reason), 1200)
    return () => window.clearTimeout(timer)
  }, [reason, filters, filtersOpen])

  function updateFilters(next: CatalogFilters) {
    setFilters(next)
    window.history.replaceState(null, "", window.location.pathname + catalogQuery(next))
  }

  async function onWaitlist(catalogId: string) {
    setPendingSoon(catalogId)
    setMessage(null)
    try {
      const result = await followSoon(catalogId)
      if (result.ok) trackStory("catalog_interest", catalogId)
      setMessage(result.ok ? "Интерес сохранён. История остаётся в планах каталога." : "Не удалось сохранить интерес. Попробуйте ещё раз позже.")
    } catch {
      setMessage("Не удалось сохранить интерес. Попробуйте ещё раз позже.")
    } finally {
      setPendingSoon(null)
    }
  }

  return (
    <div className="catalog-page paper-surface library-index">
      <header className="catalog-intro">
        <nav className="catalog-breadcrumb" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span>/</span>{kind ? <><Link href="/catalog">Каталог</Link><span>/</span><span>{formats.find(format => format.kind === kind)?.label}</span></> : <span>Каталог</span>}</nav>
        <div className="index-title">
          <h1>{kind ? formats.find(format => format.kind === kind)?.label : <>Каталог<span> историй</span></>}</h1>
          <FoxPicker initialFormat={kind} />
        </div>
      </header>

      <div className="index-sections">
        <nav className="catalog-tabs" aria-label="Разделы каталога">
          {formats.map(format => {
            const target = catalogFormatFilters(filters, format.kind)
            const count = filterCatalog(entries, { ...target, kind: format.kind }).length
            return <Link key={format.href} href={format.href + catalogQuery(target)} aria-current={kind === format.kind ? "page" : undefined}>
              {format.label}<span>{count}</span>
            </Link>
          })}
        </nav>
        {(!kind || kind === "book") && <nav className="index-reading" aria-label="Материалы к книгам">
          <Link href="/catalog/books/authors"><Feather size={17} aria-hidden />Авторы</Link>
          <Link href="/catalog/books/school"><GraduationCap size={21} aria-hidden />К уроку</Link>
        </nav>}
      </div>

      <section className="catalog-controls" aria-label="Поиск и фильтры каталога">
        <form className="catalog-search" onSubmit={event => event.preventDefault()} role="search">
          <label className="sr-only" htmlFor="catalog-search-input">Какую историю ищем?</label>
          <div><Search size={20} aria-hidden="true" /><input id="catalog-search-input" type="search" name="q" value={filters.query} onChange={event => updateFilters({ ...filters, query: event.target.value })} maxLength={200} placeholder="Название, автор, герой, тема" aria-label="Поиск по названию, автору, герою или теме" aria-controls="catalog-results" />{filters.query && <button type="button" onClick={() => updateFilters({ ...filters, query: "" })} aria-label="Очистить поиск"><X size={18} aria-hidden="true" /></button>}</div>
        </form>
        <button type="button" className="catalog-refine" aria-expanded={filtersOpen} aria-controls="catalog-filter-panel" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17} aria-hidden />Фильтры{selectedCount ? ` · ${selectedCount}` : ""}</button>
        <div id="catalog-filter-panel" hidden={!filtersOpen}>
        <label className="catalog-ready-filter"><input type="checkbox" checked={Boolean(filters.readyWorld)} onChange={event => updateFilters({ ...filters, readyWorld: event.target.checked })} aria-controls="catalog-results" /><span>С готовым миром<small>Иллюстрации, герои и подготовленный разбор</small></span></label>
        <div className="catalog-selects">
          <label>Подборка<select value={filters.collection ?? ""} onChange={event => updateFilters({
            ...filters, collection: collections.find(item => item.id === event.target.value)?.id,
          })}><option value="">Все подборки</option>{collections.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
          {genres.length > 1 && <label>Жанр<select value={filters.genre} onChange={event => updateFilters({ ...filters, genre: event.target.value })}><option value="">Все жанры</option>{genres.map(genre => <option key={genre}>{genre}</option>)}</select></label>}
          {moods.length > 1 && <label>Настроение<select value={filters.mood} onChange={event => updateFilters({ ...filters, mood: event.target.value })}><option value="">Любое настроение</option>{moods.map(mood => <option key={mood}>{mood}</option>)}</select></label>}
          {levels.length > 0 && <label>Наполнение<select value={filters.level} onChange={event => updateFilters({ ...filters, level: event.target.value as CatalogFilters["level"] })}><option value="">Все материалы</option>{levels.map(level => <option key={level} value={level}>{levelLabels[level]}</option>)}</select></label>}
        </div>
        <button type="button" className="catalog-apply" onClick={() => {
          setFiltersOpen(false)
          document.querySelector<HTMLButtonElement>(".catalog-refine")?.focus()
        }}>Показать результаты ({available.length})</button>
        </div>
      </section>

      {!filters.query && !filtersOpen && selectedCount === (collection ? 1 : 0) &&
        <div className="index-collections" role="group" aria-label="Тематические подборки">
          {collections.map(item => {
            const picks = filterCatalog(scope, { collection: item.id })
            if (!picks.length) return null
            const cover = item.ids.map(id => picks.find(entry => entry.workId === id)?.coverSrc).find(Boolean)
            const selected = collection?.id === item.id
            return <button key={item.id} type="button" aria-pressed={selected} aria-controls="catalog-results"
              onClick={() => updateFilters({ ...filters, collection: selected ? undefined : item.id })}>
              {cover && <img alt="" src={mediaUrl(cover)} />}
              <span>{item.title}</span>
              {selected ? <Check size={20} aria-hidden /> : <small>{picks.length}</small>}
            </button>
          })}
        </div>}

      {activeFilters && <div className="index-applied">
        {chips.map(({ label, clear }) => label ? <button type="button" key={label}
          aria-label={`Убрать фильтр «${label}»`} onClick={() => updateFilters({ ...filters, ...clear })}>
          {label}<X size={16} aria-hidden /></button> : null)}
        {available.length > 0 && <button type="button" className="index-clear" onClick={() => updateFilters(parseCatalogFilters())}>Сбросить поиск и фильтры</button>}
      </div>}

      {ready && status !== "ok" && <div className="catalog-access-notice" role="status"><p>Не удалось проверить доступ к расширенным материалам. Каталог и личные заметки доступны.</p><button type="button" onClick={() => void refresh()}>Проверить снова</button></div>}

      <section id="catalog-results" className="catalog-results" aria-labelledby="available-title">
        <div className="catalog-results-heading">
          <h2 id="available-title">Доступные истории</h2>
          <span role="status" aria-live="polite">Найдено: {available.length} из {scope.length}</span>
          <label className="index-sort">
            <ArrowDownUp size={16} aria-hidden />
            <select aria-label="Сортировка" value={filters.order ?? ""} onChange={event => updateFilters({
              ...filters, order: (event.target.value || undefined) as CatalogFilters["order"],
            })}>
              <option value="">По умолчанию</option>
              <option value="title">По названию</option>
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала ранние</option>
            </select>
          </label>
        </div>
        {available.length ? <div className="catalog-grid" onClickCapture={event => {
          if (event.target instanceof Element && event.target.closest('a[href^="/work/"]')) trackStory("catalog_open")
        }}>{available.map(entry => <CatalogCard key={entry.id} entry={entry} progress={shelfReady ? state.progress[entry.workId!] : undefined} access={entry.freeMaterials ? "Рисованный мир и разбор — бесплатно" : entry.level === "guide" ? "Путеводитель, закладка и заметки — бесплатно" : entry.level === "card" ? "Базовые возможности доступны бесплатно" : !ready ? "Проверяем доступ к миру…" : status !== "ok" ? "Доступ к миру пока не проверен" : canAccessDepth(entry.workId!) ? "Мир доступен вам" : "Закладка и заметки доступны. Мир требует отдельного доступа."}
          restricted={entry.level === "world" && !entry.freeMaterials && ready && status === "ok" && !canAccessDepth(entry.workId!)}
          onShelf={onShelf.has(entry.workId!)} shelfReady={shelfReady} onAdd={() => {
          if (shelfReady && !onShelf.has(entry.workId!)) {
            patchProgress(entry.workId!, { status: "want" })
            trackStory("catalog_add")
          }
        }} />)}</div> : <div className="catalog-empty">
          <BookOpen size={35} strokeWidth={1.3} aria-hidden="true" />
          <h3>{upcoming.length || help?.planned ? "История пока в планах" : "Истории не найдены"}</h3>
          <p>{upcoming.length ? "Ниже есть совпадения в планах каталога. Отметьте интерес, чтобы мы знали, чего вы ждёте."
            : help?.planned ? "Совпадение есть среди анонсов. Эту историю пока нельзя открыть."
            : reason === "typo" ? "Возможно, в запросе опечатка."
            : reason === "format" ? "Совпадение есть в другом разделе каталога."
            : reason === "filters" ? "Эти условия не дают совпадений. Попробуйте изменить фильтры."
            : "Попробуйте часть названия, фамилию автора или имя героя."}</p>
          {help && (help.allFormats
            ? <Link href={"/catalog" + catalogQuery(help.filters)} className="copper-button">{help.label}</Link>
            : <button type="button" className="copper-button" onClick={() => updateFilters(help.filters)}>{help.label}</button>)}
          {(!help || filters.query || selectedCount > 1 && catalogQuery(help.filters) !== catalogQuery({ order: filters.order })) && <button type="button" onClick={() => updateFilters(parseCatalogFilters())} className={help ? "index-reset" : "copper-button"}>Сбросить поиск и фильтры</button>}
        </div>}
      </section>

      {upcoming.length > 0 && <section className="catalog-upcoming" aria-labelledby="upcoming-title"><div className="catalog-upcoming-heading"><p className="story-kicker">Планы каталога</p><h2 id="upcoming-title">Готовим к публикации</h2><p>Эти истории пока в планах. Отметьте те, которые вы хотели бы увидеть в Листории.</p></div><div className="catalog-upcoming-list">{upcoming.map(entry => <article key={entry.id} className="catalog-upcoming-card"><BookCover title={entry.title} tone={entry.coverTone} compact /><div><span className="catalog-soon">Планируем</span><h3>{entry.title}</h3><p>{entry.author}</p><button type="button" disabled={!ready || waitlist.includes(entry.id) || pendingSoon !== null} onClick={() => void onWaitlist(entry.id)}>{waitlist.includes(entry.id) ? "Интерес сохранён" : pendingSoon === entry.id ? "Сохраняем…" : "Мне интересно"}</button></div></article>)}</div></section>}
      {message && <p className="catalog-feedback" role="status">{message}</p>}
      <aside className="catalog-explainer"><h2>Что означает «Мир создан»?</h2><p>У истории уже есть иллюстрации, герои и разборы. На карточке указано, какие главы или сезоны мы подготовили. Например, у «Друзей» можно пройти первые четыре сезона.</p><p>Нажмите «Что внутри», чтобы узнать, какие материалы доступны вам. Чтобы избежать спойлеров, отмечайте прочитанные главы и просмотренные серии.</p><Link href="/about" className="story-text-link">Как устроена Листория</Link></aside>
    </div>
  )
}
