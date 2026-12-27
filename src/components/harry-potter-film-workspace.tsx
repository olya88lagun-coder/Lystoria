"use client"

import { AfterCredits } from "./after-credits"
import { WorkTrail } from "./work-shelf-button"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check, ChevronDown } from "lucide-react"
import { BookCover } from "./book-cover"
import { WorkDiary } from "./work-diary"
import { WorkAiChat } from "./work-ai-chat"
import { WorkGuide } from "./work-guide"
import { InceptionUnderstandingCheck } from "./inception-understanding-check"
import { getStoryGuide } from "@/lib/story-guides"
import { useStore } from "@/lib/store"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { filmTimeBookmark } from "@/lib/film-viewing"
import { formatBookmark } from "@/lib/bookmark"
import { mediaUrl } from "@/lib/media-url"
const inceptionHeaderArt = "/places/harry-potter-film/header.webp"
const inceptionPortraitArt = (id: string) => `/portraits/harry-potter-film/${id}.webp`
const inceptionLevelArt = (id: string) => `/places/harry-potter-film/${id}.webp`
import { filmSections, resolveFilmSection, type FilmSection } from "@/lib/inception-workspace"
import { canOpenHarryAnalysis as canOpenInceptionAnalysis, harryCompletedBookmark as inceptionCompletedBookmark } from "@/lib/harry-potter-workspace"
import { harryQuiz } from "@/lib/harry-potter-quiz"
import { harryPlaces as inceptionLevels, harrySources as inceptionSources, harryWorld as inceptionWorld } from "@/lib/harry-potter-content"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import type { Work } from "@/lib/types"
import { IllustratedCharacterCard } from "./illustrated-character-card"

export function HarryPotterFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { ready, getProgress, patchProgress, addNote } = useStore()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const complete = ready && progress.status === "finished" && canOpenInceptionAnalysis(bookmark)
  const [section, setSection] = useState<FilmSection>(() => resolveFilmSection(initialTab))
  const [worldView, setWorldView] = useState(initialTab === "atlas" ? "levels" : "cast")
  const [mode, setMode] = useState<"companion" | "explain" | "quiz">(initialTab === "quiz" ? "quiz" : initialTab === "confusion" ? "explain" : "companion")
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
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
  const activeTarget: DiscussionTarget | null = mode === "explain" ? { kind: "scene", id: topicId } : target
  const subject = complete ? resolveDiscussionTarget(inceptionWorld, bookmark, activeTarget) : null
  const level = inceptionLevels.find(item => item.id === levelId)!
  const topic = inceptionWorld.confusionNodes.find(item => item.id === topicId)!
  const seconds = bookmark.kind === "timecode" ? bookmark.seconds : 0

  useEffect(() => { if (editing && ready) progressEditor.current?.focus() }, [editing, ready])

  function navigate(next: FilmSection, view = worldView, nextMode = mode) {
    setSection(next); setWorldView(view); setMode(nextMode)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", next === "world" ? view === "cast" ? "cast" : "atlas" : next === "discuss" ? nextMode === "quiz" ? "quiz" : nextMode === "explain" ? "confusion" : "companion" : next === "records" ? "diary" : "guide")
    // Note ids and all other existing query parameters survive navigation.
    window.history.replaceState(null, "", url.toString())
  }

  function discuss(nextTarget: DiscussionTarget | null = null) {
    setTarget(nextTarget); setMode("companion"); navigate("discuss", worldView, "companion")
    requestAnimationFrame(() => { panel.current?.scrollIntoView({ block: "start" }); panel.current?.focus({ preventScroll: true }) })
  }

  async function saveViewing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !ready) return
    const data = new FormData(event.currentTarget)
    const status = data.get("status") as "want" | "in_progress" | "finished"
    const next = status === "finished" ? inceptionCompletedBookmark() : filmTimeBookmark(status === "want" ? 0 : Number(data.get("hours")), status === "want" ? 0 : Number(data.get("minutes")))
    if (!next) { setError("Проверьте время: минуты от 0 до 59, всего не больше 8 часов."); return }
    setSaving(true); setError(""); setNotice("")
    const synced = await syncBookmarkToServer(work.id, next)
    setSaving(false)
    if (!synced.ok) { setError(synced.error); return }
    patchProgress(work.id, { status, bookmark: synced.bookmark })
    setTarget(null); setEditing(false)
    setNotice(status === "finished" ? "Просмотр сохранён. Разбор всего фильма открыт." : "Место просмотра сохранено. Разбор всего фильма скрыт.")
    progressButton.current?.focus()
  }

  const boundary = <div className="film-boundary"><p className="film-eyebrow">После просмотра</p><h2>Здесь будут спойлеры ко всему фильму</h2><p>Герои и их связи, места и события, разбор сцен и разговор о выборе героев уже подготовлены. Откройте их, когда досмотрите.</p><button className="master-primary" onClick={() => setEditing(true)}>Указать мой просмотр</button><button className="master-text-button" onClick={() => navigate("about")}>Вернуться к вводному путеводителю</button></div>

  return <article className="work-page master-book inception-film">
    <header className="master-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,31,23,.93),rgba(10,31,23,.72) 54%,rgba(10,31,23,.08)),url("${mediaUrl(inceptionHeaderArt)}")` }}>
      <WorkTrail work={work} />
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div><div><p className="master-author">Фильм Криса Коламбуса</p><h1>{work.title}</h1><p className="master-meta">2001 · 2 ч 32 мин · Фэнтези</p><p className="master-lead">Смотрите фильм там, где вам удобно. Здесь — возвращение в Хогвартс: герои, дружба и выбор, который делает чудо личной историей.</p><p className="film-hero-note">Вводный путеводитель до просмотра · Схема и разбор после</p></div></div>
    </header>
    <section id="watch-progress" className="master-progress" aria-label="Мой просмотр">
      <div className="master-progress-row"><div className="film-viewing-summary"><span className="film-viewing-label">Мой просмотр</span><span className="film-viewing-divider" aria-hidden="true" /><strong>{complete && <Check size={15} aria-hidden="true" />}{!ready ? "Загружаем…" : complete ? "Просмотрен полностью" : progress.status === "finished" ? "Просмотр отмечен · подтвердите разбор" : seconds ? `Смотрю · ${formatBookmark(bookmark)}` : "Ещё не смотрели"}</strong></div><button ref={progressButton} disabled={!ready || saving} className="film-viewing-edit" aria-label={editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить просмотр" : "Указать просмотр"} aria-describedby="film-viewing-hint" aria-expanded={editing} aria-controls="film-viewing-editor" onClick={() => { setEditing(!editing); setError(""); setNotice("") }}>{editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить" : "Указать"}<ChevronDown size={15} aria-hidden="true" /></button></div><p id="film-viewing-hint" className="sr-only">Таймкод — ваше место в фильме. Разбор открывается только после подтверждения полного просмотра.</p>
      {editing && ready && <form id="film-viewing-editor" className="master-progress-editor" onSubmit={event => void saveViewing(event)}><label>Мой просмотр<select ref={progressEditor} name="status" defaultValue={progress.status ?? "want"} disabled={saving || !ready}><option value="want">Ещё не смотрел(а)</option><option value="in_progress">Смотрю — сохранить место</option><option value="finished">Посмотрел(а) полностью — открыть разбор</option></select></label><div className="film-time-fields"><label htmlFor="harry-hours">Часы<input id="harry-hours" name="hours" type="number" inputMode="numeric" min={0} max={8} step={1} defaultValue={Math.floor(seconds / 3600)} disabled={saving} required /></label><label htmlFor="harry-minutes">Минуты<input id="harry-minutes" name="minutes" type="number" inputMode="numeric" min={0} max={59} step={1} defaultValue={Math.floor(seconds % 3600 / 60)} disabled={saving} required /></label></div><button className="master-primary" disabled={saving || !ready}>{saving ? "Сохраняем…" : "Сохранить просмотр"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); progressButton.current?.focus() }}>Отмена</button><p>Часы и минуты нужны для статуса «Смотрю». Монтаж и тайминги версий могут отличаться: материалы по отдельным сценам пока не размечены.</p></form>}
      {error && <p className="film-save-error" role="alert">{error}</p>}{notice && <p className="sr-only" role="status">{notice}</p>}
    </section>
    <div className="master-body"><div id="watch-sections" className="master-tabs" role="tablist" aria-label="Разделы фильма" onKeyDown={event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
      event.preventDefault(); const current = filmSections.findIndex(s => s.id === section)
      const index = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
      navigate(filmSections[index].id); tabButtons.current[index]?.focus()
    }}>{filmSections.map((item, index) => <button key={item.id} ref={node => { tabButtons.current[index] = node }} id={`film-tab-${item.id}`} role="tab" aria-selected={section === item.id} aria-controls={`film-panel-${item.id}`} tabIndex={section === item.id ? 0 : -1} onClick={() => navigate(item.id)}>{item.label}</button>)}</div>
      <div className="master-sheet paper-surface"><section ref={panel} id={`film-panel-${section}`} role="tabpanel" aria-labelledby={`film-tab-${section}`} tabIndex={-1}>
        {section === "about" && complete && <AfterCredits workId={work.id} onDiscuss={() => discuss()}
            onWorld={() => { setWorldView("cast"); navigate("world", "cast") }} onNotes={() => navigate("records")} />}
          {section === "about" && <><div className="master-overview"><div><p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p><h2>Найти своё место в волшебном мире</h2><p>Гарри узнаёт, что он волшебник, и впервые попадает туда, где его знают по имени. Следите за тем, как удивление новым миром превращается в дружбу, доверие и самостоятельный выбор.</p><div className="master-themes"><h3>Что здесь можно сделать</h3><dl><dt>Увидеть героев за знакомыми именами</dt><dd>После просмотра — друзья, соперники и взрослые. Связи помогают понять, кому и почему доверяет Гарри.</dd><dt>Связать места с решениями</dt><dd>Косой переулок, школа, зеркало и шахматы: что меняется в Гарри и его отношениях на каждом этапе.</dd><dt>Оставить свою версию</dt><dd>Разговор, подготовленные объяснения и личные записи. Наблюдения и трактовки обозначены отдельно.</dd></dl></div></div><aside className="master-aside"><h3>{complete ? "Теперь можно глубже" : "Сначала — ваше впечатление"}</h3><p>{complete ? "Места, связи и разбор сцен открыты. Вернитесь к моменту, который хочется понять глубже." : "Вводная часть не раскрывает развязку. Полный разбор появится после вашего подтверждения просмотра."}</p><button className="master-primary" onClick={() => complete ? navigate("world", "levels") : setEditing(true)}>{complete ? "Вернуться в Хогвартс" : "Указать мой просмотр"}</button><button className="master-text-button" onClick={() => navigate("records")}>Записать первое впечатление</button><p className="film-readiness">Подготовлены двадцать портретов, пять мест и шесть разборов сцен первого фильма. Иллюстрации — авторский взгляд; события книги и продолжений не добавляются к экранной истории.</p></aside></div><details className="film-intro-details"><summary>Вводный путеводитель: за чем наблюдать</summary><WorkGuide guide={getStoryGuide(work.id)!} onWrite={() => navigate("records")} /></details></>}
        {section === "world" && (!complete ? boundary : <><div className="master-subnav" aria-label="Материалы фильма"><button aria-pressed={worldView === "cast"} onClick={() => { setWorldView("cast"); navigate("world", "cast") }}>Герои и связи</button><button aria-pressed={worldView === "levels"} onClick={() => { setWorldView("levels"); navigate("world", "levels") }}>Места и события</button></div>{worldView === "cast" ? <><h2>Кто помогает Гарри стать собой</h2><p className="film-section-lead">Только первый фильм, включая развязку. Начните с главных героев; остальной круг знакомых — ниже.</p><div className="film-cast-grid">{inceptionWorld.characters.map(c => <IllustratedCharacterCard key={c.id} name={c.name} role={c.role} imageSrc={inceptionPortraitArt(c.id)} onDiscuss={() => discuss({ kind: "character", id: c.id })} />)}</div><h3 className="film-heading">Что связывает героев</h3><ul className="film-relations">{inceptionWorld.relations.map(r => <li key={`${r.from}:${r.to}`}><strong>{inceptionWorld.characters.find(c => c.id === r.from)?.name} и {inceptionWorld.characters.find(c => c.id === r.to)?.name}</strong><p>{r.relation}</p></li>)}</ul></> : <><h2>Путь от удивления к выбору</h2><p className="film-section-lead">Выберите место: какое решение здесь принимают и с чем оно связано. Это смысловой маршрут, не план замка и не таймлайн по минутам.</p><div className="film-level-layout"><ol className="film-levels" aria-label="Места и события первого фильма">{inceptionLevels.map((item, index) => <li key={item.id}><button aria-pressed={levelId === item.id} onClick={() => setLevelId(item.id)}><span aria-hidden="true">{`0${index + 1}`}</span><span>{item.label}<small>{item.host}</small></span></button></li>)}</ol><section className="film-level-detail" aria-live="polite"><img key={level.id} className="film-level-art" src={mediaUrl(inceptionLevelArt(level.id))} width={1200} height={900} loading="lazy" decoding="async" alt={`Художественная иллюстрация: ${level.label}`} /><p className="film-eyebrow">Выбранное место</p><h3>{level.label}</h3><p>{level.action}</p><div className="film-level-link"><strong>Что связывает сцены</strong><p>{level.link}</p></div><button className="master-primary" onClick={() => discuss({ kind: "place", id: level.id })}>Обсудить это место</button></section></div><p className="master-small">Сцены соединены по их роли в истории. Монтажные версии могут отличаться; разбор не привязан к минутам.</p></>}</>)}
        {section === "discuss" && (!complete ? boundary : <><div className="master-subnav" aria-label="Как обсудить фильм"><button aria-pressed={mode === "companion"} onClick={() => { setMode("companion"); navigate("discuss", worldView, "companion") }}>Поговорить</button><button aria-pressed={mode === "explain"} onClick={() => { setMode("explain"); setTarget(null); navigate("discuss", worldView, "explain") }}>Объяснить сцену</button><button aria-pressed={mode === "quiz"} onClick={() => { setMode("quiz"); setTarget(null); navigate("discuss", worldView, "quiz") }}>Проверить понимание</button></div>{mode === "quiz" ? <InceptionUnderstandingCheck questions={harryQuiz} topics={inceptionWorld.confusionNodes} recordTitle="Проверка понимания «Философского камня»" onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => navigate("records")} onReview={id => { setTopicId(id); setTarget(null); setMode("explain"); navigate("discuss", worldView, "explain") }} /> : <>{mode === "explain" && <div className="film-explanations"><h2>Что осталось непонятным?</h2><div className="film-topic-buttons">{inceptionWorld.confusionNodes.map(item => <button key={item.id} aria-pressed={topicId === item.id} onClick={() => setTopicId(item.id)}>{item.title}</button>)}</div><section className="film-prepared" aria-live="polite"><p className="film-eyebrow">Подготовленный разбор · весь фильм</p><h3>{topic.title}</h3><p>{topic.summary}</p><p className="film-question">{topic.discussionQuestion}</p></section></div>}{subject && <div className="master-discussion-subject"><div><p>Обсуждаем {subject.kind === "character" ? "героя" : subject.kind === "scene" ? "сцену" : "место"}</p><h3>{subject.label}</h3></div><button className="master-secondary" onClick={() => discuss()}>Обсудить весь фильм</button></div>}<WorkAiChat key={`${mode}:${subject?.key ?? topicId}`} work={work} bookmark={bookmark} feature={mode} discussionTarget={subject ? activeTarget ?? undefined : undefined} discussionKey={subject?.key} title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"} subtitle="Обсуждаем только первый фильм со спойлерами. Личные прочтения отделяем от событий." prompts={subject?.prompts ?? (mode === "explain" ? [topic.title] : inceptionWorld.confusionNodes.map(n => n.title))} promptsLabel="Можно начать с вопроса" emptyHint="Лис опирается на подготовленные материалы. Ответы ИИ могут требовать проверки; редакционные объяснения доступны выше без запроса к ИИ." placeholder="Что хочется обсудить?" noBookmarkHint="Подтвердите полный просмотр над разделами." showNoWorldBanner={false} /><p className="master-small">Для свободного разговора нужен вход. Подготовленные разборы и личные записи доступны без него.</p></>}</>)}
        {section === "records" && <><h2>Мои записи о фильме</h2><p className="master-records-intro">Мысли и версии сохраняются в этом браузере. У каждой записи остаётся исходное место просмотра.</p><WorkDiary work={work} bookmark={bookmark} title="Что хочется сохранить" /></>}
      </section><details className="film-sources"><summary>Об этом разборе и источниках</summary><p>Основной источник — фильм «Гарри Поттер и философский камень» (Крис Коламбус, 2001). Тексты — редакционный разбор Листории. Сценарий помогает сверить замысел, но может отличаться от выпущенного фильма. Материалы официальной энциклопедии используются только в границах первого фильма. Смыслы отделены от показанных событий.</p><ul>{inceptionSources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul></details></div>
    </div>
  </article>
}
