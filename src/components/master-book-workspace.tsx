"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { BookCover } from "./book-cover"
import { WorkCast } from "./work-cast"
import { WorkAtlas } from "./work-atlas"
import { WorkCompanion } from "./work-companion"
import { WorkConfusion } from "./work-confusion"
import { WorkDiary } from "./work-diary"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { WorldAccessGate } from "./world-access-gate"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { useWorkWorld } from "@/lib/work-world-context"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { mediaUrl } from "@/lib/media-url"
import { masterSections, resolveMasterSection, type MasterSection } from "@/lib/master-sections"
import type { Work, WorkProgressStatus } from "@/lib/types"
import type { DiscussionTarget } from "@/lib/discussion-target"

export function MasterBookWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { getProgress, setBookmark, patchProgress, ready: storeReady } = useStore()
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
  const max = chapters.length ? Math.max(...chapters.map(g => g.index)) : 32
  const depth = canAccessDepth(work.id)

  useEffect(() => {
    if (!storeReady || initialEditorOpened.current) return
    initialEditorOpened.current = true
    if (initialTab === "bookmark") { setDraft(chapter); setEditing(true) }
  }, [storeReady, chapter, initialTab])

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
    const synced = await syncBookmarkToServer(work.id, { kind: "chapter", index: draft, label: draft ? `Глава ${draft}` : "Начало" })
    if (!synced.ok) { setSaveError(synced.error); setSaving(false); return }
    setBookmark(work.id, synced.bookmark); setSaving(false); setEditing(false)
    setSaved(draft ? `Прогресс сохранён: прочитана глава ${draft}.` : "Прогресс сохранён: начало книги.")
    editorButton.current?.focus()
  }

  function editProgress() {
    setDraft(chapter); setEditing(!editing); setSaved(""); setSaveError("")
    if (!editing) requestAnimationFrame(() => chapterSelect.current?.focus())
  }

  return <article className="work-page master-book">
    <header className="master-hero">
      <nav className="master-breadcrumb" aria-label="Хлебные крошки"><Link href="/catalog">Каталог</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span><span aria-current="page">{work.title}</span></nav>
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div>
        <div><Link className="master-author" href="/catalog/books/authors/mikhail-bulgakov">Михаил Булгаков</Link><h1>{work.title}</h1><p className="master-meta">Роман · Москва и Ершалаим · Мир Листории</p><p className="master-lead">Вернитесь к прочитанному: узнайте героев ближе, обсудите странную сцену с лисом и сохраните то, что осталось с вами.</p></div>
      </div>
    </header>
    <section className="master-progress" aria-label="Мой прогресс">
      <div className="master-progress-row"><div><strong>{!storeReady ? "Загружаем ваш прогресс…" : chapter ? `Прочитана глава ${chapter} из ${max}` : "Ещё не начали читать"}</strong><p>Укажите последнюю полностью прочитанную главу. Материалы открываются до её конца.</p></div><button ref={editorButton} className="master-secondary" disabled={!storeReady || saving} onClick={editProgress} aria-expanded={editing} aria-controls="master-progress-editor">{chapter ? "Изменить главу" : "Указать главу"}</button></div>
      {editing && <form id="master-progress-editor" className="master-progress-editor" onSubmit={event => { event.preventDefault(); void saveProgress() }}>
        <label htmlFor="master-read-chapter">Последняя прочитанная глава<select ref={chapterSelect} id="master-read-chapter" value={draft} disabled={!ready || saving || !chapters.length} onChange={event => setDraft(Number(event.target.value))}><option value={0}>Ещё не начал(а)</option>{chapters.map(g => <option key={g.index} value={g.index}>{g.label}</option>)}</select></label>
        <button className="master-primary" disabled={!ready || saving || !chapters.length}>{saving ? "Сохраняем…" : "Сохранить прогресс"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); editorButton.current?.focus() }}>Отмена</button>
        {!ready && <p role="status">Загружаем список глав…</p>}
        {ready && !chapters.length && <p>Список глав сейчас недоступен. Попробуйте обновить материалы ниже.</p>}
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
          <div className="master-overview"><div><h2>История, в которой хочется разобраться</h2><p>Жаркий вечер на Патриарших прудах. Двое литераторов спорят о существовании Христа, когда к разговору присоединяется незнакомец. Его спокойная уверенность нарушает привычный порядок вещей.</p>
            <div className="master-themes"><h3>С чем входить в роман</h3><dl><dt>Замечать, кто рассказывает</dt><dd>Сравнивайте уверенность персонажа с тем, что действительно происходит в сцене.</dd><dt>Держать рядом два города</dt><dd>Москва и древний Ершалаим постепенно складываются в общую историю. Следите за перекличками, не торопясь их объяснять.</dd><dt>Разрешить себе не всё понимать</dt><dd>Странность — часть чтения. К непонятному эпизоду можно вернуться вместе с лисом.</dd></dl></div>
          </div><aside className="master-aside"><h3>{chapter ? "Продолжим с вашей главы" : "Начните со своего места"}</h3><p>{chapter ? ready && payload?.chapterGuides.find(g => g.index === chapter)?.hint || "Откроем героев, места и вопросы до прочитанной главы." : "Читаете книгу вне сайта? Укажите, сколько глав уже прочитали: так мы сохраним границу спойлеров."}</p><button className="master-primary" onClick={() => chapter ? choose("discuss") : editProgress()}>{chapter ? "Обсудить с лисом" : "Указать прочитанную главу"}</button><button className="master-text-button" onClick={() => choose("world")}>Посмотреть героев и связи</button><div className="master-author-card"><img src={mediaUrl("/brand/authors/mikhail-bulgakov.webp")} width={64} height={80} alt="Рисованный портрет Михаила Булгакова" /><Link href="/catalog/books/authors/mikhail-bulgakov">О Михаиле Булгакове</Link></div></aside></div>
        </section>
        <section id="master-panel-world" role="tabpanel" aria-labelledby="master-tab-world" hidden={section !== "world"}>
          <div className="master-subnav" aria-label="Материалы мира"><button aria-pressed={worldSection === "cast"} onClick={() => chooseWorld("cast")}>Герои и связи</button><button aria-pressed={worldSection === "atlas"} onClick={() => chooseWorld("atlas")}>Места и события</button></div>
          {!depth ? <WorldAccessGate title="Мир книги" /> : !ready ? <p role="status">Открываем материалы до вашей главы…</p> : worldSection === "cast" ? <WorkCast work={work} bookmark={bookmark} initialCharacterId={focusedCharacterId} onDiscuss={id => discuss(id ? { kind: "character", id } : null)} /> : <WorkAtlas work={work} bookmark={bookmark} onCharacter={id => { setFocusedCharacterId(id); chooseWorld("cast") }} onDiscuss={id => discuss({ kind: "place", id })} />}
        </section>
        <section id="master-panel-discuss" ref={discussionPanel} tabIndex={-1} role="tabpanel" aria-labelledby="master-tab-discuss" hidden={section !== "discuss"}>
          <div className="master-subnav" aria-label="Как обсудить книгу"><button aria-pressed={mode === "talk"} onClick={() => chooseMode("talk")}>Поговорить</button><button aria-pressed={mode === "explain"} onClick={() => chooseMode("explain")}>Объяснить сцену</button></div>
          {mode === "talk" ? <WorkCompanion work={work} bookmark={bookmark} discussionTarget={discussionTarget} onClearSubject={() => discuss()} /> : !depth ? <WorldAccessGate title="Объяснить сцену" /> : <WorkConfusion work={work} bookmark={bookmark} />}
        </section>
        <section id="master-panel-records" role="tabpanel" aria-labelledby="master-tab-records" hidden={section !== "records"}>
          <h2>То, что хочется оставить</h2><p className="master-records-intro">Мысли, цитаты и впечатления от книги — в одном месте. Записи сохраняются в этом браузере.</p>
          <PersonalBookQuotes workId={work.id} bookmark={bookmark} />
          <WorkDiary work={work} bookmark={bookmark} title="Мои мысли о книге" />
          <details className="master-rating"><summary>Мой путь и оценка книги</summary><div className="master-status-controls"><label htmlFor="master-reading-status">Мой статус<select id="master-reading-status" value={progress.status ?? "want"} onChange={event => patchProgress(work.id, { status: event.target.value as WorkProgressStatus })}><option value="want">Хочу прочитать</option><option value="in_progress">Читаю</option><option value="finished">Прочитано</option></select></label><fieldset><legend>Оценка по желанию</legend>{[1, 2, 3, 4, 5].map(rating => <button key={rating} aria-label={`Оценка ${rating} из 5`} aria-pressed={progress.rating === rating} onClick={() => patchProgress(work.id, { rating: progress.rating === rating ? null : rating })}>{rating}</button>)}</fieldset></div><p className="master-small">Статус «Прочитано» не открывает следующие главы автоматически. Для материалов по-прежнему используется указанный прогресс.</p></details>
        </section>
      </div>
    </div>
  </article>
}
