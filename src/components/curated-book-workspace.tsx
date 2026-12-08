"use client"

import Link from "next/link"
import { Fragment } from "react"
import { getBookWorkspace } from "@/lib/book-workspaces"
import { getAuthorForWork } from "@/lib/authors"
import { useEffect, useRef, useState } from "react"
import { BookCover } from "./book-cover"
import { WorkCast } from "./work-cast"
import { WorkAtlas } from "./work-atlas"
import { WorkCompanion } from "./work-companion"
import { WorkConfusion } from "./work-confusion"
import { WorkDiary } from "./work-diary"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { BookUnderstandingCheck } from "./book-understanding-check"
import { orwellChapterLabel } from "@/lib/orwell-chapters"
import { crimeChapterLabel } from "@/lib/crime-chapters"
import { flowersForAlgernonChapterLabel } from "@/lib/flowers-for-algernon-chapters"
import { WorldAccessGate } from "./world-access-gate"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { useWorkWorld } from "@/lib/work-world-context"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { mediaUrl } from "@/lib/media-url"
import { workHeroSrc } from "@/lib/work-hero"
import { masterSections, resolveMasterSection, type MasterSection } from "@/lib/master-sections"
import type { Work, WorkProgressStatus } from "@/lib/types"
import type { DiscussionTarget } from "@/lib/discussion-target"

export function CuratedBookWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const copy = getBookWorkspace(work.id)!
  const author = getAuthorForWork(work.id)!
  const { getProgress, setBookmark, patchProgress, addNote, ready: storeReady } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError } = useAccess()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const [section, setSection] = useState<MasterSection>(() => resolveMasterSection(initialTab))
  const [worldSection, setWorldSection] = useState(initialTab === "atlas" ? "atlas" : "cast")
  const [focusedCharacterId, setFocusedCharacterId] = useState<string>()
  const [discussionTarget, setDiscussionTarget] = useState<DiscussionTarget | null>(null)
  const discussionPanel = useRef<HTMLElement>(null)
  const [mode, setMode] = useState(initialTab === "confusion" ? "explain" : "talk")
  const [reviewedTopic, setReviewedTopic] = useState<string>()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(chapter)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [saved, setSaved] = useState("")
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const editorButton = useRef<HTMLButtonElement>(null)
  const chapterSelect = useRef<HTMLSelectElement>(null)
  const initialEditorOpened = useRef(false)
  const chapters = ready ? payload?.chapterGuides ?? [] : []
  const max = chapters.length ? Math.max(...chapters.map(g => g.index)) : copy.chapters
  const depth = canAccessDepth(work.id)
  const isCrime = work.id === "crime-and-punishment"
  const isOrwell = work.id === "nineteen-eighty-four"
  const isAlgernon = work.id === "flowers-for-algernon"
  const structured = isCrime || isOrwell || isAlgernon
  const unit = isAlgernon ? "отчёт" : "глава"
  const readingLabel = (index: number) =>
    isCrime ? crimeChapterLabel(index) : isOrwell ? orwellChapterLabel(index) : isAlgernon ? flowersForAlgernonChapterLabel(index) : `Глава ${index}`
  const check = ready && depth ? payload?.world?.understandingCheck : undefined
  const topics = ready && depth ? payload?.unlocked.confusionNodes ?? [] : []

  useEffect(() => {
    if (!storeReady || initialEditorOpened.current) return
    initialEditorOpened.current = true
    if (initialTab === "bookmark") { setDraft(chapter); setEditing(true) }
  }, [storeReady, chapter, initialTab])

  useEffect(() => {
    setFocusedCharacterId(undefined)
    setDiscussionTarget(null)
    setReviewedTopic(undefined)
  }, [chapter])

  function updateUrl(id: MasterSection, worldView = worldSection, discussionMode = mode) {
    const url = new URL(window.location.href)
    url.searchParams.set("tab", id === "world" ? worldView : id === "discuss" ? discussionMode === "explain" ? "confusion" : "companion" : id)
    window.history.replaceState(null, "", url.toString())
  }

  function choose(id: MasterSection) { setSection(id); updateUrl(id) }
  function discuss(target: DiscussionTarget | null = null) {
    setDiscussionTarget(target); setMode("talk"); setSection("discuss")
    updateUrl("discuss", worldSection, "talk")
    requestAnimationFrame(() => {
      discussionPanel.current?.scrollIntoView({ block: "start" })
      discussionPanel.current?.focus({ preventScroll: true })
    })
  }

  function chooseWorld(view: string) { setWorldSection(view); updateUrl("world", view) }
  function chooseMode(next: string) { setMode(next); updateUrl("discuss", worldSection, next) }

  async function saveProgress() {
    setSaving(true); setSaveError(""); setSaved("")
    const synced = await syncBookmarkToServer(work.id, { kind: "chapter", index: draft, label: draft ? readingLabel(draft) : "Начало" })
    if (!synced.ok) { setSaveError(synced.error); setSaving(false); return }
    setBookmark(work.id, synced.bookmark); setSaving(false); setEditing(false)
    setSaved(draft ? `Прогресс сохранён: ${readingLabel(draft)}.` : "Прогресс сохранён: начало книги.")
    editorButton.current?.focus()
  }

  function editProgress() {
    setDraft(chapter); setEditing(!editing); setSaved(""); setSaveError("")
    if (!editing) requestAnimationFrame(() => chapterSelect.current?.focus())
  }

  const heroSrc = mediaUrl(workHeroSrc(work))
  const heroFit = work.headerSrc ? "cover" : "contain"
  return <article className="work-page master-book">
    <header className={`master-hero${heroFit === "contain" ? " master-hero--contain" : ""}`} style={heroSrc ? { backgroundImage: `linear-gradient(90deg,rgba(9,30,21,.9),rgba(9,30,21,.55) 45%,rgba(9,30,21,.35)),url("${heroSrc}")` } : undefined}>
      <nav className="master-breadcrumb" aria-label="Хлебные крошки"><Link href="/catalog">Каталог</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span><span aria-current="page">{work.title}</span></nav>
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div>
        <div><Link className="master-author" href={`/catalog/books/authors/${author.id}`}>{author.name}</Link><h1>{work.title}</h1><p className="master-meta">{copy.meta}</p><p className="master-lead">{copy.lead}</p></div>
      </div>
    </header>
    <section className="master-progress" aria-label="Мой прогресс">
      <div className="master-progress-row"><div><strong>{!storeReady ? "Загружаем ваш прогресс…" : chapter ? structured ? `Прочитано: ${readingLabel(chapter)}` : `Прочитана глава ${chapter} из ${max}` : "Ещё не начали читать"}</strong><p>Укажите последний полностью прочитанный {unit}. Материалы открываются до его конца.</p></div><button ref={editorButton} className="master-secondary" disabled={!storeReady || saving} onClick={editProgress} aria-expanded={editing} aria-controls="master-progress-editor">{chapter ? `Изменить ${unit}` : `Указать ${unit}`}</button></div>
      {editing && <form id="master-progress-editor" className="master-progress-editor" onSubmit={event => { event.preventDefault(); void saveProgress() }}>
        <label htmlFor="master-read-chapter">{isAlgernon ? "Номер отчёта" : "Последняя прочитанная глава"}<select ref={chapterSelect} id="master-read-chapter" value={draft} disabled={!ready || saving || !chapters.length} onChange={event => setDraft(Number(event.target.value))}><option value={0}>Ещё не начал(а)</option>{chapters.map(g => <option key={g.index} value={g.index}>{structured ? readingLabel(g.index) : g.label}</option>)}</select></label>
        {isCrime && <p className="master-small">Шесть частей и эпилог. Выбирайте часть и главу по своему изданию; номера страниц не нужны.</p>}
        {isOrwell && <p className="master-small">Три части: 8, 10 и 6 глав. Приложение о новоязе отмечается отдельно. Выбирайте часть и главу, а не номер страницы.</p>}
        {isAlgernon && <p className="master-small">Семнадцать отчётов Чарли. Выбирайте номер отчёта по своему изданию романа 1966 года, а не страницу.</p>}
        <button className="master-primary" disabled={!ready || saving || !chapters.length}>{saving ? "Сохраняем…" : "Сохранить прогресс"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); editorButton.current?.focus() }}>Отмена</button>
        {!ready && <p role="status">Загружаем список {isAlgernon ? "отчётов" : "глав"}…</p>}
        {ready && !chapters.length && <p>Список {isAlgernon ? "отчётов" : "глав"} сейчас недоступен. Попробуйте обновить материалы ниже.</p>}
      </form>}
      {saveError && <p role="alert" className="master-error">{saveError}</p>}{saved && <p className="master-save-notice" role="status">{saved}</p>}
    </section>
    <div className="master-body">
      <div className="master-tabs" role="tablist" aria-label="Разделы книги" onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
        event.preventDefault(); const current = masterSections.findIndex(s => s.id === section)
        const index = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
        choose(masterSections[index].id); buttons.current[index]?.focus()
      }}>{masterSections.map((s, index) => <button key={s.id} ref={node => { buttons.current[index] = node }} id={`master-tab-${s.id}`} role="tab" aria-selected={section === s.id} aria-controls={`master-panel-${s.id}`} tabIndex={section === s.id ? 0 : -1} onClick={() => choose(s.id)}>{s.label}</button>)}</div>
      <div className="master-sheet paper-surface">
        {syncError && <p className="master-error" role="status">{syncError}</p>}
        {error && <div className="master-error" role="alert"><p>{error}</p><button className="master-text-button" onClick={() => void refresh()}>Повторить загрузку материалов</button></div>}
        <section id="master-panel-about" role="tabpanel" aria-labelledby="master-tab-about" hidden={section !== "about"}>
          <div className="master-overview"><div><h2>{copy.heading}</h2><p>{copy.introduction}</p>
            <div className="master-themes"><h3>{copy.pointersHeading}</h3><dl>{copy.pointers.map(([title, text]) => <Fragment key={title}><dt>{title}</dt><dd>{text}</dd></Fragment>)}</dl></div>
          </div><aside className="master-aside"><h3>{chapter ? (isAlgernon ? "Продолжим с вашего отчёта" : "Продолжим с вашей главы") : "Начните со своего места"}</h3><p>{chapter ? ready && payload?.chapterGuides.find(g => g.index === chapter)?.hint || (isAlgernon ? "Откроем героев, места и вопросы до прочитанного отчёта." : "Откроем героев, места и вопросы до прочитанной главы.") : `Читаете книгу вне сайта? Укажите, сколько ${isAlgernon ? "отчётов" : "глав"} уже прочитали: так мы сохраним границу спойлеров.`}</p><button className="master-primary" onClick={() => chapter ? choose("discuss") : editProgress()}>{chapter ? "Обсудить с лисом" : isAlgernon ? "Указать прочитанный отчёт" : "Указать прочитанную главу"}</button><button className="master-text-button" onClick={() => choose("world")}>Посмотреть героев и связи</button><div className="master-author-card"><img src={mediaUrl(`/brand/authors/${author.id}.webp`)} width={64} height={80} alt={`Рисованный портрет: ${author.name}`} /><Link href={`/catalog/books/authors/${author.id}`}>Об авторе: {author.name}</Link></div></aside></div>
        </section>
        <section id="master-panel-world" role="tabpanel" aria-labelledby="master-tab-world" hidden={section !== "world"}>
          <div className="master-subnav" aria-label="Материалы мира"><button aria-pressed={worldSection === "cast"} onClick={() => chooseWorld("cast")}>Герои и связи</button><button aria-pressed={worldSection === "atlas"} onClick={() => chooseWorld("atlas")}>Места и события</button></div>
          {!depth ? <WorldAccessGate title="Мир книги" /> : !ready ? <p role="status">Открываем материалы до вашей главы…</p> : worldSection === "cast" ? <WorkCast key={`cast:${chapter}`} work={work} bookmark={bookmark} initialCharacterId={focusedCharacterId} onDiscuss={id => discuss(id ? { kind: "character", id } : null)} /> : <WorkAtlas key={`atlas:${chapter}`} work={work} bookmark={bookmark} onCharacter={id => { setFocusedCharacterId(id); chooseWorld("cast") }} onDiscuss={id => discuss({ kind: "place", id })} />}
        </section>
        <section id="master-panel-discuss" ref={discussionPanel} tabIndex={-1} role="tabpanel" aria-labelledby="master-tab-discuss" hidden={section !== "discuss"}>
          <div className="master-subnav" aria-label="Как обсудить книгу"><button aria-pressed={mode === "talk"} onClick={() => chooseMode("talk")}>Поговорить</button><button aria-pressed={mode === "explain"} onClick={() => chooseMode("explain")}>Объяснить сцену</button>{check && <button aria-pressed={mode === "quiz"} onClick={() => { setMode("quiz"); setSection("discuss") }}>Проверить понимание</button>}</div>
          {check && <div hidden={mode !== "quiz"}><BookUnderstandingCheck key={chapter} {...(isOrwell ? { workTitle: "1984", boundaryLabel: "После финальной главы", savedBoundary: "вашей закладке" } : {})} questions={check.questions} onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => choose("records")} onReview={id => { setReviewedTopic(id); chooseMode("explain"); requestAnimationFrame(() => discussionPanel.current?.focus()) }} /></div>}
          {mode === "talk" ? <WorkCompanion work={work} bookmark={bookmark} discussionTarget={discussionTarget} onClearSubject={() => discuss()} /> : mode === "quiz" && check ? null : !depth ? <WorldAccessGate title="Объяснить сцену" /> : <>
            {structured && topics.length > 0 && <section className="crime-readings" aria-label="Подготовленные разборы"><h2>Вернуться к сцене</h2><p>Только до прочитанной главы. События и возможные трактовки отмечены в самом разборе.</p><div className="crime-topic-buttons">{topics.map(topic => <button className="master-secondary" key={topic.id} aria-pressed={(reviewedTopic ?? topics[topics.length - 1]?.id) === topic.id} onClick={() => setReviewedTopic(topic.id)}>{topic.title}</button>)}</div>{(() => { const topic = topics.find(t => t.id === reviewedTopic) ?? topics[topics.length - 1]; return topic ? <article className="crime-reading" aria-live="polite"><p className="story-eyebrow">Подготовленный разбор · {topic.unlockedAt.label}</p><h3>{topic.title}</h3><p>{topic.summary}</p><p><em>{topic.discussionQuestion}</em></p></article> : null })()}</section>}
            <WorkConfusion work={work} bookmark={bookmark} />
          </>}
          {structured && !check && chapter < (isOrwell ? 24 : 41) && <p className="master-small">{isOrwell ? "После финальной главы" : "После эпилога"} здесь откроется проверка понимания: наблюдения по тексту и вопросы для своего прочтения.</p>}
        </section>
        <section id="master-panel-records" role="tabpanel" aria-labelledby="master-tab-records" hidden={section !== "records"}>
          <h2>То, что хочется оставить</h2><p className="master-records-intro">Мысли, цитаты и впечатления от книги — в одном месте. Записи сохраняются в этом браузере.</p>
          <PersonalBookQuotes workId={work.id} bookmark={bookmark} />
          <WorkDiary work={work} bookmark={bookmark} title="Мои мысли о книге" />
          <details className="master-rating"><summary>Мой путь и оценка книги</summary><div className="master-status-controls"><label htmlFor="master-reading-status">Мой статус<select id="master-reading-status" value={progress.status ?? "want"} onChange={event => patchProgress(work.id, { status: event.target.value as WorkProgressStatus })}><option value="want">Хочу прочитать</option><option value="in_progress">Читаю</option><option value="finished">Прочитано</option></select></label><fieldset><legend>Оценка по желанию</legend>{[1, 2, 3, 4, 5].map(rating => <button key={rating} aria-label={`Оценка ${rating} из 5`} aria-pressed={progress.rating === rating} onClick={() => patchProgress(work.id, { rating: progress.rating === rating ? null : rating })}>{rating}</button>)}</fieldset></div><p className="master-small">Статус «Прочитано» не открывает следующие главы автоматически. Для материалов по-прежнему используется указанный прогресс.</p></details>
        </section>
        {isOrwell && <details className="master-rating"><summary>О материалах и источниках</summary><p>Основа — роман Джорджа Оруэлла, три части и приложение. Разборы отделяют события от объяснений персонажей и возможных прочтений. Иллюстрации — художественные образы, не карта города.</p><p><a href="https://www.orwellfoundation.com/wp-content/uploads/2010/09/Nineteen-Eighty-Four.pdf" target="_blank" rel="noreferrer">Первая глава · Orwell Foundation</a> · <a href="https://orwell.ru/library/novels/1984/english/" target="_blank" rel="noreferrer">Структура и текст романа · Orwell.ru</a></p></details>}
      </div>
    </div>
  </article>
}
