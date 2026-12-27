"use client"

import { AfterCredits } from "./after-credits"
import { WorkTrail } from "./work-shelf-button"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check, ChevronDown } from "lucide-react"
import { BookCover } from "./book-cover"
import { InterstellarTimeMap } from "./interstellar-time-map"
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
const headerArt = "/places/interstellar/header.webp"
const portraitArt = (id: string) => `/portraits/interstellar/${id}.webp`
const placeArt = (id: string) => `/places/interstellar/${id}.webp`
import { filmSections, resolveFilmSection, type FilmSection } from "@/lib/inception-workspace"
import { canOpenInterstellarAnalysis as canOpenAnalysis, interstellarCompletedBookmark as completedBookmark } from "@/lib/interstellar-workspace"
import { interstellarQuiz } from "@/lib/interstellar-quiz"
import { interstellarPlaces as places, interstellarSources as sources, interstellarWorld as world, interstellarSupportingCast } from "@/lib/interstellar-content"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import type { Work } from "@/lib/types"
import { IllustratedCharacterCard } from "./illustrated-character-card"

export function InterstellarFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { ready, getProgress, patchProgress, addNote } = useStore()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const complete = ready && progress.status === "finished" && canOpenAnalysis(bookmark)
  const [section, setSection] = useState<FilmSection>(() => resolveFilmSection(initialTab))
  const [worldView, setWorldView] = useState(initialTab === "atlas" ? "levels" : "cast")
  const [mode, setMode] = useState<"companion" | "explain" | "quiz">(initialTab === "quiz" ? "quiz" : initialTab === "confusion" ? "explain" : "companion")
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
  const [levelId, setLevelId] = useState("miller")
  const [topicId, setTopicId] = useState("time")
  const [editing, setEditing] = useState(initialTab === "bookmark")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([])
  const progressButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const progressEditor = useRef<HTMLSelectElement>(null)
  const activeTarget: DiscussionTarget | null = mode === "explain" ? { kind: "scene", id: topicId } : target
  const subject = complete ? resolveDiscussionTarget(world, bookmark, activeTarget) : null
  const level = places.find(item => item.id === levelId)!
  const topic = world.confusionNodes.find(item => item.id === topicId)!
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
    const next = status === "finished" ? completedBookmark() : filmTimeBookmark(status === "want" ? 0 : Number(data.get("hours")), status === "want" ? 0 : Number(data.get("minutes")))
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

  return <article className="work-page master-book inception-film interstellar-film">
    <header className="master-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,31,23,.93),rgba(10,31,23,.72) 54%,rgba(10,31,23,.08)),url("${mediaUrl(headerArt)}")` }}>
      <WorkTrail work={work} />
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact /></div><div><p className="master-author">Фильм Кристофера Нолана</p><h1>{work.title}</h1><p className="master-meta">2014 · 2 ч 48 мин · Научная фантастика</p><p className="master-lead">Смотрите фильм там, где вам удобно. Здесь — проводник по времени, решениям героев и связи отца с дочерью. Соберём космический путь и земную жизнь в одну историю.</p><p className="film-hero-note">Вводный путеводитель до просмотра · Схема и разбор после</p></div></div>
    </header>
    <section id="watch-progress" className="master-progress" aria-label="Мой просмотр">
      <div className="master-progress-row"><div className="film-viewing-summary"><span className="film-viewing-label">Мой просмотр</span><span className="film-viewing-divider" aria-hidden="true" /><strong>{complete && <Check size={15} aria-hidden="true" />}{!ready ? "Загружаем…" : complete ? "Просмотрен полностью" : progress.status === "finished" ? "Просмотр отмечен · подтвердите разбор" : seconds ? `Смотрю · ${formatBookmark(bookmark)}` : "Ещё не смотрели"}</strong></div><button ref={progressButton} disabled={!ready || saving} className="film-viewing-edit" aria-label={editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить просмотр" : "Указать просмотр"} aria-describedby="film-viewing-hint" aria-expanded={editing} aria-controls="film-viewing-editor" onClick={() => { setEditing(!editing); setError(""); setNotice("") }}>{editing ? "Свернуть" : complete || (bookmark.kind === "timecode" && bookmark.seconds > 0) ? "Изменить" : "Указать"}<ChevronDown size={15} aria-hidden="true" /></button></div><p id="film-viewing-hint" className="sr-only">Таймкод — ваше место в фильме. Разбор открывается только после подтверждения полного просмотра.</p>
      {editing && ready && <form id="film-viewing-editor" className="master-progress-editor" onSubmit={event => void saveViewing(event)}><label>Мой просмотр<select ref={progressEditor} name="status" defaultValue={progress.status ?? "want"} disabled={saving || !ready}><option value="want">Ещё не смотрел(а)</option><option value="in_progress">Смотрю — сохранить место</option><option value="finished">Посмотрел(а) полностью — открыть разбор</option></select></label><div className="film-time-fields"><label htmlFor="interstellar-hours">Часы<input id="interstellar-hours" name="hours" type="number" inputMode="numeric" min={0} max={8} step={1} defaultValue={Math.floor(seconds / 3600)} disabled={saving} required /></label><label htmlFor="interstellar-minutes">Минуты<input id="interstellar-minutes" name="minutes" type="number" inputMode="numeric" min={0} max={59} step={1} defaultValue={Math.floor(seconds % 3600 / 60)} disabled={saving} required /></label></div><button className="master-primary" disabled={saving || !ready}>{saving ? "Сохраняем…" : "Сохранить просмотр"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); progressButton.current?.focus() }}>Отмена</button><p>Часы и минуты нужны для статуса «Смотрю». Монтаж и тайминги версий могут отличаться: материалы по отдельным сценам пока не размечены.</p></form>}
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
          {section === "about" && <><div className="master-overview"><div><p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p><h2>Что остаётся между нами на расстоянии</h2><p>Купер покидает семью ради экспедиции, от которой зависит будущее людей. Следите за тем, что герои обещают друг другу и сколько стоит время, проведённое порознь.</p><div className="master-themes"><h3>Что здесь можно сделать</h3><dl><dt>Понять решения героев</dt><dd>Купер, Мёрф и участники экспедиции: какие цели их связывают и где доверие сталкивается с неполным знанием.</dd><dt>Сопоставить время и события</dt><dd>Схема показывает разные стороны разлуки. Места помогают вернуться к тому, как решения в космосе отражаются на жизни близких.</dd><dt>Оставить свою версию</dt><dd>Разговор, подготовленные объяснения и личные записи. Наблюдения и трактовки обозначены отдельно.</dd></dl></div></div><aside className="master-aside"><h3>{complete ? "Теперь можно глубже" : "Сначала — ваше впечатление"}</h3><p>{complete ? "Места, связи и разбор сцен открыты. Вернитесь к моменту, который хочется понять глубже." : "Вводная часть не раскрывает развязку. Полный разбор появится после вашего подтверждения просмотра."}</p><button className="master-primary" onClick={() => complete ? navigate("world", "levels") : setEditing(true)}>{complete ? "Собрать временные линии" : "Указать мой просмотр"}</button><button className="master-text-button" onClick={() => navigate("records")}>Записать первое впечатление</button><p className="film-readiness">Подготовлены восемь портретных иллюстраций, пять мест, схема времени и шесть разборов. Мёрф показана в двух возрастах. Научные объяснения и допущения фильма обозначены отдельно.</p></aside></div><details className="film-intro-details"><summary>Вводный путеводитель: за чем наблюдать</summary><WorkGuide guide={getStoryGuide(work.id)!} onWrite={() => navigate("records")} /></details></>}
        {section === "world" && (!complete ? boundary : <><div className="master-subnav" aria-label="Материалы фильма"><button aria-pressed={worldView === "cast"} onClick={() => { setWorldView("cast"); navigate("world", "cast") }}>Герои и связи</button><button aria-pressed={worldView === "levels"} onClick={() => { setWorldView("levels"); navigate("world", "levels") }}>Время и места</button></div>{worldView === "cast" ? <><h2>Кого связывает этот полёт</h2><p className="film-section-lead">Весь фильм, включая развязку. Мёрф в детстве и во взрослом возрасте — один персонаж; её путь не сводится к ожиданию отца.</p><div className="film-cast-grid">{world.characters.filter(c => c.portrait?.imageSrc).map(c => <div key={c.id} className="film-character-card-wrap"><IllustratedCharacterCard name={c.name} role={c.role} imageSrc={portraitArt(c.id)} onDiscuss={() => discuss({ kind: "character", id: c.id })} />{c.id === "murph" && <details className="interstellar-young-murph"><summary>Мёрф в детстве</summary><img src={mediaUrl(portraitArt("murph-young"))} width={768} height={1024} loading="lazy" decoding="async" alt="Мёрф в детстве — рисованный портрет" /></details>}</div>)}</div><details className="film-intro-details"><summary>Другие участники истории</summary><ul className="film-relations">{interstellarSupportingCast.map(c => <li key={c.id}><strong>{c.name}</strong><p>{c.role}</p><button className="master-text-button" onClick={() => discuss({kind:"character",id:c.id})}>Обсудить героя</button></li>)}</ul></details><h3 className="film-heading">Что связывает героев</h3><ul className="film-relations">{world.relations.map(r => <li key={`${r.from}:${r.to}`}><strong>{world.characters.find(c => c.id === r.from)?.name} и {world.characters.find(c => c.id === r.to)?.name}</strong><p>{r.relation}</p></li>)}</ul></> : <><InterstellarTimeMap /><h2>Где меняется ход истории</h2><p className="film-section-lead">После схемы времени выберите место и проследите связь между решением героя и его последствиями. Это опорные эпизоды, не астрономическая карта.</p><div className="film-level-layout"><ol className="film-levels" aria-label="Опорные места фильма">{places.map((item, index) => <li key={item.id}><button aria-pressed={levelId === item.id} onClick={() => setLevelId(item.id)}><span aria-hidden="true">{`0${index + 1}`}</span><span>{item.label}<small>{item.host}</small></span></button></li>)}</ol><section className="film-level-detail" aria-live="polite"><img key={level.id} className="film-level-art" src={mediaUrl(placeArt(level.id))} width={1200} height={900} loading="lazy" decoding="async" alt={`Художественная иллюстрация: ${level.label}`} /><p className="film-eyebrow">Выбранное место</p><h3>{level.label}</h3><p>{level.action}</p><div className="film-level-link"><strong>Что связывает сцены</strong><p>{level.link}</p></div><button className="master-primary" onClick={() => discuss({ kind: "place", id: level.id })}>Обсудить это место</button></section></div><p className="master-small">Схема не вычисляет длительность всей экспедиции. Конкретные соотношения времени относятся к отдельным эпизодам; монтажные версии могут отличаться.</p></>}</>)}
        {section === "discuss" && (!complete ? boundary : <><div className="master-subnav" aria-label="Как обсудить фильм"><button aria-pressed={mode === "companion"} onClick={() => { setMode("companion"); navigate("discuss", worldView, "companion") }}>Поговорить</button><button aria-pressed={mode === "explain"} onClick={() => { setMode("explain"); setTarget(null); navigate("discuss", worldView, "explain") }}>Объяснить сцену</button><button aria-pressed={mode === "quiz"} onClick={() => { setMode("quiz"); setTarget(null); navigate("discuss", worldView, "quiz") }}>Проверить понимание</button></div>{mode === "quiz" ? <InceptionUnderstandingCheck questions={interstellarQuiz} topics={world.confusionNodes} recordTitle="Проверка понимания «Интерстеллара»" onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => navigate("records")} onReview={id => { setTopicId(id); setTarget(null); setMode("explain"); navigate("discuss", worldView, "explain") }} /> : <>{mode === "explain" && <div className="film-explanations"><h2>Что осталось непонятным?</h2><div className="film-topic-buttons">{world.confusionNodes.map(item => <button key={item.id} aria-pressed={topicId === item.id} onClick={() => setTopicId(item.id)}>{item.title}</button>)}</div><section className="film-prepared" aria-live="polite"><p className="film-eyebrow">Подготовленный разбор · весь фильм</p><h3>{topic.title}</h3><p>{topic.summary}</p><p className="film-question">{topic.discussionQuestion}</p></section></div>}{subject && <div className="master-discussion-subject"><div><p>Обсуждаем {subject.kind === "character" ? "героя" : subject.kind === "scene" ? "сцену" : "место"}</p><h3>{subject.label}</h3></div><button className="master-secondary" onClick={() => discuss()}>Обсудить весь фильм</button></div>}<WorkAiChat key={`${mode}:${subject?.key ?? topicId}`} work={work} bookmark={bookmark} feature={mode} discussionTarget={subject ? activeTarget ?? undefined : undefined} discussionKey={subject?.key} title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"} subtitle="Обсуждаем весь фильм со спойлерами. Различаем события, научные объяснения, допущения и личные прочтения." prompts={subject?.prompts ?? (mode === "explain" ? [topic.title] : world.confusionNodes.map(n => n.title))} promptsLabel="Можно начать с вопроса" emptyHint="Лис опирается на подготовленные материалы. Ответы ИИ могут требовать проверки; редакционные объяснения доступны выше без запроса к ИИ." placeholder="Что хочется обсудить?" noBookmarkHint="Подтвердите полный просмотр над разделами." showNoWorldBanner={false} /><p className="master-small">Для свободного разговора нужен вход. Подготовленные разборы и личные записи доступны без него.</p></>}</>)}
        {section === "records" && <><h2>Мои записи о фильме</h2><p className="master-records-intro">Мысли и версии сохраняются в этом браузере. У каждой записи остаётся исходное место просмотра.</p><WorkDiary work={work} bookmark={bookmark} title="Что хочется сохранить" /></>}
      </section><details className="film-sources"><summary>Об этом разборе и источниках</summary><p>Основной источник — фильм «Интерстеллар» (Кристофер Нолан, 2014). Тексты — редакционный разбор Листории. Сценарий помогает сверить эпизоды; научные пояснения сопоставлены с материалами Кипа Торна. Тессеракт и сообщение через время — допущения истории. Продолжительность 168 минут указана по Paramount; версии и тайминги могут отличаться. Иллюстрации художественные, не научные схемы.</p><ul>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul></details></div>
    </div>
  </article>
}
