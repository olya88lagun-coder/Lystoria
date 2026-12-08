"use client"

import Link from "next/link"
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

type Mode = "companion" | "explain" | "quiz"

export function StalkerFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { ready: storeReady, getProgress, patchProgress, addNote } = useStore()
  const { ready, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError } = useAccess()
  const bookmark = getProgress(work.id).bookmark
  const complete = storeReady && canOpenStalkerAnalysis(bookmark)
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
    setTarget(null)
    setTopicId("zone-trust")
    setEventId("path-cafe")
  }, [bookmark.kind, bookmark.label, bookmark.kind === "timecode" ? bookmark.seconds : 0])
  useEffect(() => {
    if (editing) statusSelect.current?.focus()
  }, [editing])
  useEffect(() => {
    if (!storeReady || editorHydrated.current) return
    editorHydrated.current = true
    if (initialTab === "bookmark") setDraft(viewingStatus)
  }, [storeReady, initialTab, viewingStatus])

  function navigate(next: StalkerFilmSection, view = worldView, nextMode: Mode = mode) {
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
          можно проверить в личной библиотеке.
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
        <nav className="master-breadcrumb" aria-label="Хлебные крошки">
          <Link href="/catalog">Каталог</Link>
          <span>/</span>
          <Link href="/catalog/films">Фильмы</Link>
          <span>/</span>
          <span aria-current="page">Сталкер</span>
        </nav>
        <div className="master-hero-grid">
          <div className="master-cover">
            <BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact />
          </div>
          <div>
            <p className="master-author">Фильм Андрея Тарковского</p>
            <h1>Сталкер</h1>
            <p className="master-meta">1979 · 2 ч 43 мин · Научная фантастика</p>
            <p className="master-lead">
              Смотрите фильм там, где вам удобно. Здесь — путь в Зону, доверие к проводнику и трудность желания. Вводная
              часть до просмотра, полный разбор после.
            </p>
          </div>
        </div>
      </header>

      <section className="master-progress film-viewing" aria-label="Мой просмотр">
        <div className="film-viewing-summary">
          <div>
            <strong>
              {!storeReady
                ? "Загружаем просмотр…"
                : complete
                  ? "Посмотрел(а) полностью"
                  : bookmark.kind === "timecode" && bookmark.seconds
                    ? `Смотрю · ${formatBookmark(bookmark)}`
                    : "Ещё не смотрел(а)"}
            </strong>
            <p>Таймкод сохраняет место. Разбор открывается после подтверждения полного просмотра.</p>
          </div>
          <button
            ref={progressButton}
            className="master-secondary"
            aria-expanded={editing}
            aria-controls="stalker-viewing-editor"
            disabled={saving || !storeReady}
            onClick={editProgress}
          >
            Изменить просмотр
          </button>
        </div>
        {editing && (
          <form id="stalker-viewing-editor" className="film-progress-editor" onSubmit={saveProgress}>
            <label>
              Мой просмотр
              <select ref={statusSelect} value={draft} disabled={saving} onChange={event => setDraft(event.target.value)}>
                <option value="new">Ещё не смотрел(а)</option>
                <option value="watching">Смотрю — сохранить место</option>
                <option value="finished">Посмотрел(а) полностью</option>
              </select>
            </label>
            {draft === "watching" && (
              <div className="film-time-inputs">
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
            <p>Монтажи и тайминги могут отличаться. Защиту от спойлеров по минутам не обещаем.</p>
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
          className="master-tabs"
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
            {section === "about" && (
              <div className="master-overview">
                <div>
                  <p className="film-eyebrow">Перед первым просмотром</p>
                  <h2>Сначала понять вопрос</h2>
                  <p>
                    Сталкер ведёт Писателя и Профессора в Зону, где привычные правила вызывают сомнение. Медленный ритм
                    фильма оставляет время для наблюдения: за дорогой, голосами и тем, как люди объясняют собственные
                    желания.
                  </p>
                  <div className="master-themes">
                    <h3>За чем наблюдать</h3>
                    <dl>
                      <dt>Длительность взгляда</dt>
                      <dd>Попробуйте не торопиться с объяснением кадра. Замечайте, что становится слышно или видно после первой минуты наблюдения.</dd>
                      <dt>Правила и доверие</dt>
                      <dd>Отделяйте слова проводника от того, что вы уже увидели сами. На чём держится готовность следовать за другим?</dd>
                      <dt>Желание и объяснение</dt>
                      <dd>Слушайте, как каждый говорит о цели пути. Насколько легко человеку сформулировать, чего он хочет?</dd>
                    </dl>
                  </div>
                </div>
                <aside className="master-aside">
                  <h3>{open ? "Теперь можно глубже" : "Сначала — ваше впечатление"}</h3>
                  <p>
                    {open
                      ? "Герои, путь по Зоне, объяснения и проверка понимания помогут вернуться к деталям после просмотра."
                      : "До просмотра здесь нет развязки. После подтверждения откроется полный разбор."}
                  </p>
                  <button className="master-primary" onClick={() => (open ? navigate("world") : editProgress())}>
                    {open ? "Открыть мир фильма" : "Указать мой просмотр"}
                  </button>
                  <button className="master-text-button" onClick={() => navigate("records")}>
                    Записать впечатление
                  </button>
                  <p className="master-small">
                    12 авторских иллюстраций. Разборы отделяют наблюдение, правило фильма и вашу трактовку. Не обещаем
                    защиту от спойлеров по таймкоду.
                  </p>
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
                        Весь фильм, включая поздние образы. Нажмите на связь, чтобы обсудить одного из её участников.
                      </p>
                      <div className="film-cast-grid">
                        {world.characters.map(person => (
                          <section key={person.id}>
                            {person.portrait?.imageSrc && (
                              <img
                                className="film-character-art"
                                src={mediaUrl(person.portrait.imageSrc)}
                                width={768}
                                height={1024}
                                loading="lazy"
                                alt={`Рисованный портрет: ${person.name}`}
                              />
                            )}
                            <h3>{person.name}</h3>
                            <p>{person.role}</p>
                            <button className="master-text-button" onClick={() => discuss({ kind: "character", id: person.id })}>
                              Обсудить героя
                            </button>
                          </section>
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
                            <button
                              className="master-text-button"
                              onClick={() => discuss({ kind: "character", id: relation.from })}
                            >
                              Обсудить участника связи
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <h2>Пространства пути</h2>
                      <div className="prestige-place-grid">
                        {world.places.map(place => (
                          <section key={place.id}>
                            {place.imageSrc && (
                              <img
                                className="film-level-art"
                                src={mediaUrl(place.imageSrc)}
                                width={1200}
                                height={900}
                                loading="lazy"
                                alt={place.name}
                              />
                            )}
                            <h3>{place.name}</h3>
                            <p>{place.note}</p>
                            <button className="master-text-button" onClick={() => discuss({ kind: "place", id: place.id })}>
                              Обсудить место
                            </button>
                          </section>
                        ))}
                      </div>
                      <h2 className="film-heading">Путь по Зоне</h2>
                      <p>
                        Один упрощённый ориентир вдоль маршрута: от кафе к порогу. Это не поминутная карта монтажа.
                        Выберите этап и перейдите к связанному герою или месту.
                      </p>
                      <div className="prestige-sequences">
                        <section>
                          <h3>{world.layerLabels?.["zone-path"] ?? "Путь по Зоне"}</h3>
                          <ol>
                            {world.timeline
                              .filter(event => event.axis === "zone-path")
                              .map(event => (
                                <li key={event.id}>
                                  <button
                                    className="master-secondary"
                                    aria-pressed={selectedEvent?.id === event.id}
                                    onClick={() => setEventId(event.id)}
                                  >
                                    {event.label}
                                  </button>
                                </li>
                              ))}
                          </ol>
                        </section>
                      </div>
                      {selectedEvent && (
                        <section className="prestige-event-detail" aria-live="polite">
                          <h3>{selectedEvent.label}</h3>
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
                        onReview={id => {
                          setTopicId(id)
                          setTarget(null)
                          setMode("explain")
                          navigate("discuss", worldView, "explain")
                          requestAnimationFrame(() => panel.current?.focus())
                        }}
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
                                onClick={() => {
                                  setTopicId(node.id)
                                  setTarget(null)
                                }}
                              >
                                {node.title}
                              </button>
                            ))}
                          </div>
                          <section className="film-prepared" aria-live="polite">
                            <p className="film-eyebrow">Подготовленный разбор · весь фильм</p>
                            <h3>{topic.title}</h3>
                            <p>{topic.summary}</p>
                            <p className="film-question">{topic.discussionQuestion}</p>
                            {topic.imageSrc && (
                              <figure>
                                <img
                                  className="film-level-art"
                                  src={mediaUrl(topic.imageSrc)}
                                  width={1200}
                                  height={900}
                                  alt=""
                                  loading="lazy"
                                />
                                <figcaption>Художественная иллюстрация к разбору после просмотра.</figcaption>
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
                        subtitle="Обсуждение всего фильма. Событие, правило фильма и трактовка различаются."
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
              Основной источник — фильм Андрея Тарковского 1979 года. Роман Стругацких и поздние адаптации не подменяют
              финальный монтаж. Изображения — авторский взгляд на фильм, а не кадры с экрана.
            </p>
            <ul>
              <li>
                <a href="https://www.mosfilm.ru/cinema/films/stalker/" target="_blank" rel="noreferrer">
                  Мосфильм: о фильме
                </a>
              </li>
            </ul>
          </details>
        </div>
      </div>
    </article>
  )
}
