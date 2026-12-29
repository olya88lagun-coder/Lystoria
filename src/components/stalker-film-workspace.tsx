"use client"
import { getStoryGuide } from "@/lib/story-guides"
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
import {
  stalkerCompletedBookmark,
  stalkerFilmSections,
  canOpenStalkerAnalysis,
  resolveStalkerFilmSection,
  type StalkerFilmSection,
} from "@/lib/stalker-workspace"
import type { Bookmark, Work } from "@/lib/types"
import { IllustratedPlaceCard } from "./illustrated-place-card"
import { IllustratedCharacterCard } from "./illustrated-character-card"

type Mode = "companion" | "explain" | "quiz"

export function StalkerFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const guide = getStoryGuide(work.id)!
  const [origin, setOrigin] = useState<"quiz" | "path" | null>(null)
  const lastQuestion = useRef<HTMLElement | null>(null)
  const route: Record<string, string> = {
    "path-cafe": "zone-trust", "path-railway": "slow-looking", "path-ruins": "professor-aim",
    "path-tunnel": "desire-words", "path-sand": "writer-doubt", "path-threshold": "room-threshold",
  }
  const { ready: storeReady, getProgress, patchProgress, addNote } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError } = useAccess()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const complete = storeReady && progress.status === "finished" && canOpenStalkerAnalysis(bookmark)
  const depth = canAccessDepth(work.id)
  const world = ready && depth && complete ? payload?.world : null
  const open = Boolean(world && payload?.unlocked.characters.length)
  const [section, setSection] = useState(() => resolveStalkerFilmSection(initialTab))
  const [worldView, setWorldView] = useState(["atlas", "artwork"].includes(initialTab ?? "") ? "places" : "cast")
  const [mode, setMode] = useState<Mode>(
    initialTab === "quiz" ? "quiz" : ["analysis", "confusion"].includes(initialTab ?? "") ? "explain" : "companion"
  )
  const [target, setTarget] = useState<DiscussionTarget | null>(null)
  const [topicId, setTopicId] = useState("zone-trust")
  const [eventId, setEventId] = useState("path-cafe")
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
  const selectedEvent = world?.timeline.find(event => event.id === eventId) ?? world?.timeline[0]

  useEffect(() => {
    setOrigin(null)
    setTarget(null)
    setTopicId("zone-trust")
    setEventId("path-cafe")
  }, [bookmark.kind, bookmark.label, bookmark.kind === "timecode" ? bookmark.seconds : 0])
  useEffect(() => {
    if (editing && storeReady) statusSelect.current?.focus()
  }, [editing, storeReady])
  useEffect(() => {
    if (!storeReady || editorHydrated.current) return
    editorHydrated.current = true
    if (initialTab === "bookmark") setDraft(viewingStatus)
  }, [storeReady, initialTab, viewingStatus])

  function navigate(next: StalkerFilmSection, view = worldView, nextMode: Mode = mode) {
    if (next !== "discuss" || nextMode !== "explain") setOrigin(null)
    setSection(next)
    const url = new URL(window.location.href)
    url.searchParams.set(
      "tab",
      next === "about"
        ? "guide"
        : next === "world"
          ? view === "places"
            ? "atlas"
            : "cast"
          : next === "discuss"
            ? nextMode === "explain"
              ? "confusion"
              : nextMode === "quiz"
                ? "quiz"
                : "companion"
            : "diary"
    )
    window.history.replaceState(null, "", url.toString())
  }
  function review(id: string, from: typeof origin) {
    if (from === "quiz" && mode === "quiz") lastQuestion.current = document.activeElement as HTMLElement | null
    setTopicId(id)
    setTarget(null)
    setOrigin(from)
    setMode("explain")
    navigate("discuss", worldView, "explain")
    requestAnimationFrame(() => {
      const scene = panel.current?.querySelector<HTMLElement>("#zone-scene")
      scene?.focus({ preventScroll: true })
      scene?.scrollIntoView({ block: "center" })
    })
  }

  function returnToSource() {
    if (origin === "quiz") {
      setMode("quiz")
      navigate("discuss", worldView, "quiz")
    } else {
      setWorldView("places")
      navigate("world", "places")
    }
    requestAnimationFrame(() => {
      const button = origin === "quiz" ? lastQuestion.current : panel.current?.querySelector<HTMLElement>("#zone-review")
      button?.scrollIntoView({ block: "center" })
      button?.focus({ preventScroll: true })
    })
  }

  function discuss(next: DiscussionTarget | null = null) {
    setTarget(next)
    setMode("companion")
    navigate("discuss", worldView, "companion")
    requestAnimationFrame(() => {
      panel.current?.scrollIntoView({ block: "start" })
      panel.current?.focus({ preventScroll: true })
    })
  }

  function editProgress() {
    setDraft(complete ? "finished" : bookmark.kind === "timecode" && bookmark.seconds > 0 ? "watching" : "new")
    setSaveError("")
    setEditing(true)
    requestAnimationFrame(() => statusSelect.current?.focus())
  }

  async function saveProgress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !storeReady) return
    const data = new FormData(event.currentTarget)
    const next: Bookmark | null =
      draft === "finished"
        ? stalkerCompletedBookmark()
        : draft === "new"
          ? { kind: "timecode", seconds: 0, label: "Начало" }
          : filmTimeBookmark(Number(data.get("hours")), Number(data.get("minutes")))
    if (!next) {
      setSaveError("Проверьте часы и минуты: минуты от 0 до 59, общее время до 8 часов.")
      return
    }
    setSaving(true)
    setSaveError("")
    try {
      const synced = await syncBookmarkToServer(work.id, next)
      if (!synced.ok) {
        setSaveError(synced.error)
        return
      }
      patchProgress(work.id, {
        bookmark: synced.bookmark,
        status: draft === "finished" ? "finished" : draft === "new" ? "want" : "in_progress",
      })
      setEditing(false)
      setNotice("Просмотр сохранён.")
      progressButton.current?.focus()
    } finally {
      setSaving(false)
    }
  }

  const boundary =
    !storeReady || !ready ? (
      <p role="status">Открываем материалы до сохранённой границы…</p>
    ) : error ? (
      <div role="alert">
        <p>{error}</p>
        <button className="master-secondary" onClick={() => void refresh()}>
          Повторить загрузку
        </button>
      </div>
    ) : !depth ? (
      <div className="film-boundary">
        <h2>Нужен доступ к миру</h2>
        <p>
          Отметка просмотра и доступ к материалам проверяются отдельно.{" "}
          {complete ? "Полный просмотр уже отмечен." : "Просмотр можно указать над разделами."} Доступ к этому миру
              Доступ можно проверить в каталоге.
        </p>
        <Link className="master-primary" href="/catalog/films?q=Сталкер">
          Проверить доступ в каталоге
        </Link>
      </div>
    ) : !complete ? (
      <div className="film-boundary">
        <p className="film-eyebrow">После полного просмотра</p>
        <h2>Сначала досмотрите фильм</h2>
        <p>В мире и разборе есть развязка и поздние образы. Подтвердите просмотр всего фильма, когда будете готовы.</p>
        <button className="master-primary" onClick={editProgress}>
          Указать мой просмотр
        </button>
      </div>
    ) : (
      <div role="status">
        <p>Обновляем открытый мир…</p>
        <button className="master-secondary" onClick={() => void refresh()}>
          Обновить материалы
        </button>
      </div>
    )

  return (
    <article className="work-page master-book inception-film prestige-exemplar">
      <header
        className="master-hero"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(28,26,14,.94),rgba(28,26,14,.65) 55%,rgba(28,26,14,.15)),url("${mediaUrl(work.headerSrc)}")`,
        }}
      >
        <WorkTrail work={work} />
        <div className="master-hero-grid">
          <div className="master-cover">
            <BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact />
          </div>
          <div>
            <p className="master-author">Фильм Андрея Тарковского</p>
            <h1>Сталкер</h1>
            <p className="master-meta">1979 · 2 ч 43 мин · Научная фантастика</p>
            <p className="master-lead">{work.synopsis}</p>
            <p className="film-hero-note">По мотивам повести Аркадия и Бориса Стругацких «Пикник на обочине».</p>
          </div>
        </div>
      </header>

      <section id="watch-progress" className="master-progress" aria-label="Мой просмотр">
        <div className="master-progress-row">
          <div className="film-viewing-summary">
            <span className="film-viewing-label">Мой просмотр</span>
            <span className="film-viewing-divider" aria-hidden="true" />
            <strong>
              {!storeReady
                ? "Загружаем просмотр…"
                : complete
                  ? "Посмотрел(а) полностью"
                  : bookmark.kind === "timecode" && bookmark.seconds
                    ? `Смотрю · ${formatBookmark(bookmark)}`
                    : "Ещё не смотрел(а)"}
            </strong>
          </div>
          <button ref={progressButton} className="film-viewing-edit"
            aria-label={editing ? "Свернуть" : viewingStatus === "new" ? "Указать просмотр" : "Изменить просмотр"}
            aria-expanded={editing} aria-controls="stalker-viewing-editor" disabled={saving || !storeReady}
            onClick={() => editing ? setEditing(false) : editProgress()}>
            {editing ? "Свернуть" : viewingStatus === "new" ? "Указать" : "Изменить"}
          </button>
        </div>
        {editing && storeReady && (
          <form id="stalker-viewing-editor" className="master-progress-editor" onSubmit={saveProgress}>
            <label>
              Мой просмотр
              <select ref={statusSelect} value={draft} disabled={saving} onChange={event => setDraft(event.target.value)}>
                <option value="new">Ещё не смотрел(а)</option>
                <option value="watching">Смотрю — сохранить место</option>
                <option value="finished">Посмотрел(а) полностью</option>
              </select>
            </label>
            {draft === "watching" && (
              <div className="film-time-fields">
                <label>
                  Часы
                  <input
                    name="hours"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max="8"
                    step="1"
                    required
                    defaultValue={bookmark.kind === "timecode" ? Math.floor(bookmark.seconds / 3600) : 0}
                  />
                </label>
                <label>
                  Минуты
                  <input
                    name="minutes"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max="59"
                    step="1"
                    required
                    defaultValue={bookmark.kind === "timecode" ? Math.floor((bookmark.seconds % 3600) / 60) : 0}
                  />
                </label>
              </div>
            )}
            <button className="master-primary" disabled={saving}>
              {saving ? "Сохраняем…" : "Сохранить просмотр"}
            </button>
            <button
              type="button"
              className="master-text-button"
              disabled={saving}
              onClick={() => {
                setEditing(false)
                progressButton.current?.focus()
              }}
            >
              Отмена
            </button>
            <p>Таймкод поможет вернуться к фильму. Разбор откроется, когда вы выберете «Посмотрел(а) полностью».</p>
          </form>
        )}
        {saveError && (
          <p role="alert" className="film-save-error">
            {saveError}
          </p>
        )}
        {notice && (
          <p role="status" className="sr-only">
            {notice}
          </p>
        )}
      </section>

      <div className="master-body">
        <div
          id="watch-sections" className="master-tabs"
          role="tablist"
          aria-label="Разделы фильма"
          onKeyDown={event => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
            event.preventDefault()
            const current = stalkerFilmSections.findIndex(item => item.id === section)
            const next =
              event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
            navigate(stalkerFilmSections[next].id)
            tabs.current[next]?.focus()
          }}
        >
          {stalkerFilmSections.map((item, index) => (
            <button
              key={item.id}
              ref={node => {
                tabs.current[index] = node
              }}
              id={`stalker-tab-${item.id}`}
              role="tab"
              aria-selected={section === item.id}
              aria-controls={`stalker-panel-${item.id}`}
              tabIndex={section === item.id ? 0 : -1}
              onClick={() => navigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="master-sheet paper-surface">
          {syncError && <p role="status">{syncError}</p>}
          <section ref={panel} id={`stalker-panel-${section}`} role="tabpanel" aria-labelledby={`stalker-tab-${section}`} tabIndex={-1}>
            {section === "about" && complete && open && <AfterCredits workId={work.id} onDiscuss={() => discuss()}
            onWorld={() => { setWorldView("cast"); navigate("world", "cast") }} onNotes={() => navigate("records")} />}
          {section === "about" && (
              <div className="master-overview">
                <div>
                  <p className="film-eyebrow">{complete ? "При повторном просмотре" : "Перед первым просмотром"}</p>
                <h2>{guide.heading}</h2>
                <p>{guide.intro}</p>
                <div className="master-themes">
                  <h3>За чем наблюдать</h3>
                  <dl>{guide.themes.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>
                </div>
                <details className="film-intro-details">
                  <summary>Кто отправляется в Зону</summary>
                  {guide.characters.map(person => <p key={person.name}><strong>{person.name}.</strong> {person.role}</p>)}
                  <ul>{guide.questions.map(q => <li key={q}>{q}</li>)}</ul>
                </details>
                </div>
                <aside className="master-aside">
                <h3>{open ? "Вернуться к порогу" : "Когда откроется разбор?"}</h3>
                <p>{open ? "Выберите одну из шести остановок. У каждой есть свой вопрос к фильму." : "После полного просмотра можно будет обсудить и дорогу к Комнате, и последние минуты дома."}</p>
                <button className="master-primary" onClick={() => {
                  if (!open) return editProgress()
                  setWorldView("places")
                  setEventId("path-threshold")
                  navigate("world", "places")
                }}>{open ? "Открыть путь по Зоне" : "Указать мой просмотр"}</button>
                  <button className="master-text-button" onClick={() => navigate("records")}>
                    Записать впечатление
                  </button>
                <p className="film-readiness">5 портретов, 5 мест, 7 разборов и 6 вопросов о фильме.</p>
                </aside>
              </div>
            )}

            {section === "world" &&
              (!open || !world ? (
                boundary
              ) : (
                <>
                  <div className="master-subnav" aria-label="Материалы фильма">
                    <button
                      aria-pressed={worldView === "cast"}
                      onClick={() => {
                        setWorldView("cast")
                        navigate("world", "cast")
                      }}
                    >
                      Герои и связи
                    </button>
                    <button
                      aria-pressed={worldView === "places"}
                      onClick={() => {
                        setWorldView("places")
                        navigate("world", "places")
                      }}
                    >
                      Места и события
                    </button>
                  </div>
                  {worldView === "cast" ? (
                    <>
                      <h2>Люди у границы Зоны</h2>
                      <p className="film-section-lead">
                      Трое отправляются в Зону. Дома Сталкера ждут ещё двое. После возвращения последнее слово будет за ними.
                      </p>
                      <div className="film-cast-grid">
                        {world.characters.map(person => (
                          <IllustratedCharacterCard
                            key={person.id}
                            name={person.name}
                            role={person.role}
                            imageSrc={person.portrait?.imageSrc}
                            onDiscuss={() => discuss({ kind: "character", id: person.id })}
                          />
                        ))}
                      </div>
                      <h3 className="film-heading">Что связывает героев</h3>
                      <ul className="film-relations">
                        {world.relations.map((relation, index) => (
                          <li key={index}>
                            <strong>
                              {world.characters.find(person => person.id === relation.from)?.name} и{" "}
                              {world.characters.find(person => person.id === relation.to)?.name}
                            </strong>
                            <p>{relation.relation}</p>
                            {[relation.from, relation.to].map(id => (
                              <button key={id} className="master-text-button" onClick={() => discuss({ kind: "character", id })}>
                                Обсудить · {world.characters.find(person => person.id === id)?.name}
                              </button>
                            ))}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                    <h2>От кафе до песчаного зала</h2>
                      <div className="prestige-place-grid">
                        {world.places.map(place => (
                          <IllustratedPlaceCard
                            key={place.id}
                            name={place.name}
                            note={place.note}
                            imageSrc={place.imageSrc}
                            onDiscuss={() => discuss({ kind: "place", id: place.id })}
                          />
                        ))}
                      </div>
                      <h2 className="film-heading">Путь по Зоне</h2>
                      <p>
                      Выберите остановку, чтобы разобрать сцену или поговорить о её участниках.
                      </p>
                      <div className="prestige-sequences zone-route">
                        <section>
                        <h3>Шесть остановок</h3>
                          <ol>
                            {world.timeline
                              .filter(event => event.axis === "zone-path")
                              .map(event => (
                                <li key={event.id}>
                                  <button
                                    className="master-secondary"
                                    aria-pressed={selectedEvent?.id === event.id}
                                  aria-controls="zone-detail"
                                  onClick={() => {
                                    setEventId(event.id)
                                    requestAnimationFrame(() => panel.current?.querySelector("#zone-detail")?.scrollIntoView({ block: "nearest" }))
                                  }}
                                  >
                                    {event.label}
                                  </button>
                                </li>
                              ))}
                          </ol>
                        </section>
                      {selectedEvent && (
                      <section id="zone-detail" className="prestige-event-detail" aria-live="polite">
                        <h3>{selectedEvent.label}</h3>
                        <p>{world.confusionNodes.find(node => node.id === route[selectedEvent.id])?.title}</p>
                        <button id="zone-review" className="master-secondary" onClick={() => review(route[selectedEvent.id], "path")}>Разобрать сцену</button>
                          <div>
                            {selectedEvent.characterIds?.map(id => (
                              <button
                                key={id}
                                className="master-text-button"
                                onClick={() => discuss({ kind: "character", id })}
                              >
                                Обсудить: {world.characters.find(person => person.id === id)?.name}
                              </button>
                            ))}
                          </div>
                          <div>
                            {selectedEvent.placeIds?.map(id => (
                              <button key={id} className="master-text-button" onClick={() => discuss({ kind: "place", id })}>
                                Место: {world.places.find(place => place.id === id)?.name}
                              </button>
                            ))}
                          </div>
                        </section>
                      )}
                        </div>
                  </>
                  )}
                </>
              ))}

            {section === "discuss" &&
              (!open || !world ? (
                boundary
              ) : (
                <>
                  <div className="master-subnav" aria-label="Как обсудить фильм">
                    {(
                      [
                        ["companion", "Поговорить"],
                        ["explain", "Объяснить сцену"],
                        ["quiz", "Проверить понимание"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        aria-pressed={mode === id}
                        onClick={() => {
                          setMode(id)
                          setTarget(null)
                          navigate("discuss", worldView, id)
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {world.understandingCheck && (
                    <div hidden={mode !== "quiz"}>
                      <InceptionUnderstandingCheck
                        questions={world.understandingCheck.questions}
                        topics={world.confusionNodes}
                        recordTitle="Проверка понимания «Сталкера»"
                        onSave={text => addNote(work.id, bookmark, text)}
                        onOpenNotes={() => navigate("records")}
                        onReview={id => review(id, "quiz")}
                      />
                    </div>
                  )}
                  {mode !== "quiz" && (
                    <>
                      {mode === "explain" && topic && (
                        <div className="film-explanations">
                          <h2>Как устроен путь в фильме</h2>
                          <div className="film-topic-buttons">
                            {world.confusionNodes.map(node => (
                              <button
                                key={node.id}
                                aria-pressed={node.id === topic.id}
                                aria-controls="zone-scene"
                                onClick={() => review(node.id, origin)}
                              >
                                {node.title}
                              </button>
                            ))}
                          </div>
                          <section id="zone-scene" tabIndex={-1} className="film-prepared" aria-live="polite">
                            <p className="film-eyebrow">Подготовленный разбор · весь фильм</p>
                            <h3>{topic.title}</h3>
                            <p>{topic.summary}</p>
                            <p className="film-question">{topic.discussionQuestion}</p>
                            {origin && <button className="master-secondary" onClick={returnToSource}>
                              {origin === "quiz" ? "К итогам теста" : "К выбранной остановке"}
                            </button>}
                            {topic.imageSrc && (
                              <figure>
                                <img
                                  className="film-level-art"
                                  src={mediaUrl(topic.imageSrc)}
                                  width={1200}
                                  height={900}
                                  alt="Свет из проёма отражается в воде на пороге Комнаты"
                                  loading="lazy"
                                />
                                <figcaption>Порог Комнаты. Иллюстрация Листории.</figcaption>
                              </figure>
                            )}
                          </section>
                        </div>
                      )}
                      {subject && (
                        <div className="master-discussion-subject">
                          <div>
                            <p>Обсуждаем {subject.kind === "character" ? "героя" : "место"}</p>
                            <h3>{subject.label}</h3>
                          </div>
                          <button className="master-secondary" onClick={() => discuss()}>
                            Обсудить весь фильм
                          </button>
                        </div>
                      )}
                      <WorkAiChat
                        key={`${mode}:${subject?.key ?? (mode === "explain" ? topic?.id : "all")}`}
                        work={work}
                        bookmark={bookmark}
                        feature={mode}
                        title={mode === "companion" ? "Поговорить с лисом" : "Спросить о сцене"}
                      subtitle="Здесь можно обсудить весь фильм, включая финал."
                        prompts={
                          subject?.prompts ??
                          (mode === "explain" && topic ? [topic.title] : world.confusionNodes.map(node => node.title))
                        }
                        promptsLabel="Можно начать с вопроса"
                        emptyHint="Подготовленный разбор доступен без запроса к ИИ. Можно продолжить своим вопросом."
                        placeholder="Что хочется обсудить?"
                        noBookmarkHint="Подтвердите просмотр над разделами."
                        showNoWorldBanner={false}
                        discussionTarget={
                          subject
                            ? (target ?? undefined)
                            : mode === "explain" && topic
                              ? { kind: "scene", id: topic.id }
                              : undefined
                        }
                        discussionKey={
                          subject?.key ?? (mode === "explain" && topic ? `scene:${topic.id}` : undefined)
                        }
                      />
                    </>
                  )}
                </>
              ))}

            {section === "records" && (
              <>
                <h2>Что осталось после фильма</h2>
                <p className="master-records-intro">Записи сохраняются в этом браузере с исходной привязкой к просмотру.</p>
                <WorkDiary work={work} bookmark={bookmark} title="Личные заметки" />
              </>
            )}
          </section>
          <details className="film-sources">
            <summary>О разборе и источниках</summary>
            <p>
              «Сталкер» Андрея Тарковского, 1979 год. Продолжительность по данным «Мосфильма» — 163 минуты.
              Сценарий написали Аркадий и Борис Стругацкие. В разборе мы опираемся на события фильма. Внешние материалы могут содержать спойлеры.
            </p>
            <ul>
              <li>
                <a href="https://www.mosfilm.ru/cinema/films/stalker/" target="_blank" rel="noreferrer">
                  Мосфильм: о фильме
                </a>
              </li>
              {complete && <li><a href="https://www.criterion.com/films/28150-stalker" target="_blank" rel="noreferrer">Criterion · о фильме и его создании</a></li>}
            </ul>
          </details>
        </div>
      </div>
    </article>
  )
}
