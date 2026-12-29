"use client"

import { AfterCredits } from "./after-credits"
import Link from "next/link"
import { WorkTrail } from "./work-shelf-button"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { BookCover } from "./book-cover"
import { WorkDiary } from "./work-diary"
import { WorkAiChat } from "./work-ai-chat"
import { InceptionUnderstandingCheck } from "./inception-understanding-check"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { useWorkWorld } from "@/lib/work-world-context"
import { mediaUrl } from "@/lib/media-url"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { filmTimeBookmark } from "@/lib/film-viewing"
import { formatBookmark } from "@/lib/bookmark"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import { arrivalCompletedBookmark, arrivalFilmSections, canOpenArrivalAnalysis, resolveArrivalFilmSection, type ArrivalFilmSection } from "@/lib/arrival-workspace"
import type { Bookmark, Work } from "@/lib/types"
import { IllustratedPlaceCard } from "./illustrated-place-card"
import { IllustratedCharacterCard } from "./illustrated-character-card"

type Mode = "companion" | "explain" | "quiz"
export function ArrivalFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { ready: storeReady, getProgress, patchProgress, addNote } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError } = useAccess()
  const bookmark = getProgress(work.id).bookmark
  const complete = storeReady && canOpenArrivalAnalysis(bookmark)
  const depth = canAccessDepth(work.id)
  const world = ready && depth && complete ? payload?.world : null
  const open = Boolean(world && payload?.unlocked.characters.length)
  const [section, setSection] = useState(() => resolveArrivalFilmSection(initialTab))
  const [worldView, setWorldView] = useState(["atlas", "artwork"].includes(initialTab ?? "") ? "places" : "cast")
  const [mode, setMode] = useState<Mode>(initialTab === "quiz" ? "quiz" : ["analysis", "confusion"].includes(initialTab ?? "") ? "explain" : "companion")
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
  const [topicId, setTopicId] = useState("first-question")
  const [eventId, setEventId] = useState("")
  const [editing, setEditing] = useState(initialTab === "bookmark")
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
  const topic = world?.confusionNodes.find(node => node.id === topicId) ?? world?.confusionNodes[0]
  const subject = target && world ? resolveDiscussionTarget(world, bookmark, target) : null
  const selectedEvent = world?.timeline.find(event => event.id === eventId)
  useEffect(() => { setTarget(null); setTopicId("first-question"); setEventId("") }, [bookmark.kind, bookmark.label, bookmark.kind === "timecode" ? bookmark.seconds : 0])
  useEffect(() => { if (editing) statusSelect.current?.focus() }, [editing])
  useEffect(() => {
    if (!storeReady || editorHydrated.current) return
    editorHydrated.current = true
    if (initialTab === "bookmark") setDraft(viewingStatus)
  }, [storeReady, initialTab, viewingStatus])

  function navigate(next: ArrivalFilmSection, view = worldView, nextMode: Mode = mode) {
    setSection(next)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", next === "about" ? "guide" : next === "world" ? view === "places" ? "atlas" : "cast" : next === "discuss" ? nextMode === "explain" ? "confusion" : nextMode === "quiz" ? "quiz" : "companion" : "diary")
    window.history.replaceState(null, "", url.toString())
  }
  function discuss(next: DiscussionTarget | null = null) {
    setTarget(next); setMode("companion"); navigate("discuss", worldView, "companion")
    requestAnimationFrame(() => { panel.current?.scrollIntoView({ block: "start" }); panel.current?.focus({ preventScroll: true }) })
  }
  function editProgress() {
    setDraft(complete ? "finished" : bookmark.kind === "timecode" && bookmark.seconds > 0 ? "watching" : "new")
    setSaveError(""); setEditing(true)
    requestAnimationFrame(() => statusSelect.current?.focus())
  }
  async function saveProgress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !storeReady) return
    const data = new FormData(event.currentTarget)
    const next: Bookmark | null = draft === "finished" ? arrivalCompletedBookmark() : draft === "new" ? { kind: "timecode", seconds: 0, label: "Начало" } : filmTimeBookmark(Number(data.get("hours")), Number(data.get("minutes")))
    if (!next) { setSaveError("Проверьте часы и минуты: минуты от 0 до 59, общее время до 8 часов."); return }
    setSaving(true); setSaveError("")
    try {
      const synced = await syncBookmarkToServer(work.id, next)
      if (!synced.ok) { setSaveError(synced.error); return }
      patchProgress(work.id, { bookmark: synced.bookmark, status: draft === "finished" ? "finished" : draft === "new" ? "want" : "in_progress" })
      setEditing(false); setNotice("Просмотр сохранён."); progressButton.current?.focus()
    } finally { setSaving(false) }
  }
  const boundary = !storeReady || !ready ? <p role="status">Открываем материалы до сохранённой границы…</p> : error ? <div role="alert"><p>{error}</p><button className="master-secondary" onClick={() => void refresh()}>Повторить загрузку</button></div> : !depth ? <div className="film-boundary"><h2>Нужен доступ к миру</h2><p>Отметка просмотра и доступ к материалам проверяются отдельно. {complete ? "Полный просмотр уже отмечен." : "Просмотр можно указать над разделами."} Доступ к этому миру можно проверить в личной библиотеке.</p><Link className="master-primary" href="/catalog/films?q=Прибытие">Проверить доступ в каталоге</Link></div> : !complete ? <div className="film-boundary"><p className="film-eyebrow">После полного просмотра</p><h2>Сначала досмотрите фильм</h2><p>В мире и разборе есть развязка. Подтвердите просмотр всего фильма, когда будете готовы.</p><button className="master-primary" onClick={editProgress}>Указать мой просмотр</button></div> : <div role="status"><p>Обновляем открытый мир…</p><button className="master-secondary" onClick={() => void refresh()}>Обновить материалы</button></div>

  return <article className="work-page master-book inception-film prestige-exemplar">
    <header className="master-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,30,21,.94),rgba(8,30,21,.65) 55%,rgba(8,30,21,.15)),url("${mediaUrl(work.headerSrc)}")` }}>
      <WorkTrail work={work} />
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div><div><p className="master-author">Фильм Дени Вильнёва</p><h1>Прибытие</h1><p className="master-meta">2016 · 1 ч 56 мин · Научная фантастика</p><p className="master-lead">Над Монтаной висит один из двенадцати кораблей. Все хотят узнать, зачем прилетели гости. А Луизе Бэнкс для начала нужно понять, как с ними поздороваться.</p></div></div>
    </header>
    <section id="watch-progress" className="master-progress film-viewing" aria-label="Мой просмотр">
      <div className="film-viewing-summary"><div><strong>{!storeReady ? "Загружаем просмотр…" : complete ? "Посмотрел(а) полностью" : bookmark.kind === "timecode" && bookmark.seconds ? `Смотрю · ${formatBookmark(bookmark)}` : "Ещё не смотрел(а)"}</strong><p>Сохраните время остановки или отметьте, что досмотрели фильм.</p></div><button ref={progressButton} className="master-secondary" aria-expanded={editing} aria-controls="arrival-viewing-editor" disabled={saving || !storeReady} onClick={() => editing ? setEditing(false) : editProgress()}>{editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить просмотр" : "Указать просмотр"}</button></div>
      {editing && <form id="arrival-viewing-editor" className="film-progress-editor" onSubmit={saveProgress}>
        <label>Мой просмотр<select ref={statusSelect} value={draft} disabled={saving} onChange={event => setDraft(event.target.value)}><option value="new">Ещё не смотрел(а)</option><option value="watching">Смотрю — сохранить место</option><option value="finished">Посмотрел(а) полностью</option></select></label>
        {draft === "watching" && <div className="film-time-inputs"><label>Часы<input name="hours" type="number" inputMode="numeric" min="0" max="8" step="1" required defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds / 3600) : 0} /></label><label>Минуты<input name="minutes" type="number" inputMode="numeric" min="0" max="59" step="1" required defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds % 3600 / 60) : 0} /></label></div>}
        <button className="master-primary" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить просмотр"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); progressButton.current?.focus() }}>Отмена</button><p>В разборе есть спойлеры. Он откроется, когда вы выберете «Посмотрел(а) полностью» и сохраните просмотр.</p>
      </form>}{saveError && <p role="alert" className="film-save-error">{saveError}</p>}{notice && <p role="status" className="sr-only">{notice}</p>}
    </section>
    <div className="master-body"><div id="watch-sections" className="master-tabs" role="tablist" aria-label="Разделы фильма" onKeyDown={event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
      event.preventDefault(); const current = arrivalFilmSections.findIndex(item => item.id === section)
      const next = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
      navigate(arrivalFilmSections[next].id); tabs.current[next]?.focus()
    }}>{arrivalFilmSections.map((item, index) => <button key={item.id} ref={node => { tabs.current[index] = node }} id={`arrival-tab-${item.id}`} role="tab" aria-selected={section === item.id} aria-controls={`arrival-panel-${item.id}`} tabIndex={section === item.id ? 0 : -1} onClick={() => navigate(item.id)}>{item.label}</button>)}</div>
      <div className="master-sheet paper-surface">{syncError && <p role="status">{syncError}</p>}<section ref={panel} id={`arrival-panel-${section}`} role="tabpanel" aria-labelledby={`arrival-tab-${section}`} tabIndex={-1}>
        {section === "about" && complete && open && <AfterCredits workId={work.id} onDiscuss={() => discuss()}
            onWorld={() => { setWorldView("cast"); navigate("world", "cast") }} onNotes={() => navigate("records")} />}
          {section === "about" && <div className="master-overview"><div><p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p><h2>Почти пустая аудитория</h2><p>Луиза начинает лекцию о том, почему португальский так непохож на другие романские языки. В аудитории звонят телефоны. Кто-то просит включить новости. Ещё минуту назад Луиза недоумевала, куда все подевались. Теперь она отменяет занятие.</p><div className="master-themes"><h3>За чем наблюдать</h3><dl><dt>Запись</dt><dd>Прислушайтесь к звукам, которые Вебер даёт послушать Луизе. Где бы вы провели границу между двумя словами?</dd><dt>Доска</dt><dd>Заметьте, какое слово Луиза пишет первым и каким жестом сопровождает надпись.</dd><dt>Имена</dt><dd>Когда в разговоре учёных вместо общего «они» впервые появляются два имени?</dd></dl></div></div><aside className="master-aside"><h3>{open ? "После титров" : "Сначала — ваше впечатление"}</h3><p>{open ? "Сравните ход событий с тем, в каком порядке вы узнали о них на экране." : "Что бы вы показали собеседнику, с которым у вас нет ни одного общего слова?"}</p><button className="master-primary" onClick={() => open ? navigate("world") : editProgress()}>{open ? "Открыть мир фильма" : "Указать мой просмотр"}</button><button className="master-text-button" onClick={() => navigate("records")}>Записать впечатление</button><p className="master-small">13 иллюстраций, 7 разборов сцен и 6 вопросов после фильма.</p></aside></div>}
        {section === "world" && (!open || !world ? boundary : <><div className="master-subnav" aria-label="Материалы фильма"><button aria-pressed={worldView === "cast"} onClick={() => { setWorldView("cast"); navigate("world", "cast") }}>Герои и связи</button><button aria-pressed={worldView === "places"} onClick={() => { setWorldView("places"); navigate("world", "places") }}>Места и события</button></div>
          {worldView === "cast" ? <><h2>По обе стороны перегородки</h2><p className="film-section-lead">Нажмите на портрет, чтобы рассмотреть его крупнее. Под каждой карточкой можно начать разговор с лисом.</p><div className="film-cast-grid">{world.characters.map(person => <IllustratedCharacterCard key={person.id} name={person.name} role={person.role} imageSrc={person.portrait?.imageSrc} onDiscuss={() => discuss({ kind: "character", id: person.id })} />)}</div><h3 className="film-heading">Что связывает героев</h3><ul className="film-relations">{world.relations.map((relation, index) => <li key={index}><strong>{world.characters.find(person => person.id === relation.from)?.name} и {world.characters.find(person => person.id === relation.to)?.name}</strong><p>{relation.relation}</p>{[relation.from, relation.to].map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "character", id })}>Обсудить · {world.characters.find(person => person.id === id)?.name}</button>)}</li>)}</ul></> : <><h2>От аудитории до корабля</h2><div className="prestige-place-grid">{world.places.map(place => <IllustratedPlaceCard key={place.id} name={place.name} note={place.note} imageSrc={place.imageSrc} onDiscuss={() => discuss({ kind: "place", id: place.id })} />)}</div><h2 className="film-heading">Две линии времени</h2><p>Найдите звонок генералу Шану в обоих списках. Какие два момента фильм соединяет в одной сцене? Выберите событие, чтобы обсудить его героев и места.</p><div className="prestige-sequences">{["chronology", "film-order"].map(axis => <section key={axis}><h3>{axis === "chronology" ? "Как всё происходило" : "Как это показано в фильме"}</h3><ol>{world.timeline.filter(event => event.axis === axis).map(event => <li key={event.id}><button className="master-secondary" aria-pressed={selectedEvent?.id === event.id} onClick={() => setEventId(current => current === event.id ? "" : event.id)}>{event.label}</button>{selectedEvent?.id === event.id && <section className="prestige-event-detail" aria-label="Обсудить героев и места"><div>{selectedEvent.characterIds?.map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "character", id })}>Обсудить: {world.characters.find(person => person.id === id)?.name}</button>)}</div><div>{selectedEvent.placeIds?.map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "place", id })}>Место: {world.places.find(place => place.id === id)?.name}</button>)}</div></section>}</li>)}</ol></section>)}</div></>}
        </>)}
        {section === "discuss" && (!open || !world ? boundary : <><div className="master-subnav" aria-label="Как обсудить фильм">{([["companion", "Поговорить"], ["explain", "Объяснить сцену"], ["quiz", "Проверить понимание"]] as const).map(([id, label]) => <button key={id} aria-pressed={mode === id} onClick={() => { setMode(id); setTarget(null); navigate("discuss", worldView, id) }}>{label}</button>)}</div>
          {world.understandingCheck && <div hidden={mode !== "quiz"}><InceptionUnderstandingCheck questions={world.understandingCheck.questions} topics={world.confusionNodes} recordTitle="Проверка понимания «Прибытия»" onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => navigate("records")} onReview={id => { setTopicId(id); setTarget(null); setMode("explain"); navigate("discuss", worldView, "explain"); requestAnimationFrame(() => panel.current?.focus()) }} /></div>}
          {mode !== "quiz" && <>{mode === "explain" && topic && <div className="film-explanations"><h2>Семь вопросов к фильму</h2><div className="film-topic-buttons">{world.confusionNodes.map(node => <button key={node.id} aria-pressed={node.id === topic.id} onClick={() => { setTopicId(node.id); setTarget(null) }}>{node.title}</button>)}</div><section className="film-prepared" aria-live="polite"><p className="film-eyebrow">Подготовленный разбор сцены</p><h3>{topic.title}</h3><p>{topic.summary}</p><p className="film-question">{topic.discussionQuestion}</p>{topic.imageSrc && <figure><img className="film-level-art" src={mediaUrl(topic.imageSrc)} width={1200} height={900} alt={world.places.find(place => place.imageSrc === topic.imageSrc)?.name ?? ""} loading="lazy" /><figcaption>{world.places.find(place => place.imageSrc === topic.imageSrc)?.name}</figcaption></figure>}</section></div>}
            {subject && <div className="master-discussion-subject"><div><p>Обсуждаем {subject.kind === "character" ? "героя" : "место"}</p><h3>{subject.label}</h3></div><button className="master-secondary" onClick={() => discuss()}>Обсудить весь фильм</button></div>}
            <WorkAiChat key={`${mode}:${subject?.key ?? (mode === "explain" ? topic?.id : "all")}`} work={work} bookmark={bookmark} feature={mode} title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"} subtitle="Здесь можно говорить о финале. Выберите вопрос или предложите свою версию." prompts={subject?.prompts ?? (mode === "explain" && topic ? [topic.title] : world.confusionNodes.map(node => node.title))} promptsLabel="Можно начать с вопроса" emptyHint="Чтобы прочитать готовый разбор, выберите «Объяснить сцену»." placeholder="Что хочется обсудить?" noBookmarkHint="Подтвердите просмотр над разделами." showNoWorldBanner={false} discussionTarget={subject ? target ?? undefined : mode === "explain" && topic ? { kind: "scene", id: topic.id } : undefined} discussionKey={subject?.key ?? (mode === "explain" && topic ? `scene:${topic.id}` : undefined)} />
          </>}
        </>)}
        {section === "records" && <><h2>Что осталось после фильма</h2><p className="master-records-intro">У каждой заметки сохранится отметка о том, до какого места вы досмотрели фильм.</p><WorkDiary work={work} bookmark={bookmark} title="Личные заметки" /></>}
      </section><details className="film-sources"><summary>О разборе и источниках</summary><p>Разбираем фильм Дени Вильнёва по рассказу Теда Чана «История твоей жизни». В деталях сюжета опираемся на экранную версию. Знаки на иллюстрациях нарисованы по мотивам письма гептаподов.</p><ul><li><a href="https://www.paramount.com/movies/arrival" target="_blank" rel="noreferrer">Paramount: о фильме</a></li><li><a href="https://assets.scriptslug.com/live/pdf/scripts/arrival-2016.pdf" target="_blank" rel="noreferrer">Сценарий Эрика Хайссерера (вспомогательный)</a></li></ul></details></div>
    </div>
  </article>
}
