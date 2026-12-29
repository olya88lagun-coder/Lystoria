"use client"

import { canOpenPoetsAnalysis, poetsCompletedBookmark } from "@/lib/poets-workspace"
import { canOpenTrumanAnalysis, trumanCompletedBookmark } from "@/lib/truman-workspace"
import { canOpenShawshankAnalysis, shawshankCompletedBookmark } from "@/lib/shawshank-workspace"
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
import { shutterIslandCompletedBookmark, shutterIslandFilmSections, canOpenShutterIslandAnalysis, resolveShutterIslandFilmSection, type ShutterIslandFilmSection } from "@/lib/shutter-island-workspace"
import type { Bookmark, Work } from "@/lib/types"
import { IllustratedPlaceCard } from "./illustrated-place-card"
import { IllustratedCharacterCard } from "./illustrated-character-card"

type Mode = "companion" | "explain" | "quiz"
export function GuidedFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const poets = work.id === "dead-poets-society"
  const truman = work.id === "truman-show"
  const shawshank = work.id === "shawshank-redemption"
  const canOpen = poets ? canOpenPoetsAnalysis : truman ? canOpenTrumanAnalysis : shawshank ? canOpenShawshankAnalysis : canOpenShutterIslandAnalysis
  const finishedBookmark = poets ? poetsCompletedBookmark : truman ? trumanCompletedBookmark : shawshank ? shawshankCompletedBookmark : shutterIslandCompletedBookmark
  const firstTopic = poets ? "photos" : truman ? "lens" : shawshank ? "wager" : "marshals-arrival"
  const firstEvent = poets ? "" : truman ? "birth" : shawshank ? "trial" : "chronology-tragedy"
  const { ready: storeReady, getProgress, patchProgress, addNote } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError } = useAccess()
  const bookmark = getProgress(work.id).bookmark
  const complete = storeReady && canOpen(bookmark)
  const depth = canAccessDepth(work.id)
  const world = ready && depth && complete ? payload?.world : null
  const open = Boolean(world && payload?.unlocked.characters.length)
  const [section, setSection] = useState(() => resolveShutterIslandFilmSection(initialTab))
  const [worldView, setWorldView] = useState(["atlas", "artwork"].includes(initialTab ?? "") ? "places" : "cast")
  const [mode, setMode] = useState<Mode>(initialTab === "quiz" ? "quiz" : ["analysis", "confusion"].includes(initialTab ?? "") ? "explain" : "companion")
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
  const [topicId, setTopicId] = useState(firstTopic)
  const [eventId, setEventId] = useState(firstEvent)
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
  const selectedEvent = world?.timeline.find(event => event.id === eventId) ?? (poets ? undefined : world?.timeline[0])
  useEffect(() => { setTarget(null); setTopicId(firstTopic); setEventId(firstEvent) }, [bookmark.kind, bookmark.label, bookmark.kind === "timecode" ? bookmark.seconds : 0])
  useEffect(() => { if (editing) statusSelect.current?.focus() }, [editing])
  useEffect(() => {
    if (!storeReady || editorHydrated.current) return
    editorHydrated.current = true
    if (initialTab === "bookmark") setDraft(viewingStatus)
  }, [storeReady, initialTab, viewingStatus])

  function navigate(next: ShutterIslandFilmSection, view = worldView, nextMode: Mode = mode) {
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
    const next: Bookmark | null = draft === "finished" ? finishedBookmark() : draft === "new" ? { kind: "timecode", seconds: 0, label: "Начало" } : filmTimeBookmark(Number(data.get("hours")), Number(data.get("minutes")))
    if (!next) { setSaveError("Проверьте часы и минуты: минуты от 0 до 59, общее время до 8 часов."); return }
    setSaving(true); setSaveError("")
    try {
      const synced = await syncBookmarkToServer(work.id, next)
      if (!synced.ok) { setSaveError(synced.error); return }
      patchProgress(work.id, { bookmark: synced.bookmark, status: draft === "finished" ? "finished" : draft === "new" ? "want" : "in_progress" })
      setEditing(false); setNotice("Просмотр сохранён."); progressButton.current?.focus()
    } finally { setSaving(false) }
  }
  const boundary = !storeReady || !ready ? <p role="status">Открываем материалы до сохранённой границы…</p> : error ? <div role="alert"><p>{error}</p><button className="master-secondary" onClick={() => void refresh()}>Повторить загрузку</button></div> : !depth ? <div className="film-boundary"><h2>Нужен доступ к миру</h2><p>Отметка просмотра и доступ к материалам проверяются отдельно. {complete ? "Полный просмотр уже отмечен." : "Просмотр можно указать над разделами."} Доступ к этому миру можно проверить в личной библиотеке.</p><Link className="master-primary" href={"/catalog/films?q=" + encodeURIComponent(work.title)}>Проверить доступ в каталоге</Link></div> : !complete ? <div className="film-boundary"><p className="film-eyebrow">После полного просмотра</p><h2>Сначала досмотрите фильм</h2><p>В мире и разборе есть развязка. Подтвердите просмотр всего фильма, когда будете готовы.</p><button className="master-primary" onClick={editProgress}>Указать мой просмотр</button></div> : <div role="status"><p>Обновляем открытый мир…</p><button className="master-secondary" onClick={() => void refresh()}>Обновить материалы</button></div>

  return <article className="work-page master-book inception-film prestige-exemplar">
    <header className="master-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,30,21,.94),rgba(8,30,21,.65) 55%,rgba(8,30,21,.15)),url("${mediaUrl(work.headerSrc)}")` }}>
      <WorkTrail work={work} />
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div><div><p className="master-author">{poets || truman ? "Фильм Питера Уира" : shawshank ? "Фильм Фрэнка Дарабонта" : "Фильм Мартина Скорсезе"}</p><h1>{work.title}</h1><p className="master-meta">{work.year} · {poets ? "2 ч 09 мин" : truman ? "1 ч 44 мин" : shawshank ? "2 ч 22 мин" : "2 ч 18 мин"} · {work.genre}</p><p className="master-lead">{poets ? "Родители уже выбрали Нилу профессию. От Тодда ждут, что он повторит успех старшего брата. А новый учитель английского просит обоих прислушаться к себе." : truman ? "Понаблюдайте за одним утром в Сихэйвене. После фильма можно будет сравнить то, что видел Труман, с тем, что видели мы." : shawshank ? "Историю Энди рассказывает Ред. Что он видел сам, а о чём смог догадаться лишь спустя годы? После просмотра вернёмся к ключевым сценам и финалу." : "До просмотра подскажем, за чем следить. После фильма можно вернуться к уликам, разгадать записку и обсудить последнюю сцену."}</p></div></div>
    </header>
    <section id="watch-progress" className="master-progress film-viewing" aria-label="Мой просмотр">
      <div className="film-viewing-summary"><div><strong>{!storeReady ? "Загружаем просмотр…" : complete ? "Посмотрел(а) полностью" : bookmark.kind === "timecode" && bookmark.seconds ? `Смотрю · ${formatBookmark(bookmark)}` : "Ещё не смотрел(а)"}</strong><p>{complete ? "В разборе есть спойлеры." : "Сохраните время, на котором остановились, или отметьте фильм просмотренным."}</p></div><button ref={progressButton} className="master-secondary" aria-expanded={editing} aria-controls="si-viewing-editor" disabled={saving || !storeReady} onClick={() => editing ? setEditing(false) : editProgress()}>{editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить просмотр" : "Указать просмотр"}</button></div>
      {editing && <form id="si-viewing-editor" className="film-progress-editor" onSubmit={saveProgress}>
        <label>Мой просмотр<select ref={statusSelect} value={draft} disabled={saving} onChange={event => setDraft(event.target.value)}><option value="new">Ещё не смотрел(а)</option><option value="watching">Смотрю — сохранить место</option><option value="finished">Посмотрел(а) полностью</option></select></label>
        {draft === "watching" && <div className="film-time-inputs"><label>Часы<input name="hours" type="number" inputMode="numeric" min="0" max="8" step="1" required defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds / 3600) : 0} /></label><label>Минуты<input name="minutes" type="number" inputMode="numeric" min="0" max="59" step="1" required defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds % 3600 / 60) : 0} /></label></div>}
        <button className="master-primary" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить просмотр"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); progressButton.current?.focus() }}>Отмена</button><p>Время поможет вернуться к фильму. Разбор откроется после отметки «Посмотрел(а) полностью».</p>
      </form>}{saveError && <p role="alert" className="film-save-error">{saveError}</p>}{notice && <p role="status" className="sr-only">{notice}</p>}
    </section>
    <div className="master-body"><div id="watch-sections" className="master-tabs" role="tablist" aria-label="Разделы фильма" onKeyDown={event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
      event.preventDefault(); const current = shutterIslandFilmSections.findIndex(item => item.id === section)
      const next = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
      navigate(shutterIslandFilmSections[next].id); tabs.current[next]?.focus()
    }}>{shutterIslandFilmSections.map((item, index) => <button key={item.id} ref={node => { tabs.current[index] = node }} id={`si-tab-${item.id}`} role="tab" aria-selected={section === item.id} aria-controls={`si-panel-${item.id}`} tabIndex={section === item.id ? 0 : -1} onClick={() => navigate(item.id)}>{item.label}</button>)}</div>
      <div className="master-sheet paper-surface">{syncError && <p role="status">{syncError}</p>}<section ref={panel} id={`si-panel-${section}`} role="tabpanel" aria-labelledby={`si-tab-${section}`} tabIndex={-1}>
        {section === "about" && complete && open && <AfterCredits workId={work.id} onDiscuss={() => discuss()}
            onWorld={() => { setWorldView("cast"); navigate("world", "cast") }} onNotes={() => navigate("records")} />}
          {section === "about" && <div className="master-overview"><div><p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p>{poets ? <>
            <h2>Кто говорит в коридоре?</h2>
            <p>Первый урок. Учитель проходит через класс, насвистывая, и исчезает за дверью. Мальчики переглядываются. Неужели надо идти за ним? Через минуту они уже стоят перед фотографиями давних выпускников и по просьбе Джона Китинга наклоняются к стеклу.</p>
            <div className="master-themes"><h3>За чем наблюдать</h3><dl>
              <dt>Голоса</dt><dd>В начале года мальчики отвечают директору хором. Прислушайтесь, как каждый из них говорит, когда отвечает только за себя.</dd>
              <dt>Соседи</dt><dd>Кто чаще начинает разговор в комнате Нила и Тодда? Заметьте, когда один из них готов помолчать ради другого.</dd>
              <dt>Первый шаг</dt><dd>Во дворе Китинг просит троих учеников просто пройтись. Попробуйте уловить момент, когда их шаги начинают совпадать.</dd>
            </dl></div>
          </> : truman ? <>
            <h2>Что упало с неба?</h2>
            <p>Труман Бёрбанк выходит из дома, желает соседям доброго утра и идёт к машине. Раздаётся грохот. Посреди улицы лежит разбитый прожектор. Чуть позже по радио сообщат, что у самолёта в полёте отвалились детали. Вам хватило бы такого объяснения?</p>
            <div className="master-themes"><h3>За чем наблюдать</h3><dl>
              <dt>У зеркала</dt><dd>Труман разыгрывает целую сцену. Как вы думаете, кого он представляет себе по ту сторону стекла?</dd>
              <dt>По дороге на работу</dt><dd>Попробуйте запомнить прохожих. Кого вы узнаете, если увидите снова?</dd>
              <dt>В разговоре</dt><dd>Когда Труман говорит о поездке, кто спрашивает, куда он хочет поехать? Кто сразу объясняет, почему ехать не стоит?</dd>
            </dl></div>
          </> : shawshank ? <>
            <h2>Пари на десять сигарет</h2>
            <p>В начале 1947 года к воротам Шоушенка подъезжает автобус. Заключённые спорят, кто из новеньких первым заплачет ночью. Ред выбирает высокого худого мужчину. Мы уже видели его в зале суда и знаем его имя. Ред пока судит об Энди по внешности.</p>
            <div className="master-themes"><h3>За чем наблюдать</h3><dl>
              <dt>В суде</dt><dd>Энди отвечает почти без выражения. Как судья объясняет его сдержанность? А как вы?</dd>
              <dt>Во дворе</dt><dd>Кто радуется приезду автобуса? Прислушайтесь к тому, как меняется шум толпы, когда из дверей выходят новички.</dd>
              <dt>За кадром</dt><dd>С какой интонацией Ред вспоминает пари? Слышите ли вы в его голосе насмешку над собой?</dd>
            </dl></div>
          </> : <><h2>Как выйти из запертой палаты?</h2><p>Осенью 1954 года федеральные маршалы Тедди Дэниелс и Чак Оул прибывают в больницу Эшклифф. Ночью из палаты исчезла Рэйчел Соландо. Дверь была заперта, а обе пары её обуви остались на месте. Как далеко можно уйти босиком по каменистому берегу?</p><div className="master-themes"><h3>За чем наблюдать</h3><dl><dt>На пароме</dt><dd>Что Тедди успевает рассказать Чаку о себе? А что узнаёт о напарнике?</dd><dt>У ворот</dt><dd>Пока Тедди спорит с охраной, посмотрите, что делает Чак.</dd><dt>В больнице</dt><dd>Кто видел Рэйчел последним? Прислушайтесь к словам, которые повторяют разные люди.</dd></dl></div></>}</div><aside className="master-aside"><h3>{open ? "После сеанса" : "Сначала — ваше впечатление"}</h3><p>{poets ? (open ? "Сравните два урока, на которых ученики поднимаются на парты. Кто первым делает это во второй раз?" : "За каким учеником вам захотелось проследить с первого урока? Запишите, чем он вас заинтересовал.") : truman ? (open ? "Сравните приветствие у дома с последними словами Трумана. Кому он улыбается на этот раз?" : "В какой момент вам стало неловко наблюдать за Труманом? Запишите его, чтобы вернуться к нему после просмотра.") : shawshank ? (open ? "Вернитесь на крышу вместе с Редом. Почему спустя столько лет он помнит, как Энди сидел в тени?" : "Каким вам показался Энди в зале суда? Сохраните впечатление и перечитайте его после фильма.") : open ? "Сравните ход событий с порядком сцен в фильме. Какую улику вы бы проверили первой?" : "Запишите свою версию, пока не знаете развязку. После просмотра можно будет к ней вернуться."}</p><button className="master-primary" onClick={() => open ? navigate("world") : editProgress()}>{open ? "Открыть мир фильма" : "Указать мой просмотр"}</button><button className="master-text-button" onClick={() => navigate("records")}>Записать впечатление</button><p className="master-small">{poets || shawshank || truman ? 12 : 14} иллюстраций, 7 разборов сцен и 6 вопросов после фильма.</p></aside></div>}
        {section === "world" && (!open || !world ? boundary : <><div className="master-subnav" aria-label="Материалы фильма"><button aria-pressed={worldView === "cast"} onClick={() => { setWorldView("cast"); navigate("world", "cast") }}>Герои и связи</button><button aria-pressed={worldView === "places"} onClick={() => { setWorldView("places"); navigate("world", "places") }}>Места и события</button></div>
          {worldView === "cast" ? <><h2>{poets ? "Ученики и взрослые" : truman ? "Кто рядом с Труманом" : shawshank ? "Люди Шоушенка" : "Люди острова"}</h2><p className="film-section-lead">Весь фильм, включая развязку. Под портретами можно выбрать, кого из героев обсудить с лисом.</p><div className="film-cast-grid">{world.characters.map(person => <IllustratedCharacterCard key={person.id} name={person.name} role={person.role} imageSrc={person.portrait?.imageSrc} onDiscuss={() => discuss({ kind: "character", id: person.id })} />)}</div><h3 className="film-heading">Что связывает героев</h3><ul className="film-relations">{world.relations.map((relation, index) => <li key={index}><strong>{world.characters.find(person => person.id === relation.from)?.name} и {world.characters.find(person => person.id === relation.to)?.name}</strong><p>{relation.relation}</p>{[relation.from, relation.to].map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "character", id })}>Обсудить · {world.characters.find(person => person.id === id)?.name}</button>)}</li>)}</ul></> : <><h2>{poets ? "Уэлтон и его окрестности" : truman ? "По обе стороны экрана" : shawshank ? "От тюрьмы до Бакстона" : "Места на острове"}</h2><div className="prestige-place-grid">{world.places.map(place => <IllustratedPlaceCard key={place.id} name={place.name} note={place.note} imageSrc={place.imageSrc} onDiscuss={() => discuss({ kind: "place", id: place.id })} />)}</div><h2 className="film-heading">{poets ? "Два соседа по комнате" : truman ? "Когда Труман начинает сомневаться?" : shawshank ? "Что Ред узнаёт позже?" : "Когда мы узнаём правду?"}</h2><p>{poets ? "Проследите за Нилом и Тоддом по отдельности. В каких сценах один помогает другому заговорить?" : "Сравните хронологию событий с порядком сцен. Выберите эпизод, чтобы обсудить героя или место."}</p><div className="prestige-sequences">{["chronology", "film-order"].map(axis => <section key={axis}><h3>{poets ? (axis === "chronology" ? "Нил Перри" : "Тодд Андерсон") : axis === "chronology" ? "По времени" : "В фильме"}</h3><ol>{world.timeline.filter(event => event.axis === axis).map(event => <li key={event.id}><button className="master-secondary" aria-pressed={selectedEvent?.id === event.id} onClick={() => setEventId(poets && selectedEvent?.id === event.id ? "" : event.id)}>{event.label}</button>{poets && selectedEvent?.id === event.id && <section className="prestige-event-detail" aria-live="polite"><div>{selectedEvent.characterIds?.map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "character", id })}>Обсудить: {world.characters.find(person => person.id === id)?.name}</button>)}</div><div>{selectedEvent.placeIds?.map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "place", id })}>Место: {world.places.find(place => place.id === id)?.name}</button>)}</div></section>}</li>)}</ol></section>)}</div>{!poets && selectedEvent && <section className="prestige-event-detail" aria-live="polite"><h3>{selectedEvent.label}</h3><div>{selectedEvent.characterIds?.map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "character", id })}>Обсудить: {world.characters.find(person => person.id === id)?.name}</button>)}</div><div>{selectedEvent.placeIds?.map(id => <button key={id} className="master-text-button" onClick={() => discuss({ kind: "place", id })}>Место: {world.places.find(place => place.id === id)?.name}</button>)}</div></section>}</>}
        </>)}
        {section === "discuss" && (!open || !world ? boundary : <><div className="master-subnav" aria-label="Как обсудить фильм">{([["companion", "Поговорить"], ["explain", "Объяснить сцену"], ["quiz", "Проверить понимание"]] as const).map(([id, label]) => <button key={id} aria-pressed={mode === id} onClick={() => { setMode(id); setTarget(null); navigate("discuss", worldView, id) }}>{label}</button>)}</div>
          {world.understandingCheck && <div hidden={mode !== "quiz"}><InceptionUnderstandingCheck questions={world.understandingCheck.questions} topics={world.confusionNodes} recordTitle={poets ? "Проверка понимания · «Общество мёртвых поэтов»" : truman ? "Проверка понимания · «Шоу Трумана»" : shawshank ? "Проверка понимания · «Побег из Шоушенка»" : "Проверка понимания «Острова проклятых»"} onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => navigate("records")} onReview={id => { setTopicId(id); setTarget(null); setMode("explain"); navigate("discuss", worldView, "explain"); requestAnimationFrame(() => panel.current?.focus()) }} /></div>}
          {mode !== "quiz" && <>{mode === "explain" && topic && <div className="film-explanations"><h2>Разбор сцен</h2><div className="film-topic-buttons">{world.confusionNodes.map(node => <button key={node.id} aria-pressed={node.id === topic.id} onClick={() => { setTopicId(node.id); setTarget(null) }}>{node.title}</button>)}</div><section className="film-prepared" aria-live="polite"><p className="film-eyebrow">Подготовленный разбор · весь фильм</p><h3>{topic.title}</h3><p>{topic.summary}</p><p className="film-question">{topic.discussionQuestion}</p>{topic.imageSrc && <figure><img className="film-level-art" src={mediaUrl(topic.imageSrc)} width={1200} height={900} alt="" loading="lazy" /><figcaption>Художественная иллюстрация к разбору после просмотра.</figcaption></figure>}</section></div>}
            {subject && <div className="master-discussion-subject"><div><p>Обсуждаем {subject.kind === "character" ? "героя" : "место"}</p><h3>{subject.label}</h3></div><button className="master-secondary" onClick={() => discuss()}>Обсудить весь фильм</button></div>}
            <WorkAiChat key={`${mode}:${subject?.key ?? (mode === "explain" ? topic?.id : "all")}`} work={work} bookmark={bookmark} feature={mode} title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"} subtitle="Можно говорить обо всём фильме, включая финал." prompts={subject?.prompts ?? (mode === "explain" && topic ? [topic.title] : world.confusionNodes.map(node => node.title))} promptsLabel="Можно начать с вопроса" emptyHint="Подготовленный разбор доступен без запроса к ИИ. Можно продолжить своим вопросом." placeholder="Что хочется обсудить?" noBookmarkHint="Подтвердите просмотр над разделами." showNoWorldBanner={false} discussionTarget={subject ? target ?? undefined : mode === "explain" && topic ? { kind: "scene", id: topic.id } : undefined} discussionKey={subject?.key ?? (mode === "explain" && topic ? `scene:${topic.id}` : undefined)} />
          </>}
        </>)}
        {section === "records" && <><h2>Что осталось после фильма</h2><p className="master-records-intro">Записи сохраняются в этом браузере с исходной привязкой к просмотру.</p><WorkDiary work={work} bookmark={bookmark} title="Личные заметки" /></>}
      </section><details className="film-sources"><summary>О разборе и источниках</summary>{poets ? <>
        <p>Разбираем фильм Питера Уира по оригинальному сценарию Тома Шульмана. В книге Н. Х. Клейнбаум отдельные сцены могут отличаться. Внешние материалы раскрывают сюжет.</p>
        <ul><li><a href="https://d23.com/a-to-z/dead-poets-society-film/" target="_blank" rel="noreferrer">D23 · о фильме и его создателях</a></li></ul>
      </> : truman ? <>
        <p>Фильм Питера Уира по сценарию Эндрю Никкола вышел в 1998 году. Иллюстрации созданы для Листории. Описание фильма по ссылке раскрывает завязку.</p>
        <ul><li><a href="https://www.paramount.com/movies/the-truman-show" target="_blank" rel="noreferrer">Paramount · о фильме и актёрах</a></li></ul>
      </> : shawshank ? <>
        <p>Разбираем фильм Фрэнка Дарабонта 1994 года по повести Стивена Кинга «Рита Хейуорт и спасение из Шоушенка». Иллюстрации созданы для Листории. По ссылкам могут быть спойлеры.</p>
        <ul><li><a href="https://www.warnerbros.com/movies/shawshank-redemption" target="_blank" rel="noreferrer">Warner Bros. · о фильме</a></li>
        <li><a href="https://tv.apple.com/ru/movie/the-shawshank-redemption/umc.cmc.459n4f98t82t8ommdoa7ebnny" target="_blank" rel="noreferrer">Apple TV · актёры и длительность</a></li></ul>
      </> : <><p>Разбираем фильм Мартина Скорсезе 2010 года по роману Денниса Лихейна. Порядок сцен и финальный разговор сверены по киноверсии. Иллюстрации созданы для Листории.</p><ul><li><a href="https://www.paramount.com/movies/shutter-island" target="_blank" rel="noreferrer">Paramount · о фильме</a></li><li><a href="https://tv.apple.com/us/movie/shutter-island/umc.cmc.1n432wlu275a0640043zypfsj" target="_blank" rel="noreferrer">Apple TV · длительность и актёры</a></li></ul></>}</details></div>
    </div>
  </article>
}

export { GuidedFilmWorkspace as ShutterIslandFilmWorkspace }
