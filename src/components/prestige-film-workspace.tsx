"use client"

import { PrestigeDuo } from "./prestige-duo"
import Link from "next/link"
import { WorkTrail } from "./work-shelf-button"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { BookCover } from "./book-cover"
import { WorkDiary } from "./work-diary"
import { useDiscussionDrawer } from "./discussion-drawer"
import { PrestigeConversation, PrestigeAnalysis } from "./prestige-discussion"
import { PrestigeWorld, type TimelinePosition } from "./prestige-world"
import "./prestige-world.css"
import { InceptionUnderstandingCheck } from "./inception-understanding-check"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { SignInButton } from "./auth-controls"
import { useWorkWorld } from "@/lib/work-world-context"
import { mediaUrl } from "@/lib/media-url"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { filmTimeBookmark } from "@/lib/film-viewing"
import { formatBookmark } from "@/lib/bookmark"
import { type DiscussionTarget } from "@/lib/discussion-target"
import { canOpenPrestigeAnalysis, prestigeCompletedBookmark, prestigeFilmSections, resolvePrestigeFilmSection, prestigeView, type PrestigeView, type PrestigeFilmSection } from "@/lib/prestige-workspace"
import type { Bookmark, Work } from "@/lib/types"

type Mode = "companion" | "explain" | "quiz"
export function PrestigeFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { ready: storeReady, getProgress, patchProgress, addNote } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError, guest, status: accessStatus, refresh: retryAccess } = useAccess()
  const bookmark = getProgress(work.id).bookmark
  const complete = storeReady && canOpenPrestigeAnalysis(bookmark)
  const depth = canAccessDepth(work.id)
  const checkAccess = work.hasWorld && !depth && accessStatus !== "ok"
  const world = ready && depth && complete ? payload?.world : null
  const open = Boolean(world && payload?.unlocked.characters.length)
  const [returning, setReturning] = useState<"intro" | "offer" | undefined>(initialTab === "duo" ? "intro" : undefined)
  const [section, setSection] = useState(() => resolvePrestigeFilmSection(initialTab))
  const [scene, setScene] = useState<TimelinePosition>()
  const [view, setView] = useState(() => prestigeView(initialTab))
  const [mode, setMode] = useState<Mode>(initialTab === "quiz" ? "quiz" : ["analysis", "confusion", "ending"].includes(initialTab ?? "") ? "explain" : "companion")
  const conversation = useDiscussionDrawer<{ target?: DiscussionTarget }>(work.id)
  const [topicId, setTopicId] = useState(initialTab === "ending" ? "ending" : "three-parts")
  const resumeDuo = useRef<"intro" | "offer" | undefined>(
    initialTab === "duo-continue" ? "offer" : initialTab === "duo-bookmark" ? "intro" : undefined
  )
  const [editing, setEditing] = useState(initialTab === "bookmark" || Boolean(resumeDuo.current))
  const viewingStatus = complete ? "finished" : bookmark.kind === "timecode" && bookmark.seconds > 0 ? "watching" : "new"
  const [draft, setDraft] = useState(viewingStatus)
  const editorHydrated = useRef(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [notice, setNotice] = useState("")
  const progressButton = useRef<HTMLButtonElement>(null)
  const statusSelect = useRef<HTMLSelectElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open && conversation.request) conversation.close()
  }, [open, conversation.request, conversation.close])
  useEffect(() => { if (editing) statusSelect.current?.focus() }, [editing])
  useEffect(() => {
    if (!storeReady || editorHydrated.current) return
    editorHydrated.current = true
    if (initialTab === "bookmark" || resumeDuo.current) setDraft(viewingStatus)
  }, [storeReady, initialTab, viewingStatus])

  function navigate(next: PrestigeFilmSection, tab: string, focus = true) {
    setReturning(undefined)
    setSection(next)
    if (next !== "discuss" && tab !== "timeline") setScene(undefined)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", tab)
    url.hash = ""
    window.history.replaceState(null, "", url.toString())
    if (focus) requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true })
      panel.current?.scrollIntoView({ block: "start" })
    })
  }
  function showWorld(next: PrestigeView) {
    setView(next)
    navigate("world", next)
  }
  function discuss(next: Mode, topic = topicId) {
    setTopicId(topic)
    setMode(next)
    navigate("discuss", next === "explain" ? topic === "ending" ? "ending" : "confusion" : next)
  }
  function selectSection(next: PrestigeFilmSection) {
    if (next === "world") setView("world")
    if (next === "discuss") setMode("companion")
    navigate(next, { about: "guide", world: "world", discuss: "companion", records: "diary" }[next], false)
  }
  function ask(target?: DiscussionTarget) {
    conversation.open({ target })
  }
  function editProgress() {
    setDraft(complete ? "finished" : bookmark.kind === "timecode" && bookmark.seconds > 0 ? "watching" : "new")
    setSaveError(""); setEditing(true)
    requestAnimationFrame(() => statusSelect.current?.focus())
  }
  function markForDuo(afterTrial: boolean) {
    setReturning(undefined)
    resumeDuo.current = afterTrial ? "offer" : "intro"
    editProgress()
  }
  function doneEditing(finished = false) {
    setEditing(false)
    if (resumeDuo.current) {
      if (finished) {
        navigate("about", "duo", false)
        setReturning(resumeDuo.current)
      } else if (new URL(location.href).searchParams.get("tab")?.startsWith("duo-")) {
        navigate("about", "guide", false)
      }
      resumeDuo.current = undefined
    }
    progressButton.current?.focus()
  }
  async function saveProgress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checkAccess || (guest && !depth)) return
    if (saving || !storeReady) return
    const data = new FormData(event.currentTarget)
    const next: Bookmark | null = draft === "finished" ? prestigeCompletedBookmark() : draft === "new" ? { kind: "timecode", seconds: 0, label: "Начало" } : filmTimeBookmark(Number(data.get("hours")), Number(data.get("minutes")))
    if (!next) { setSaveError("Проверьте часы и минуты: минуты от 0 до 59, общее время до 8 часов."); return }
    setSaving(true); setSaveError("")
    try {
      const synced = await syncBookmarkToServer(work.id, next)
      if (!synced.ok) { setSaveError(synced.error); return }
      patchProgress(work.id, { bookmark: synced.bookmark, status: draft === "finished" ? "finished" : draft === "new" ? "want" : "in_progress" })
      doneEditing(draft === "finished"); setNotice("Просмотр сохранён.")
    } finally { setSaving(false) }
  }
  const boundary = !storeReady || !ready ? <p role="status">Открываем материалы до сохранённой границы…</p> : checkAccess ? null : error ? <div role="alert"><p>{error}</p><button className="master-secondary" onClick={() => void refresh()}>Повторить загрузку</button></div> : !depth ? <div className="film-boundary"><h2>Нужен доступ к миру</h2><p>Отметка просмотра и доступ к материалам проверяются отдельно. {complete ? "Полный просмотр уже отмечен." : guest ? "Чтобы сохранить просмотр, войдите в профиль." : "Просмотр можно указать над разделами."} Доступ к этому миру можно проверить в личной библиотеке.</p><Link className="master-primary" href="/catalog/films?q=Престиж">Проверить доступ в каталоге</Link></div> : !complete ? <div className="film-boundary"><p className="film-eyebrow">После полного просмотра</p><h2>Сначала досмотрите фильм</h2><p>В мире и разборе есть развязка. Подтвердите просмотр всего фильма, когда будете готовы.</p><button className="master-primary" onClick={editProgress}>Указать мой просмотр</button></div> : <div role="status"><p>Обновляем открытый мир…</p><button className="master-secondary" onClick={() => void refresh()}>Обновить материалы</button></div>

  return <article className="work-page master-book inception-film prestige-exemplar" data-section={section}>
    <header className="master-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,30,21,.94),rgba(8,30,21,.65) 55%,rgba(8,30,21,.15)),url("${mediaUrl(work.headerSrc)}")` }}>
      <WorkTrail work={work} />
      {section === "about" ? <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div><div><p className="master-author">Фильм Кристофера Нолана</p><h1>Престиж</h1><p className="master-meta">2006 · 2 ч 10 мин · Драматический триллер</p><p className="master-lead">Перед просмотром подскажем, за чем следить. После фильма можно сравнить порядок сцен с хронологией событий и разобрать оба фокуса.</p></div></div> : <h1 className="pf-title">Престиж</h1>}
    </header>
    <section id="watch-progress" className="master-progress film-viewing" aria-label="Мой просмотр">
      <div className="film-viewing-summary"><div><strong>{!storeReady ? "Загружаем просмотр…" : complete ? "Посмотрел(а) полностью" : bookmark.kind === "timecode" && bookmark.seconds ? `Смотрю · ${formatBookmark(bookmark)}` : "Ещё не смотрел(а)"}</strong><p>{complete ? "В разборе есть спойлеры." : "Сохраните время или отметьте полный просмотр для разбора."}</p></div><button ref={progressButton} className="master-secondary" aria-expanded={editing} aria-controls="prestige-viewing-editor" disabled={saving || !storeReady} onClick={() => editing ? doneEditing() : editProgress()}>{editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить просмотр" : "Указать просмотр"}</button></div>
      {editing && <form id="prestige-viewing-editor" className="film-progress-editor" onSubmit={saveProgress}>
        <label>Мой просмотр<select ref={statusSelect} value={draft} disabled={saving} onChange={event => setDraft(event.target.value)}><option value="new">Ещё не смотрел(а)</option><option value="watching">Смотрю — сохранить место</option><option value="finished">Посмотрел(а) полностью</option></select></label>
        {draft === "watching" && <div className="film-time-inputs"><label>Часы<input name="hours" type="number" inputMode="numeric" min="0" max="8" step="1" required defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds / 3600) : 0} /></label><label>Минуты<input name="minutes" type="number" inputMode="numeric" min="0" max="59" step="1" required defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds % 3600 / 60) : 0} /></label></div>}
        {checkAccess ? <button type="button" className="master-primary" disabled={accessStatus === "loading"} onClick={() => void retryAccess()}>{accessStatus === "loading" ? "Проверяем доступ…" : "Проверить доступ снова"}</button> : guest && !depth ? <SignInButton className="master-primary">Войти, чтобы сохранить</SignInButton> : <button className="master-primary" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить просмотр"}</button>}<button type="button" className="master-text-button" disabled={saving} onClick={() => doneEditing()}>Отмена</button><p>Время поможет вернуться к фильму. Разбор откроется только после отметки о полном просмотре.</p>
      </form>}{saveError && <p role="alert" className="film-save-error">{saveError}</p>}{notice && <p role="status" className="sr-only">{notice}</p>}
    </section>
    <div className="master-body"><div id="watch-sections" className="master-tabs" role="tablist" aria-label="Разделы фильма" onKeyDown={event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
      event.preventDefault(); const current = prestigeFilmSections.findIndex(item => item.id === section)
      const next = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
      selectSection(prestigeFilmSections[next].id); tabs.current[next]?.focus()
    }}>{prestigeFilmSections.map((item, index) => <button key={item.id} ref={node => { tabs.current[index] = node }} id={`prestige-tab-${item.id}`} role="tab" aria-selected={section === item.id} aria-controls={`prestige-panel-${item.id}`} tabIndex={section === item.id ? 0 : -1} onClick={() => selectSection(item.id)}>{item.label}</button>)}</div>
      <div className="master-sheet paper-surface">{syncError && <div role="status"><p>{syncError}</p>{checkAccess && !editing && <button className="master-secondary" onClick={() => void retryAccess()}>Проверить доступ снова</button>}</div>}<section ref={panel} id={`prestige-panel-${section}`} role="tabpanel" aria-labelledby={`prestige-tab-${section}`} tabIndex={-1}>
        {section === "about" && <PrestigeDuo key={String(returning)} autoOpen={returning} onMark={markForDuo}
          onSolo={open ? () => discuss("explain") : undefined} />}
          {section === "about" && <div className="master-overview"><div><p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p><h2>Смотреть на сцену и за кулисы</h2><p>В лондонском театре двое молодых людей вызываются помочь фокуснику. Понаблюдайте, как они ведут себя среди зрителей. Кого ещё в зале вы бы приняли за случайного гостя?</p><div className="master-themes"><h3>За чем наблюдать</h3><dl><dt>Кто рассказывает</dt><dd>Когда слышите голос за кадром, спросите себя, кто написал эти слова и кто их сейчас читает.</dd><dt>Что остаётся за сценой</dt><dd>Куда уходит помощник, пока вы смотрите на фокусника?</dd><dt>Кто платит за успех</dt><dd>Прислушайтесь к тому, как герои разговаривают дома после выступлений.</dd></dl></div></div><aside className="master-aside"><h3>{open ? "После сеанса" : "Сначала — ваше впечатление"}</h3><p>{open ? "Герои, два порядка событий, объяснения и шесть вопросов помогут вернуться к деталям." : "До просмотра здесь нет развязки. После подтверждения откроется полный разбор — при наличии доступа к миру."}</p><button className="master-primary" onClick={() => open ? showWorld("world") : editProgress()}>{open ? "Открыть мир фильма" : "Указать мой просмотр"}</button><button className="master-text-button" onClick={() => navigate("records", "diary")}>Записать впечатление</button><p className="master-small">15 авторских иллюстраций. Схемы и разборы — редакционный взгляд на фильм, не документальная история изобретений Теслы.</p></aside></div>}
        {section === "world" && (!open || !world ? boundary :
          <PrestigeWorld world={world} view={view} navigate={showWorld} ask={ask}
            timeline={scene} explain={(id, position) => {
              setScene(position)
              discuss("explain", id)
            }} quiz={() => discuss("quiz")} />
        )}
        {section === "world" && view === "world" && <div style={{ marginTop: "1.75rem" }}><PrestigeDuo onMark={markForDuo} /></div>}
        {section === "discuss" && (!open || !world ? boundary : <>
          <div className="pf-modes" role="group" aria-label="Как обсудить фильм">
            {([["companion", "С лисом"], ["explain", "Разбор сцен"], ["quiz", "Проверить себя"]] as const).map(([id, label]) =>
              <button key={id} aria-pressed={mode === id} onClick={() => discuss(id)}>{label}</button>)}
          </div>
          {world.understandingCheck && <div hidden={mode !== "quiz"}>
            <InceptionUnderstandingCheck questions={world.understandingCheck.questions} topics={world.confusionNodes}
              recordTitle="Проверка понимания «Престижа»" onSave={text => addNote(work.id, bookmark, text)}
              onOpenNotes={() => navigate("records", "diary")} onReview={id => discuss("explain", id)} />
          </div>}
          {mode === "explain" && scene && <button type="button" className="pf-link pf-back-scene"
            onClick={() => showWorld("timeline")}>Вернуться к эпизоду «{scene.title}»</button>}
          {mode === "explain" && <PrestigeAnalysis world={world} topicId={topicId} explain={id => discuss("explain", id)} ask={ask} />}
          {mode === "companion" && <PrestigeConversation work={work} world={world} bookmark={bookmark} />}
        </>)}
        {section === "records" && <><h2>Что осталось после фильма</h2><p className="master-records-intro">Записи сохраняются в этом браузере с исходной привязкой к просмотру.</p><WorkDiary work={work} bookmark={bookmark} title="Личные заметки" /></>}
      </section><details className="film-sources"><summary>О разборе и источниках</summary><p>Основной источник — фильм Кристофера Нолана 2006 года. Литературный первоисточник и реальная история Теслы не подменяют экранные события. Изображения — авторский взгляд на фильм.</p><ul><li><a href="https://d23.com/a-to-z/prestige-the-film/" target="_blank" rel="noreferrer">Disney D23: о фильме</a></li><li><a href="https://www.bbfc.co.uk/release/the-prestige-q29sbgvjdglvbjpwwc00mtm3mzg" target="_blank" rel="noreferrer">BBFC: версии и длительность</a></li></ul></details></div>
    </div>
    {open && world && conversation.request && <PrestigeConversation work={work} world={world} bookmark={bookmark}
      target={conversation.request.target} close={conversation.close} />}
  </article>
}
