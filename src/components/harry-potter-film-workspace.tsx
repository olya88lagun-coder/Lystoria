"use client"

import { SecondLook } from "./second-look"
import { AfterCredits } from "./after-credits"
import { WorkTrail } from "./work-shelf-button"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check, ChevronDown } from "lucide-react"
import { BookCover } from "./book-cover"
import { WorkDiary } from "./work-diary"
import { WorkAiChat } from "./work-ai-chat"
import { ZoomableImage } from "./zoomable-image"
import { InceptionUnderstandingCheck } from "./inception-understanding-check"
import { getStoryGuide } from "@/lib/story-guides"
import { useStore } from "@/lib/store"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { filmTimeBookmark } from "@/lib/film-viewing"
import { formatBookmark } from "@/lib/bookmark"
import { mediaUrl } from "@/lib/media-url"
import { filmSections, resolveFilmSection, type FilmSection } from "@/lib/inception-workspace"
import { canOpenHarryAnalysis as canOpenAnalysis, harryCompletedBookmark as completedBookmark } from "@/lib/harry-potter-workspace"
import { harryPlaces as places, harryEvents, harrySources as sources, harryWorld as world } from "@/lib/harry-potter-content"
import { harryQuiz } from "@/lib/harry-potter-quiz"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import type { Work } from "@/lib/types"
import { IllustratedCharacterCard } from "./illustrated-character-card"

const headerArt = "/places/harry-potter-film/header.webp"
const portraitArt = (id: string) => `/portraits/harry-potter-film/${id}.webp`
const placeArt = (id: string) => `/places/harry-potter-film/${id}.webp`

export function HarryPotterFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { ready, getProgress, patchProgress, addNote } = useStore()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const complete = ready && progress.status === "finished" && canOpenAnalysis(bookmark)
  const [section, setSection] = useState<FilmSection>(() => resolveFilmSection(initialTab === "artwork" ? "atlas" : initialTab === "analysis" ? "confusion" : initialTab))
  const [worldView, setWorldView] = useState(initialTab === "atlas" || initialTab === "artwork" ? "levels" : "cast")
  const [mode, setMode] = useState<"companion" | "explain" | "quiz">(initialTab === "quiz" ? "quiz" : initialTab === "confusion" || initialTab === "analysis" ? "explain" : "companion")
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
  const [cut, setCut] = useState(harryEvents[0])
  const [returnTo, setReturnTo] = useState<"cut" | "place" | "quiz" | null>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const prepared = useRef<HTMLElement>(null)
  const [draftStatus, setDraftStatus] = useState<string>()
  const [levelId, setLevelId] = useState("hogwarts")
  const [topicId, setTopicId] = useState("mirror")
  const [editing, setEditing] = useState(initialTab === "bookmark")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([])
  const progressButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const progressEditor = useRef<HTMLSelectElement>(null)
  const guide = getStoryGuide(work.id)!
  const viewing = draftStatus ?? progress.status ?? "want"
  const activeTarget: DiscussionTarget | null = mode === "explain" ? { kind: "scene", id: topicId } : target
  const subject = complete ? resolveDiscussionTarget(world, bookmark, activeTarget) : null
  const level = places.find(item => item.id === levelId)!
  const topic = world.confusionNodes.find(item => item.id === topicId)!
  const seconds = bookmark.kind === "timecode" ? bookmark.seconds : 0

  useEffect(() => { if (editing && ready) progressEditor.current?.focus() }, [editing, ready])

  function navigate(next: FilmSection, view = worldView, nextMode = mode) {
    if (next !== "discuss" || nextMode !== "explain") setReturnTo(null)
    setSection(next); setWorldView(view); setMode(nextMode)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", next === "world" ? view === "cast" ? "cast" : "atlas" : next === "discuss" ? nextMode === "quiz" ? "quiz" : nextMode === "explain" ? "confusion" : "companion" : next === "records" ? "diary" : "guide")
    // Note ids and all other existing query parameters survive navigation.
    window.history.replaceState(null, "", url.toString())
  }

  function discuss(nextTarget: DiscussionTarget | null = null) {
    setReturnTo(null); setTarget(nextTarget); setMode("companion"); navigate("discuss", worldView, "companion")
    requestAnimationFrame(() => { panel.current?.scrollIntoView({ block: "start" }); panel.current?.focus({ preventScroll: true }) })
  }

  function review(id: string, origin: typeof returnTo) {
    setTarget(null)
    if (mode === "quiz" && origin === "quiz") lastTrigger.current = document.activeElement as HTMLElement | null
    setReturnTo(origin)
    setTopicId(id)
    navigate("discuss", worldView, "explain")
    requestAnimationFrame(() => {
      prepared.current?.focus({ preventScroll: true })
      prepared.current?.scrollIntoView({ block: "start" })
    })
  }

  function returnFromReview() {
    const origin = returnTo
    setReturnTo(null)
    if (origin === "quiz") navigate("discuss", worldView, "quiz")
    else navigate("world", "levels")
    requestAnimationFrame(() => {
      const selector = origin === "quiz" ? ".film-quiz-results" : origin === "cut" ? "#stone-cut" : ".film-level-detail"
      if (origin === "quiz" && lastTrigger.current?.isConnected && lastTrigger.current.closest(".film-quiz-results")) {
        lastTrigger.current.scrollIntoView({ block: "center" })
        lastTrigger.current.focus({ preventScroll: true })
        return
      }
      const el = panel.current?.querySelector<HTMLElement>(selector)
      el?.scrollIntoView({ block: "center" })
      el?.querySelector<HTMLButtonElement>("button.master-primary, button.master-secondary, button.master-text-button")?.focus({ preventScroll: true })
    })
  }

  async function saveViewing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !ready) return
    const data = new FormData(event.currentTarget)
    const status = data.get("status") as "want" | "in_progress" | "finished"
    const next = status === "finished" ? completedBookmark() : filmTimeBookmark(status === "want" ? 0 : Number(data.get("hours")), status === "want" ? 0 : Number(data.get("minutes")))
    if (!next) { setError("Проверьте время: минуты от 0 до 59, всего не больше 8 часов."); return }
    setSaving(true); setError(""); setNotice("")
    const synced = await syncBookmarkToServer(work.id, next)
    setSaving(false)
    if (!synced.ok) { setError(synced.error); return }
    patchProgress(work.id, { status, bookmark: synced.bookmark })
    setTarget(null); setDraftStatus(undefined); setReturnTo(null); setEditing(false)
    setNotice(status === "finished" ? "Просмотр сохранён. Разбор всего фильма открыт." : "Место просмотра сохранено. Разбор всего фильма скрыт.")
    progressButton.current?.focus()
  }

  const boundary = <div className="film-boundary"><p className="film-eyebrow">После просмотра</p><h2>Здесь будут спойлеры ко всему фильму</h2><p>В десяти сценах можно проследить, как друзья разгадали тайну философского камня. Откройте их, когда досмотрите.</p><button className="master-primary" onClick={() => setEditing(true)}>Указать мой просмотр</button><button className="master-text-button" onClick={() => navigate("about")}>К вступлению</button></div>

  return <article className="work-page master-book inception-film stone-film">
    <header className="master-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,31,23,.93),rgba(10,31,23,.72) 54%,rgba(10,31,23,.08)),url("${mediaUrl(headerArt)}")` }}>
      <WorkTrail work={work} />
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div><div><p className="master-author">Фильм Криса Коламбуса</p><h1>{work.title}</h1><p className="master-meta">2001 · 2 ч 32 мин · Фэнтези</p><p className="master-lead">{work.synopsis}</p><p className="film-hero-note">Первый фильм о Гарри Поттере. Можно начать знакомство до просмотра.</p></div></div>
    </header>
    <section id="watch-progress" className="master-progress" aria-label="Мой просмотр">
      <div className="master-progress-row"><div className="film-viewing-summary"><span className="film-viewing-label">Мой просмотр</span><span className="film-viewing-divider" aria-hidden="true" /><strong>{complete && <Check size={15} aria-hidden="true" />}{!ready ? "Загружаем…" : complete ? "Просмотрен полностью" : progress.status === "finished" ? "Подтвердите полный просмотр" : seconds ? `Смотрю · ${formatBookmark(bookmark)}` : "Ещё не смотрели"}</strong></div><button ref={progressButton} disabled={!ready || saving} className="film-viewing-edit" aria-label={editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить просмотр" : "Указать просмотр"} aria-describedby="film-viewing-hint" aria-expanded={editing} aria-controls="film-viewing-editor" onClick={() => { setDraftStatus(undefined); setEditing(!editing); setError(""); setNotice("") }}>{editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить" : "Указать"}<ChevronDown size={15} aria-hidden="true" /></button></div><p id="film-viewing-hint" className="sr-only">Таймкод — ваше место в фильме. Разбор открывается только после подтверждения полного просмотра.</p>
      {editing && ready && <form id="film-viewing-editor" className="master-progress-editor" onSubmit={event => void saveViewing(event)}><label>Мой просмотр<select ref={progressEditor} name="status" value={viewing} onChange={e => setDraftStatus(e.target.value)} disabled={saving || !ready}><option value="want">Ещё не смотрел(а)</option><option value="in_progress">Смотрю — сохранить место</option><option value="finished">Посмотрел(а) полностью — открыть разбор</option></select></label>{viewing === "in_progress" && <div className="film-time-fields"><label htmlFor="stone-hours">Часы<input id="stone-hours" name="hours" type="number" inputMode="numeric" min={0} max={8} step={1} defaultValue={Math.floor(seconds / 3600)} disabled={saving} required /></label><label htmlFor="stone-minutes">Минуты<input id="stone-minutes" name="minutes" type="number" inputMode="numeric" min={0} max={59} step={1} defaultValue={Math.floor(seconds % 3600 / 60)} disabled={saving} required /></label></div>}<button className="master-primary" disabled={saving || !ready}>{saving ? "Сохраняем…" : "Сохранить просмотр"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); setDraftStatus(undefined); progressButton.current?.focus() }}>Отмена</button><p>Сохранённое время поможет вернуться к фильму. Разбор со спойлерами откроется после отметки «Посмотрел(а) полностью».</p></form>}
      {error && <p className="film-save-error" role="alert">{error}</p>}{notice && <p className="sr-only" role="status">{notice}</p>}
    </section>
    <div className="master-body"><div id="watch-sections" className="master-tabs" role="tablist" aria-label="Разделы фильма" onKeyDown={event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
      event.preventDefault(); const current = filmSections.findIndex(s => s.id === section)
      const index = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
      navigate(filmSections[index].id); tabButtons.current[index]?.focus()
    }}>{filmSections.map((item, index) => <button key={item.id} ref={node => { tabButtons.current[index] = node }} id={`film-tab-${item.id}`} role="tab" aria-selected={section === item.id} aria-controls={`film-panel-${item.id}`} tabIndex={section === item.id ? 0 : -1} onClick={() => navigate(item.id)}>{item.label}</button>)}</div>
      <div className="master-sheet paper-surface"><section ref={panel} id={`film-panel-${section}`} role="tabpanel" aria-labelledby={`film-tab-${section}`} tabIndex={-1}>
        {section === "about" && <SecondLook work={work} editMark={() => {
          if (editing) progressEditor.current?.focus()
          else progressButton.current?.click()
        }} />}
        {section === "about" && complete && <AfterCredits workId={work.id} onDiscuss={() => discuss()}
            onWorld={() => { setWorldView("cast"); navigate("world", "cast") }} onNotes={() => navigate("records")} />}
        {section === "about" && <div className="master-overview">
          <div>
            <p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p>
            <h2>{guide.heading}</h2>
            <p>{guide.intro}</p>
            <div className="master-themes"><h3>За чем наблюдать</h3>
              <dl>{guide.themes.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>
            </div>
            <details className="film-intro-details"><summary>Кто есть кто в первых сценах</summary>
              {guide.characters.map(c => <p key={c.name}><strong>{c.name}.</strong> {c.role}</p>)}
              <ul>{guide.questions.map(question => <li key={question}>{question}</li>)}</ul>
            </details>
          </div>
          <aside className="master-aside">
            <h3>{complete ? "Кто заколдовал метлу?" : "Когда откроется разбор?"}</h3>
            <p>{complete ? "Вернитесь на трибуну вместе с Гермионой. Один и тот же кадр до и после развязки можно понять по-разному." : "Сохраните место, где остановились. Герои, события и развязка останутся скрыты, пока вы не подтвердите полный просмотр."}</p>
            <button className="master-primary" onClick={() => complete ? navigate("world", "levels") : setEditing(true)}>{complete ? "Открыть события" : "Указать мой просмотр"}</button>
            <button className="master-text-button" onClick={() => navigate("records")}>Записать впечатление</button>
            <p className="film-readiness">20 портретов, 5 мест, 10 разборов и 6 вопросов о фильме.</p>
          </aside>
        </div>}
        {section === "world" && (!complete ? boundary : <>
          <div className="master-subnav" aria-label="Материалы фильма">
            <button aria-pressed={worldView === "cast"} onClick={() => navigate("world", "cast")}>Герои и связи</button>
            <button aria-pressed={worldView === "levels"} onClick={() => navigate("world", "levels")}>Места и события</button>
          </div>
          {worldView === "cast" ? <>
            <h2>Кому Гарри доверяет?</h2>
            <p className="film-section-lead">Откройте портрет, чтобы рассмотреть его поближе. Под портретами можно сравнить, как складываются отношения в школе.</p>
            <div className="film-cast-grid">
              {world.characters.map(c => <div key={c.id} className="film-character-card-wrap">
                <IllustratedCharacterCard name={c.name} role={c.role} imageSrc={portraitArt(c.id)} onDiscuss={() => discuss({ kind: "character", id: c.id })} />
              </div>)}
            </div>
            <h3 className="film-heading">Что связывает героев</h3>
            <ul className="film-relations">{world.relations.map(r => {
              const pair = world.characters.filter(c => c.id === r.from || c.id === r.to)
              return <li key={r.from + ":" + r.to}>
                <strong>{pair.map(c => c.name).join(" и ")}</strong><p>{r.relation}</p>
                {pair.map(c => <button className="master-text-button" key={c.id} onClick={() => discuss({ kind: "character", id: c.id })}>Обсудить · {c.name}</button>)}
              </li>
            })}</ul>
          </> : <>
            <section className="stone-events" aria-labelledby="stone-heading">
              <p className="film-eyebrow">Первый год в Хогвартсе</p>
              <h2 id="stone-heading">От письма до последнего пира</h2>
              <div className="film-topic-buttons" role="group" aria-label="События фильма">
                {harryEvents.map((item, index) =>
                  <button key={item.id} aria-pressed={item.id === cut.id} aria-controls="stone-cut" onClick={() => setCut(item)}>{index + 1} · {item.label}</button>
                )}
              </div>
              <div id="stone-cut" aria-live="polite">
                <h3>{cut.title}</h3>
                <p>{cut.discussionQuestion}</p>
                <button className="master-secondary" onClick={() => review(cut.id, "cut")}>Открыть разбор сцены</button>
              </div>
            </section>
            <h2>Пять мест первого фильма</h2>
            <p className="film-section-lead">Выберите место. Иллюстрацию можно увеличить, а сцену — разобрать по шагам.</p>
            <div className="film-level-layout">
              <ol className="film-levels" aria-label="Места первого фильма">
                {places.map((item, index) => <li key={item.id}>
                  <button aria-pressed={levelId === item.id} aria-controls="stone-place" onClick={() => {
                    setLevelId(item.id)
                    if (window.matchMedia("(max-width: 760px)").matches) requestAnimationFrame(() => panel.current?.querySelector("#stone-place")?.scrollIntoView({ block: "start" }))
                  }}>
                    <span aria-hidden="true">{index + 1}</span><span>{item.label}<small>{item.host}</small></span>
                  </button>
                </li>)}
              </ol>
              <section id="stone-place" className="film-level-detail" aria-live="polite">
                <ZoomableImage key={level.id} className="film-card-zoom" imgClassName="film-level-art" src={mediaUrl(placeArt(level.id))!} width={1200} height={900} alt={level.alt} caption={level.label} />
                <h3>{level.label}</h3><p>{level.action}</p>
                <div className="film-level-link"><strong>Как связаны события</strong><p>{level.link}</p></div>
                <button className="master-primary" onClick={() => review(level.topicId, "place")}>Разобрать сцену</button>
                <button className="master-text-button" onClick={() => discuss({ kind: "place", id: level.id })}>Обсудить это место</button>
              </section>
            </div>
          </>}
        </>)}
        {section === "discuss" && (!complete ? boundary : <>
          <div className="master-subnav" aria-label="Как обсудить фильм">
            <button aria-pressed={mode === "companion"} onClick={() => discuss()}>Поговорить</button>
            <button aria-pressed={mode === "explain"} onClick={() => { setTarget(null); navigate("discuss", worldView, "explain") }}>Объяснить сцену</button>
            <button aria-pressed={mode === "quiz"} onClick={() => { setTarget(null); navigate("discuss", worldView, "quiz") }}>Проверить понимание</button>
          </div>
          <div hidden={mode !== "quiz"}>
            <InceptionUnderstandingCheck questions={harryQuiz} topics={world.confusionNodes} recordTitle="Проверка понимания «Философского камня»"
              onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => navigate("records")} onReview={id => review(id, "quiz")} />
          </div>
          {mode !== "quiz" && <>
            {mode === "explain" && <div className="film-explanations">
              <h2>Разбор сцен</h2>
              <div className="film-topic-buttons">{world.confusionNodes.map(item =>
                <button key={item.id} aria-pressed={topicId === item.id} aria-controls="stone-scene" onClick={() => review(item.id, returnTo)}>{item.title}</button>
              )}</div>
              <section id="stone-scene" ref={prepared} tabIndex={-1} className="film-prepared" aria-live="polite">
                <p className="film-eyebrow">Подготовленный разбор · весь фильм</p>
                <h3>{topic.title}</h3><p>{topic.summary}</p>
                <p className="film-question">{topic.discussionQuestion}</p>
                {returnTo && <button className="master-secondary" onClick={returnFromReview}>
                  {returnTo === "cut" ? "К событиям" : returnTo === "place" ? "К выбранному месту" : "К итогам теста"}
                </button>}
                {topic.imageSrc && <img key={topic.id} className="film-level-art" src={mediaUrl(topic.imageSrc)} loading="lazy" decoding="async"
                  alt={places.find(place => placeArt(place.id) === topic.imageSrc)?.alt ?? "Хогвартс"} />}
              </section>
            </div>}
            {subject && mode === "companion" && <div className="master-discussion-subject">
              <div><p>Обсуждаем {subject.kind === "character" ? "героя" : "место"}</p><h3>{subject.label}</h3></div>
              <button className="master-secondary" onClick={() => discuss()}>Обсудить весь фильм</button>
            </div>}
            <WorkAiChat key={mode + ":" + (subject?.key ?? topicId)} work={work} bookmark={bookmark} feature={mode}
              discussionTarget={subject ? activeTarget ?? undefined : undefined} discussionKey={subject?.key}
              title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"}
              subtitle="В разговоре возможны спойлеры ко всему фильму."
              prompts={subject?.prompts ?? world.confusionNodes.map(n => n.title)} promptsLabel="Можно начать с вопроса"
              emptyHint="У лиса можно спросить о мотивах героев или предложить своё прочтение. Ответы ИИ могут содержать ошибки."
              placeholder="Что хочется обсудить?" noBookmarkHint="Подтвердите полный просмотр над разделами." showNoWorldBanner={false} />
            <p className="master-small">Для свободного разговора нужен вход. Готовые разборы можно читать без него.</p>
          </>}
        </>)}
        {section === "records" && <><h2>Мои записи о фильме</h2><p className="master-records-intro">Мысли и версии сохраняются в этом браузере. У каждой записи остаётся исходное место просмотра.</p><WorkDiary work={work} bookmark={bookmark} title="Что хочется сохранить" /></>}
      </section>
      <details className="film-sources">
        <summary>О фильме и источниках</summary>
        <p>«Гарри Поттер и философский камень» Криса Коламбуса, 2001 год. В основе разбора — прокатная версия. Съёмочный сценарий местами отличается от фильма. Иллюстрации передают настроение сцен. Внешние материалы могут раскрывать сюжет.</p>
        <ul>{sources.filter((_, index) => complete || index === 0).map(source =>
          <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>
        )}</ul>
      </details></div>
    </div>
  </article>
}
