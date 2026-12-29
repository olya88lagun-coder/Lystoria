"use client"

import { SecondLook } from "./second-look"
import Link from "next/link"
import { WorkTrail } from "./work-shelf-button"
import { useSearchParams } from "next/navigation"
import { MasterHistory, MasterPath, MasterWorld } from "./master-edition"
import { MasterJournal } from "./master-journal"
import { MasterReader } from "./master-reader"
import { AnnaEdition } from "./anna-edition"
import { CrimeEdition } from "./crime-edition"
import { SoulsEdition } from "./souls-edition"
import { MoonAsk, MoonDesk } from "./master-book-ask"
import { MoonEdition } from "./master-book-edition"
import { ChapterLetter } from "./chapter-letter"
import { readingScreens } from "@/lib/story-links"
import { atLastChapter } from "@/lib/reader-return"
import { trackStory } from "@/lib/story-events"
import { openReadingView, readingRoute, ReadingScreens } from "./reading-screens"
import { readingEdition, readingUnitLabel } from "@/lib/reading-editions"
import { SchoolBookHero, SchoolOverview, SchoolReadingPath, isSchoolExemplar } from "./school-book-chrome"
import { SchoolStudy } from "./school-study"
import { OneginEdition } from "./onegin-edition"
import { SchoolComposition } from "./school-composition"
import { Fragment } from "react"
import { getBookWorkspace } from "@/lib/book-workspaces"
import { soulsOpenedSceneCount } from "@/lib/souls-art"
import { getAuthorForWork } from "@/lib/authors"
import { useEffect, useRef, useState } from "react"
import { BookCover } from "./book-cover"
import { ZoomableImage } from "./zoomable-image"
import { WorkCast } from "./work-cast"
import { WorkAtlas } from "./work-atlas"
import { WorkCompanion } from "./work-companion"
import { WorkConfusion } from "./work-confusion"
import { WorkDiary } from "./work-diary"
import { PersonalBookQuotes } from "./personal-book-quotes"
import { BookUnderstandingCheck } from "./book-understanding-check"
import { WorkEducationShelves } from "./work-education-shelves"
import { WorkActivitiesQuiz } from "./work-activities-quiz"
import { WorkCompositionStudio } from "./work-composition-studio"
import { annaChapters } from "@/lib/anna-chapters"
import { edenChapterLabel } from "@/lib/eden-chapters"
import { orwellChapterLabel } from "@/lib/orwell-chapters"
import { crimeChapterLabel, crimeSceneId } from "@/lib/crime-chapters"
import { flowersForAlgernonChapterLabel } from "@/lib/flowers-for-algernon-chapters"
import { WorldAccessGate } from "./world-access-gate"
import { useStore } from "@/lib/store"
import { useAccess } from "@/lib/access-context"
import { useWorkWorld } from "@/lib/work-world-context"
import { syncBookmarkToServer } from "@/lib/sync-progress"
import { mediaUrl } from "@/lib/media-url"
import { workHeroSrc } from "@/lib/work-hero"
import { masterSections, resolveMasterSection, type MasterSection } from "@/lib/master-sections"
import { progressHintForState } from "@/lib/master-progress-copy"
import { canRemovePlannedBook, statusForChapter } from "@/lib/book-shelf"
import type { Work, WorkProgressStatus } from "@/lib/types"
import type { DiscussionTarget } from "@/lib/discussion-target"

function measureStickyOffset(root: HTMLElement | null, bar: HTMLElement | null) {
  if (!root || !bar) return
  const top = parseFloat(getComputedStyle(bar).top) || 0
  root.style.setProperty("--school-sticky-offset", `${Math.ceil(top + bar.getBoundingClientRect().height + 8)}px`)
}

export function CuratedBookWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const copy = getBookWorkspace(work.id)!
  const author = getAuthorForWork(work.id)!
  const { state, removePlan, getProgress, setBookmark, patchProgress, addNote, ready: storeReady } = useStore()
  const { ready: worldReady, payload, error, refresh } = useWorkWorld()
  const { canAccessDepth, syncError, status: accessStatus } = useAccess()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const chapter = bookmark.kind === "chapter" ? bookmark.index : 0
  const isMaster = work.id === "master-and-margarita"
  const isAnna = work.id === "anna-karenina"
  const isCrimeEdition = work.id === "crime-and-punishment"
  const isSoulsEdition = work.id === "dead-souls"
  const isOnegin = work.id === "eugene-onegin"
  const ready = worldReady && (!isMaster || !payload?.reflection || payload.reflection.chapter === chapter)
    && (!isOnegin || !payload?.depth || (payload.world?.chapterIllustrations?.length === chapter
      && (payload.oneginScenes?.length ?? 0) === chapter * 4))
    && (!isAnna || !payload?.depth || payload.annaFocus?.length === chapter)
    && (!isCrimeEdition || !payload?.depth || payload.crimeFocus?.length === chapter)
    && (!isSoulsEdition || !payload?.depth || payload.soulsFocus?.length === soulsOpenedSceneCount(chapter))
    && (!isMaster || !payload?.depth || payload.masterFocus?.length === chapter)
  const params = useSearchParams()
  const route = readingRoute(params ? params.get("tab") ?? undefined : initialTab, params?.get("from"))
  const tool = route.detail
  const depth = canAccessDepth(work.id)
  const data = ready && depth && payload?.depth ? payload : undefined
  const item = isMaster ? params?.get("item") : null
  const [section, setSection] = useState<MasterSection>(() => resolveMasterSection(initialTab))
  const [pathOpen, setPathOpen] = useState(initialTab === "path" || (!isMaster && chapter > 0))
  const [studyOpen, setStudyOpen] = useState(false)
  const [otherWorld, setWorldSection] = useState(initialTab === "atlas" ? "atlas" : "cast")
  const [focusedCharacterId, setFocusedCharacterId] = useState<string>()
  const [focusedPlaceId, setFocusedPlaceId] = useState<string>()
  const [discussionTarget, setDiscussionTarget] = useState<DiscussionTarget | null>(null)
  const discussionPanel = useRef<HTMLElement>(null)
  const [otherMode, setMode] = useState(initialTab === "confusion" ? "explain" : initialTab === "practice" ? "practice" : "talk")
  const worldSection = isOnegin ? tool === "atlas" ? "atlas" : "cast" : otherWorld
  const mode = isOnegin ? tool === "confusion" ? "explain" : tool === "practice" || tool === "quiz" ? "practice" : "talk" : otherMode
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
  const schoolRoot = useRef<HTMLElement>(null)
  const progressBar = useRef<HTMLElement>(null)
  const chapters = ready ? payload?.chapterGuides ?? [] : []
  const max = chapters.length ? Math.max(...chapters.map(g => g.index)) : copy.chapters
  const isEden = work.id === "east-of-eden"
  const isCrime = work.id === "crime-and-punishment"
  const isHarryBook = work.id === "harry-potter-book"
  const isAusten = work.id === "pride-and-prejudice"
  const isJaneEyre = work.id === "jane-eyre"
  const isBeartown = work.id === "beartown"
  const isOrwell = work.id === "nineteen-eighty-four"
  const isAlgernon = work.id === "flowers-for-algernon"

  const isSchool = isSchoolExemplar(work.id)
  const sectionLabels: Record<MasterSection, string> = isOnegin
    ? { about: "Начало", world: "Герои", discuss: "Вопросы", records: "Мои мысли" }
    : Object.fromEntries(masterSections.map(item => [item.id, item.label])) as Record<MasterSection, string>
  const mixedQuiz = isSchool && readingEdition(work.id).quizMode === "mixed"
  const structured = isAnna || isEden || isCrime || isOrwell || isAlgernon || isSchool
  const unitAccusative = isAlgernon ? "отчёт" : "главу"
  const progressHint = progressHintForState({
    chapter,
    storeReady,
    unit: isAlgernon ? "report" : "chapter",
  })
  const readingLabel = (index: number) =>
    isAnna ? annaChapters[index - 1]?.label ?? "Начало" : isEden ? edenChapterLabel(index) : isCrime ? crimeChapterLabel(index) : isOrwell ? orwellChapterLabel(index) : isAlgernon ? flowersForAlgernonChapterLabel(index) : work.id === "master-and-margarita" && index === 33 ? "Эпилог" : `Глава ${index}`
  const check = ready && depth && (!isSchool || mixedQuiz) ? payload?.world?.understandingCheck : undefined
  const topics = ready && depth ? payload?.unlocked.confusionNodes ?? [] : []
  const education = ready && depth ? payload?.education ?? null : null
  const studyTimeline = payload?.unlocked.timeline ?? []
  const finished = chapter > 0 && chapter >= max
  const openThroughLabel = chapter > 0
    ? isOrwell ? orwellChapterLabel(chapter) : isAlgernon
      ? `Сейчас открыто: отчёты 1–${chapter}`
      : `Сейчас открыто: главы 1–${chapter}`
    : null
  const placeArt = (placeId?: string) =>
    placeId && isOnegin ? mediaUrl(`/places/eugene-onegin/${placeId}.webp`) : undefined

  useEffect(() => {
    if (!storeReady || initialEditorOpened.current) return
    initialEditorOpened.current = true
    if (initialTab === "bookmark") { setDraft(chapter); setEditing(true) }
  }, [storeReady, chapter, initialTab])

  useEffect(() => {
    if (typeof window === "undefined") return
    const hash = window.location.hash.replace(/^#/, "")
    if (!hash || section !== "about") return
    requestAnimationFrame(() => {
      (document.getElementById(hash) ?? (isSchool && hash === "about-words" ? document.getElementById("school-study") : null))?.scrollIntoView({ block: "start" })
    })
  }, [section, education])

  useEffect(() => {
    setFocusedCharacterId(undefined)
    setFocusedPlaceId(undefined)
    setDiscussionTarget(null)
    setReviewedTopic(undefined)
  }, [chapter])

  useEffect(() => {
    if (chapter > 0 && !isMaster) setPathOpen(true)
  }, [chapter, isMaster])

  useEffect(() => {
    if (!isSchool || !schoolRoot.current || !progressBar.current) return
    const bar = progressBar.current
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => measureStickyOffset(schoolRoot.current, bar))
    }
    const observer = new ResizeObserver(update)
    observer.observe(bar)
    window.addEventListener("resize", update)
    update()
    return () => { observer.disconnect(); window.removeEventListener("resize", update); cancelAnimationFrame(frame) }
  }, [isSchool])

  function updateUrl(id: MasterSection, worldView = worldSection, discussionMode = mode) {
    const url = new URL(window.location.href)
    url.searchParams.set("tab", id === "world" ? worldView : id === "discuss" ? discussionMode === "explain" ? "confusion" : discussionMode === "practice" ? "practice" : "companion" : id)
    if (id !== "about") url.hash = ""
    window.history.replaceState(null, "", url.toString())
  }

  function openAtlasPlace(placeId: string) {
    if (isMaster || isOnegin) return openReadingView("atlas", placeId)
    setFocusedPlaceId(placeId)
    setWorldSection("atlas")
    setSection("world")
    updateUrl("world", "atlas")
  }

  function choose(id: MasterSection, focusPanel = true) {
    if (isMaster || isOnegin) return openReadingView(id === "records" ? "diary" : id)
    setSection(id); updateUrl(id)
    if (isSchool && focusPanel) requestAnimationFrame(() => {
      const panel = document.getElementById(`master-panel-${id}`)
      panel?.scrollIntoView({ block: "start" }); panel?.focus({ preventScroll: true })
    })
  }
  const atEnd = atLastChapter(work, progress)
  function continueReading() {
    if (atEnd) { choose("discuss"); return }
    if (!chapter) { selectReadChapter(0); return }
    choose("about", false)
    requestAnimationFrame(() => document.getElementById("school-reading-path")?.scrollIntoView({ block: "start" }))
  }
  function selectReadChapter(index: number) {
    setDraft(index); setEditing(true); setSaveError(""); setSaved("")
    requestAnimationFrame(() => {
      document.getElementById("master-progress-editor")?.scrollIntoView({ block: "center" })
      chapterSelect.current?.focus({ preventScroll: true })
    })
  }
  function openStudy() {
    setStudyOpen(true)
    requestAnimationFrame(() => document.getElementById("school-study-disclosure")?.scrollIntoView({ block: "start" }))
  }
  function discuss(target: DiscussionTarget | null = null) {
    setDiscussionTarget(target)
    if (isMaster || isOnegin) return openReadingView("companion")
    setMode("talk"); setSection("discuss")
    updateUrl("discuss", worldSection, "talk")
    requestAnimationFrame(() => {
      discussionPanel.current?.scrollIntoView({ block: "start" })
      discussionPanel.current?.focus({ preventScroll: true })
    })
  }

  function chooseWorld(view: string) {
    if (isMaster || isOnegin) return openReadingView(view)
    setWorldSection(view); updateUrl("world", view)
  }
  function openCharacter(id: string) {
    if (isOnegin) setFocusedCharacterId(id)
    if (isMaster || isOnegin) return openReadingView("cast", id)
    setFocusedCharacterId(id)
    chooseWorld("cast")
  }
  function chooseMode(next: string) {
    if (isMaster || isOnegin) return openReadingView(next === "explain" ? "confusion" : next === "talk" ? "companion" : next)
    setMode(next); updateUrl("discuss", worldSection, next)
  }

  async function saveProgress(nextIndex = draft) {
    setSaving(true); setSaveError(""); setSaved("")
    const synced = await syncBookmarkToServer(work.id, { kind: "chapter", index: nextIndex, label: nextIndex ? readingLabel(nextIndex) : "Начало" })
    if (!synced.ok) { setSaveError(synced.error); setSaving(false); return }
    setBookmark(work.id, synced.bookmark)
    if (nextIndex > 0) trackStory("chapter_saved")
    const status = statusForChapter(nextIndex, max)
    patchProgress(work.id, { status })
    setDraft(nextIndex)
    if (!isMaster && nextIndex > 0) setPathOpen(true)
    setSaving(false); setEditing(false)
    setSaved(
      status === "finished"
        ? `Прочитано целиком: ${readingLabel(nextIndex)}.`
        : nextIndex
          ? `Прогресс сохранён: ${readingLabel(nextIndex)}.`
          : "Прогресс сохранён: начало книги.",
    )
    if (isOnegin && params?.get("item")) openReadingView("path")
    if (isMaster || isAnna || isOnegin || isCrimeEdition || isSoulsEdition) window.scrollTo({ top: 0, behavior: "instant" })
    editorButton.current?.focus({ preventScroll: isMaster })
  }

  function editProgress() {
    setDraft(chapter); setEditing(!editing); setSaved(""); setSaveError("")
    if (!editing) requestAnimationFrame(() => chapterSelect.current?.focus())
  }

  async function markFinished() {
    if (!max) return
    if (isSchool) { selectReadChapter(max); return }
    setDraft(max)
    await saveProgress(max)
  }

  useEffect(() => {
    if (!isSchool || !saved) return
    const timer = window.setTimeout(() => setSaved(""), 4500)
    return () => window.clearTimeout(timer)
  }, [isSchool, saved])

  const heroSrc = mediaUrl(workHeroSrc(work))
  const heroFit = work.headerSrc ? "cover" : "contain"
  const nextStep = !chapter ? "32 главы и эпилог" : finished ? "Прочитано целиком"
    : chapter === 32 ? "Дальше — эпилог" : `Дальше — глава ${chapter + 1}`
  // The hero already opens the chapter picker. Offer a separate shortcut for readers
  // who have finished. It only fills the draft, the reader must still confirm.
  const offerLast = isSchool && !isOnegin && !isMaster && section === "about" && chapter === 0
  const progressEditor = <section id="book-progress" ref={isMaster ? undefined : progressBar} className="master-progress" aria-label="Мой прогресс">
      <div className="master-progress-row">
        <div>
          <strong>{!storeReady ? "Загружаем ваш прогресс…" : isMaster ? nextStep : (isBeartown || isEden) && chapter ? finished ? "Книга прочитана" : `Прочитано глав · ${chapter} из ${max}` : finished ? `Прочитано: ${readingLabel(chapter)}` : chapter ? structured ? `Прочитано до: ${readingLabel(chapter)}` : `Прочитана глава ${chapter} из ${max}` : offerLast ? "Закладки пока нет" : "Ещё не начали читать"}</strong>
          {!isMaster && progressHint ? <p>{offerLast ? "Если книга уже прочитана, можно сразу выбрать финал." : progressHint}</p> : null}
        </div>
        <div className="master-progress-actions">
          <button ref={editorButton} className="master-secondary"
            disabled={!storeReady || saving || (offerLast && !editing && (!ready || !max || !chapters.length))}
            onClick={offerLast && !editing ? () => selectReadChapter(max) : editProgress}
            aria-expanded={editing} aria-controls="master-progress-editor">{offerLast ? editing ? "Свернуть" : "Книга прочитана" : isOnegin ? chapter ? "Изменить главу" : "Отметить главу" : chapter ? `Изменить ${unitAccusative}` : `Указать ${unitAccusative}`}</button>
          {!offerLast && !finished && !isMaster && <button type="button" className="master-secondary" disabled={!storeReady || saving || !ready || !max || (isOnegin && !chapters.length)} onClick={() => void markFinished()}>{isOnegin ? "Отметить весь роман" : "Прочитано"}</button>}
        </div>
      </div>
      {isSchool && <div className="school-progress-line" role="progressbar" aria-label="Прочитано" aria-valuemin={0} aria-valuemax={max} aria-valuenow={chapter}><span style={{ width: `${Math.min(100, chapter / max * 100)}%` }} /></div>}
      {editing && <form id="master-progress-editor" className="master-progress-editor" onSubmit={event => { event.preventDefault(); void saveProgress() }}>
        <label htmlFor="master-read-chapter">{isAlgernon ? "Номер отчёта" : "Последняя прочитанная глава"}<select ref={chapterSelect} id="master-read-chapter" value={draft} disabled={!ready || saving || !chapters.length} onChange={event => setDraft(Number(event.target.value))}><option value={0}>Ещё не начал(а)</option>{chapters.map(g => <option key={g.index} value={g.index}>{structured ? readingLabel(g.index) : g.label}</option>)}</select></label>
        {isEden && <p className="master-small">В романе четыре части и 55 глав. Нумерация глав сквозная.</p>}
        {isCrime && <p className="master-small">Шесть частей и эпилог. Выбирайте часть и главу по своему изданию; номера страниц не нужны.</p>}
        {isOrwell && <p className="master-small">Три части: 8, 10 и 6 глав. Приложение о новоязе отмечается отдельно. Выбирайте часть и главу, а не номер страницы.</p>}
        {isAlgernon && <p className="master-small">Семнадцать отчётов Чарли. Выбирайте номер отчёта по своему изданию романа 1966 года, а не страницу.</p>}
        {isMaster && !finished && draft !== max && <button type="button" className="master-text-button" disabled={saving || !ready} onClick={() => void markFinished()}>Отметить весь роман</button>}
        {isSchool && draft > chapter && <div className="school-progress-warning" role="status">{isOnegin
          ? draft === 8 ? "Откроются все восемь глав и итоговая проверка. Подтвердите, что прочитали роман целиком." : `Откроются материалы ${draft === 1 ? "первой главы" : "глав 1–" + draft}. Подтвердите, что дочитали до этого места.`
          : isOrwell ? draft === 25 ? "Откроются все 24 главы, приложение о новоязе и викторина." : `Откроются материалы по выбранную главу включительно. ${orwellChapterLabel(draft)}.`
          : isAlgernon ? draft === max ? "Откроются все отчёты и оба теста. Подтвердите, что дочитали роман." : `Откроются материалы по отчёт № ${draft} включительно.`
          : work.id === "little-prince"
          ? draft === max ? "Откроются все 27 глав, викторина и проверка понимания. Подтвердите, что дочитали сказку." : draft === 1 ? "Откроются материалы первой главы." : `Откроются материалы по главу ${draft} включительно.`
          : isBeartown || isJaneEyre || isHarryBook || isAusten
          ? draft === max ? "Откроются все главы и оба теста. Подтвердите, что дочитали роман." : draft === 1 ? "Откроются материалы первой главы." : `Откроются материалы по главу ${draft} включительно.`
          : isMaster
          ? draft === 33 ? "Откроется весь роман, включая эпилог." : `Откроются материалы по главу ${draft} включительно.`
          : <>Откроются материалы {isCrime ? `до позиции «${readingUnitLabel(work.id, draft)}»` : draft === 33 ? "до конца романа, включая эпилог" : `глав 1–${draft}`}. Подтвердите, что прочитали до этого места. Имена и события следующих глав здесь скрыты.</>}</div>}
        {isSchool && draft < chapter && <p className="school-progress-warning">Поздние материалы снова закроются. Ваши заметки и планы сочинений сохранятся.</p>}
        <button className="master-primary" disabled={!ready || saving || !chapters.length}>{saving ? "Сохраняем…" : isSchool && draft > chapter ? "Подтвердить прочитанное" : "Сохранить прогресс"}</button><button type="button" className="master-text-button" disabled={saving} onClick={() => { setEditing(false); editorButton.current?.focus() }}>Отмена</button>
        {!ready && <p role="status">Загружаем список {isAlgernon ? "отчётов" : "глав"}…</p>}
        {ready && !chapters.length && <p>Список {isAlgernon ? "отчётов" : "глав"} сейчас недоступен. Попробуйте обновить материалы ниже.</p>}
      </form>}
      {saveError && <p role="alert" className="master-error">{saveError}</p>}{saved && <p className="master-save-notice" role="status">{saved}</p>}
    </section>
  const separateScreens = readingScreens.has(work.id)
  const onPath = separateScreens ? route.screen === "path" && !route.detail : section === "about"
  function openTool(tool: "companion" | "cast" | "atlas") {
    if (tool === "companion") trackStory("fox_open")
    if (separateScreens) return openReadingView(tool)
    if (tool === "companion") return discuss()
    setWorldSection(tool)
    setSection("world")
    updateUrl("world", tool)
    requestAnimationFrame(() => {
      const panel = document.getElementById("master-panel-world")
      panel?.scrollIntoView({ block: "start" })
      panel?.focus({ preventScroll: true })
    })
  }

  const sceneId = isOnegin && onPath ? params?.get("item") : null
  const viewedScene = sceneId ? data?.oneginScenes?.find(s => s.id === sceneId)
    ?? data?.oneginScenes?.filter(s => String(s.chapter) === sceneId).at(-1) : undefined
  const notices = <>
    {!separateScreens && onPath && <div id="reading-position" />}
    {storeReady && ready && chapter > 0 && onPath && max > 0 && <div className="chapter-tools">
      {depth && <div className="chapter-links" role="group" aria-label="По вашей закладке">
        {isMaster || isOnegin || isCrimeEdition ? <>
          <MoonAsk target={isCrimeEdition ? { kind: "scene", id: crimeSceneId(chapter) }
            : viewedScene && { kind: "scene", id: viewedScene.id }}>Спросить лиса</MoonAsk>
          <MoonAsk recap>Напомни, что было</MoonAsk>
        </> :
          <button type="button" onClick={() => openTool("companion")}>Спросить лиса</button>}
        <button type="button" onClick={() => openTool("cast")}>Герои</button>
        <button type="button" onClick={() => openTool("atlas")}>Карта</button>
      </div>}
      <ChapterLetter key={work.id} chapter={chapter} finished={finished} letter={progress.letter}
        save={letter => patchProgress(work.id, { letter })} />
    </div>}
    {storeReady && ready && depth && (onPath || (separateScreens ? tool === "companion" : section === "discuss")) &&
      <SecondLook key={work.id} work={work} editMark={() => selectReadChapter(editing ? draft : chapter)} />}
    {syncError && <p className="master-error" role="status">{syncError}</p>}
    {error && <div className="master-error" role="alert"><p>{error}</p><button className="master-text-button" onClick={() => void refresh()}>Повторить загрузку материалов</button></div>}
  </>
  const worldContent = (openDiscussion = discuss) => <>
    <div className="master-subnav" role="group" aria-label="Материалы мира"><button aria-pressed={worldSection === "cast"} onClick={() => chooseWorld("cast")}>Герои и связи</button><button aria-pressed={worldSection === "atlas"} onClick={() => chooseWorld("atlas")}>Места и события</button></div>
    {!depth ? <WorldAccessGate title="Мир книги" /> : !ready ? <p role="status">Открываем материалы до вашей закладки…</p> : worldSection === "cast" ? <WorkCast key={isMaster ? `cast:${chapter}:${focusedCharacterId ?? ""}` : `cast:${chapter}`} work={work} bookmark={bookmark} initialCharacterId={focusedCharacterId} onDiscuss={id => openDiscussion(id ? { kind: "character", id } : null)} /> : <WorkAtlas key={`atlas:${chapter}:${focusedPlaceId ?? ""}`} work={work} bookmark={bookmark} initialPlaceId={focusedPlaceId} onCharacter={openCharacter} onDiscuss={id => openDiscussion({ kind: "place", id })} />}
  </>
  const conversation = <>
    {isSchool && <h2 className="school-discussion-title">{isOnegin ? "Обсудить и проверить себя" : "Обсудить книгу"}</h2>}<div className="master-subnav" role="group" aria-label="Материалы для обсуждения"><button aria-pressed={mode === "talk"} onClick={() => chooseMode("talk")}>{isOnegin ? "Поговорить с лисом" : "Поговорить"}</button><button aria-pressed={mode === "explain"} onClick={() => chooseMode("explain")}>{isOnegin ? "Разобрать сцену" : "Объяснить сцену"}</button>{isSchool && education && <button aria-pressed={mode === "practice"} onClick={() => chooseMode("practice")}>Тест и задания</button>}{check && <button aria-pressed={mode === "quiz"} onClick={() => { if (isMaster) chooseMode("quiz"); else { setMode("quiz"); setSection("discuss") } }}>{isOnegin ? "Проверка по всему роману" : "Проверить понимание"}</button>}</div>
    {check && <div hidden={mode !== "quiz"}><BookUnderstandingCheck key={chapter} {...(isAlgernon ? { workTitle: work.title, boundaryLabel: "После 17-го отчёта", savedBoundary: "17-м отчёте" } : {})} {...(isAusten ? { workTitle: work.title, boundaryLabel: "После 61-й главы", savedBoundary: "61-й главе" } : {})} {...(isHarryBook ? { workTitle: work.title, boundaryLabel: "После 17-й главы", savedBoundary: "17-й главе" } : {})} {...(isJaneEyre ? { workTitle: work.title, boundaryLabel: "После 38-й главы", savedBoundary: "38-й главе" } : {})} {...(work.id === "master-and-margarita" ? { workTitle: "Мастера и Маргариты", boundaryLabel: "После эпилога", savedBoundary: "эпилогу" } : {})} {...(isOnegin ? { workTitle: "Евгения Онегина", boundaryLabel: "После восьмой главы", savedBoundary: "восьмой главе" } : {})} {...(isEden ? { workTitle: work.title, boundaryLabel: "После 55-й главы", savedBoundary: "55-й главе" } : {})} {...(isOrwell ? { workTitle: "1984", boundaryLabel: "После финальной главы", savedBoundary: "вашей закладке" } : {})} {...(isBeartown ? { workTitle: "Медвежьего угла", boundaryLabel: "После 50-й главы", savedBoundary: "50-й главе" } : {})} questions={check.questions} onSave={text => addNote(work.id, bookmark, text)} onOpenNotes={() => choose("records")} onReview={id => { setReviewedTopic(id); chooseMode("explain"); requestAnimationFrame(() => discussionPanel.current?.focus()) }} /></div>}
    {mode === "practice" && isSchool && education ? <><p className="school-quiz-guidance">{isOrwell ? education.quiz ? "Вспомните детали романа или выберите задание." : "Викторина откроется после приложения о новоязе." : isAlgernon ? education.quiz ? "Вспомните подробности отчётов или выберите задание." : "Задания открываются по мере чтения. Викторина появится после 17-го отчёта." : isBeartown || isJaneEyre || isHarryBook || isAusten ? education.quiz ? "Вспомните детали романа в викторине или выберите задание для самостоятельной работы." : "Задания открываются по мере чтения. Викторина появится после последней главы." : "Отдельная короткая проверка по уже прочитанным сценам. Вспомните детали и попробуйте объяснить поступки героев; результат не оценивается."}</p><WorkActivitiesQuiz key={chapter} education={education} showQuiz={!mixedQuiz || Boolean(education.quiz)} /></> : mode === "talk" ? <WorkCompanion work={work} bookmark={bookmark} discussionTarget={discussionTarget} onClearSubject={() => discuss()} /> : mode === "quiz" && check ? null : !depth ? <WorldAccessGate title="Объяснить сцену" /> : <>
      {structured && topics.length > 0 && (() => {
        const fallbackTopic = topics[isEden ? topics.length - 1 : 0]
        const topic = topics.find(t => t.id === reviewedTopic) ?? fallbackTopic
        return (
          <section className="crime-readings" aria-label="Подготовленные разборы">
            <p className="crime-readings-eyebrow">Разборы</p>
            <h2>Сцена в фокусе</h2>
            <p>Выберите сцену до вашей закладки.</p>
            <div className="crime-topic-select">
              <label htmlFor="crime-topic-picker">Сцена</label>
              <select
                id="crime-topic-picker"
                value={topic.id}
                onChange={event => setReviewedTopic(event.target.value)}
              >
                {topics.map(item => (
                  <option key={item.id} value={item.id}>{item.shortTitle ?? item.title}</option>
                ))}
              </select>
            </div>
            {topic ? (
              <article className="crime-reading" aria-live="polite">
                <p className="story-eyebrow">{topic.unlockedAt.label}</p>
                <h3>{topic.title}</h3>
                <p>{topic.summary}</p>
                <p className="crime-reading-question"><em>{topic.discussionQuestion}</em></p>
              </article>
            ) : null}
          </section>
        )
      })()}
      {education && !isSchool ? <WorkActivitiesQuiz key={chapter} education={education} /> : null}
      <WorkConfusion work={work} bookmark={bookmark} />
    </>}
    {structured && !check && !education?.quiz && chapter < (isEden ? 55 : isSchool ? max : isOrwell ? 24 : 41) && <p className="master-small">{work.id === "little-prince" ? "После главы 27 откроются викторина и проверка понимания. Два вопроса о впечатлениях останутся без оценки." : isAlgernon ? "После 17-го отчёта откроются викторина и проверка понимания. Два вопроса о ваших впечатлениях останутся без оценки." : isAusten ? "После 61-й главы откроются викторина и проверка понимания. Два вопроса о ваших впечатлениях останутся без оценки." : isHarryBook ? "После 17-й главы откроются викторина и проверка понимания. Два вопроса о ваших впечатлениях останутся без оценки." : isOrwell ? "После шестой главы третьей части откроются четыре вопроса по тексту и два для обсуждения. Викторина появится после приложения." : isJaneEyre ? "После 38-й главы вы сможете проверить, что запомнили, и обсудить решения Джейн. Вопросы о вашем впечатлении не оцениваются." : isEden ? "После 55-й главы откроется тест по роману. В последнем вопросе можно поделиться своим прочтением финала." : isBeartown ? "После 50-й главы можно будет проверить, какие детали вы запомнили, и поделиться своим прочтением романа." : <>{isOnegin ? "После 8-й главы" : isOrwell ? "После финальной главы" : "После эпилога"} здесь откроется проверка понимания: наблюдения по тексту и вопросы для своего прочтения.</>}</p>}
  </>
  const rating = <details className="master-rating"><summary>Мой путь и оценка книги</summary><div className="master-status-controls"><label htmlFor="master-reading-status">Мой статус<select id="master-reading-status" value={progress.status ?? "want"} onChange={event => patchProgress(work.id, { status: event.target.value as WorkProgressStatus })}><option value="want">Хочу прочитать</option><option value="in_progress">Читаю</option><option value="finished">Прочитано</option></select></label><fieldset><legend>Оценка по желанию</legend>{[1, 2, 3, 4, 5].map(rating => <button key={rating} aria-label={`Оценка ${rating} из 5`} aria-pressed={progress.rating === rating} onClick={() => patchProgress(work.id, { rating: progress.rating === rating ? null : rating })}>{rating}</button>)}</fieldset></div><p className="master-small">Статус «Прочитано» не открывает следующие главы автоматически. Для материалов по-прежнему используется указанный прогресс.</p>
    {storeReady && canRemovePlannedBook(state, work.id) && (
      <button type="button" className="master-text-button" disabled={saving} onClick={() => {
        removePlan(work.id)
        setSaved("Книга убрана с полки. Её можно вернуть из каталога.")
      }}>Убрать с полки</button>
    )}
  </details>

  if (isAnna) return <AnnaEdition work={work} bookmark={bookmark} route={route} data={data}
    item={params?.get("item") ?? undefined} editOnOpen={initialTab === "bookmark"}
    notices={notices} rating={rating} ready={ready && storeReady} saving={saving}
    onSave={saveProgress} saveError={saveError} saved={saved} />

  if (isCrimeEdition) return <CrimeEdition work={work} bookmark={bookmark} route={route} data={data}
    item={params?.get("item") ?? undefined} editOnOpen={initialTab === "bookmark"}
    notices={notices} rating={rating} ready={ready && storeReady} saving={saving}
    onSave={saveProgress} saveError={saveError} saved={saved} />

  if (isSoulsEdition) return <SoulsEdition work={work} bookmark={bookmark} route={route} data={data}
    item={params?.get("item") ?? undefined} editOnOpen={initialTab === "bookmark"}
    notices={notices} rating={rating} ready={ready && storeReady} saving={saving}
    onSave={saveProgress} saveError={saveError} saved={saved} />

  if (isMaster) return <MoonEdition work={work} bookmark={bookmark} route={route} data={data}
    item={params?.get("item") ?? undefined} editOnOpen={initialTab === "bookmark"}
    notices={notices} rating={rating} ready={ready && storeReady} saving={saving}
    onSave={saveProgress} saveError={saveError} saved={saved} />

  return <article ref={schoolRoot} className={`work-page master-book${isSchool ? " school-book" : ""}`} data-edition={isSchool ? work.id : undefined} onFocusCapture={event => {
    if (!isSchool || !window.matchMedia("(max-height: 500px) and (max-width: 1023px)").matches) return
    const field = event.target
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) return
    // Native focus scrolling does not account for the fixed mobile navigation.
    requestAnimationFrame(() => {
      if (document.activeElement === field) field.scrollIntoView({ block: "center", behavior: "instant" })
    })
  }}>
    {isOnegin ? <MoonDesk work={work} bookmark={bookmark}>{openDiscussion =>
      <OneginEdition work={work} bookmark={bookmark} route={route} item={params?.get("item")}
      data={data} progress={progressEditor} notices={notices} rating={rating} world={worldContent(openDiscussion)} conversation={conversation}
      ready={ready && storeReady && chapters.length > 0} saving={saving} onChoose={selectReadChapter} />}
    </MoonDesk> : isMaster ? <ReadingScreens title={work.title} route={route} notices={notices}
      item={item}
      pages={{
        cover: <SchoolBookHero work={work} author={author} chapter={chapter} ready={storeReady}
          onBegin={() => openReadingView("path")} onExplore={() => openReadingView("world")} />,
        path: <>
          <MasterPath chapter={chapter} data={data} progress={progressEditor}
            onCharacter={openCharacter} onNext={() => selectReadChapter(chapter + 1)}
            onPlace={openAtlasPlace} onDiscuss={() => discuss()} />
          {chapter > 0 && !depth && <WorldAccessGate title="Мой путь" />}
          {chapter > 0 && !ready && <p role="status">Открываем главу…</p>}
        </>,
        world: <MasterWorld data={data} onDiscuss={() => discuss()} />,
        diary: <MasterJournal data={data} tools={<>
          {education && chapter > 0 && <details className="master-rating"><summary>Мастерская сочинения</summary>
            <SchoolComposition key={chapter} workId={work.id} education={education} leaves={data?.leaves}
              onSave={(text, position) => addNote(work.id, position ?? bookmark, text)} />
          </details>}
          {rating}
        </>} />,
      }}
      detail={tool === "history" ? <MasterHistory />
        : !ready ? <p role="status">Открываем материалы…</p>
        : !data ? <WorldAccessGate title="Мир книги" />
        : !chapter ? <button className="reading-link" onClick={() => openReadingView("path")}>Укажите прочитанную главу в разделе «Мой путь»</button>
        : tool === "companion" ? <section id="master-panel-discuss">
          <WorkCompanion work={work} bookmark={bookmark} discussionTarget={discussionTarget} onClearSubject={() => discuss()} />
        </section>
        : tool && <MasterReader key={`${tool}:${chapter}:${item ?? ""}`} tool={tool} data={data}
          item={item ?? undefined} bookmark={bookmark} onDiscuss={discuss} />}
    /> : <>
    {isSchool ? <SchoolBookHero work={work} author={author} chapter={chapter} ready={storeReady && !saving} atEnd={atEnd} onBegin={continueReading} onExplore={() => choose("about")} /> : <header className={`master-hero${heroFit === "contain" ? " master-hero--contain" : ""}`} style={heroSrc ? { backgroundImage: `linear-gradient(90deg,rgba(9,30,21,.9),rgba(9,30,21,.55) 45%,rgba(9,30,21,.35)),url("${heroSrc}")` } : undefined}>
      <WorkTrail work={work} />
      <div className="master-hero-grid"><div className="master-cover"><BookCover title={work.title} coverSrc={work.coverSrc} tone={work.coverTone ?? ""} compact zoomable /></div>
        <div>
          <Link className="master-author" href={`/catalog/books/authors/${author.id}`}>{author.name}</Link>
          <p className="master-hero-lifespan" aria-label={`Годы жизни: ${author.years}`}>{author.years}</p>
          <h1>{work.title}</h1>
          <p className="master-meta">{copy.meta}</p>
          <p className="master-lead">{copy.lead}</p>
        </div>
      </div>
    </header>}
    {progressEditor}
    <div className="master-body">
      <div className="master-tabs" role="tablist" aria-label={isOnegin ? "Разделы страницы о Евгении Онегине" : "Разделы книги"} onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
        event.preventDefault(); const current = masterSections.findIndex(s => s.id === section)
        const index = event.key === "Home" ? 0 : event.key === "End" ? 3 : (current + (event.key === "ArrowRight" ? 1 : 3)) % 4
        choose(masterSections[index].id, false); buttons.current[index]?.focus()
      }}>{masterSections.map((s, index) => <button key={s.id} ref={node => { buttons.current[index] = node }} id={`master-tab-${s.id}`} role="tab" aria-selected={section === s.id} aria-controls={`master-panel-${s.id}`} tabIndex={section === s.id ? 0 : -1} onClick={() => choose(s.id, false)}>{isSchool && <span className="school-tab-number" aria-hidden="true">0{index + 1}</span>}{sectionLabels[s.id]}</button>)}</div>
      <div className="master-sheet paper-surface">
        {notices}
        <section id="master-panel-about" tabIndex={isSchool ? -1 : undefined} role="tabpanel" aria-labelledby="master-tab-about" hidden={section !== "about"}>
          {isSchool ? <>
            <SchoolOverview workId={work.id} chapter={chapter} onBegin={() => selectReadChapter(chapter)} onWorld={() => choose("world")} onDiscuss={() => choose("discuss")} onRecords={() => choose("records")} onStudy={openStudy} />
            <details className="school-progress-disclosure" open={pathOpen} onToggle={event => setPathOpen(event.currentTarget.open)}>
              <summary><span>{work.id === "little-prince" ? "Мой путь по сказке" : "Мой путь по роману"}</span><small>{chapter ? isOrwell ? orwellChapterLabel(chapter) : `Отмечено до ${isAlgernon ? "отчёта" : "главы"} ${chapter} из ${max}` : `Отметьте ${isAlgernon ? "отчёт" : "главу"}, до которой дочитали`}</small></summary>
              <SchoolReadingPath ready={storeReady && ready && !saving} workId={work.id} chapter={chapter} max={max} guides={chapters} onChoose={selectReadChapter} onExplore={() => choose("world")} />
            </details>
            {!ready || accessStatus === "loading" ? (
              <div className="school-empty" role="status">Открываем материалы до вашей закладки…</div>
            ) : !depth ? (
              <WorldAccessGate title="Мастерская чтения" />
            ) : education ? (
              <details id="school-study-disclosure" className="school-tools-disclosure" open={studyOpen}
                onToggle={event => setStudyOpen(event.currentTarget.open)}>
                <summary><span>{work.id === "little-prince" ? "Разобрать сказку" : "Исследовать роман глубже"}</span><small>Сцены, слова, эпоха и разные прочтения</small></summary>
                <SchoolStudy key={chapter} workId={work.id} education={education}
                  timeline={studyTimeline}
                  onSave={text => addNote(work.id, bookmark, text)} />
              </details>
            ) : null}
          </> : <>
          <div className="master-overview">
            <div>
              <div id="about-intro">
                <h2>{copy.heading}</h2>
                <p>{copy.introduction}</p>
                <div className="master-themes">
                  <h3>{copy.pointersHeading}</h3>
                  <dl>{copy.pointers.map(([title, text]) => <Fragment key={title}><dt>{title}</dt><dd>{text}</dd></Fragment>)}</dl>
                </div>
              </div>
              {education ? (
                <div className="master-education-block">
                  <WorkEducationShelves
                    education={education}
                    onSaveThought={(text) => addNote(work.id, bookmark, text)}
                    onOpenPlace={openAtlasPlace}
                  />
                </div>
              ) : null}
              {education?.eraGuide.length ? (
                <div id="about-era" className="master-era">
                  <h3>Эпоха и быт</h3>
                  <div className="master-era-grid">
                    {education.eraGuide.map(card => {
                      const art = placeArt(card.placeId)
                      return (
                        <article key={card.id} className="master-era-card">
                          {art ? (
                            <ZoomableImage
                              src={art}
                              alt={card.title}
                              caption={card.title}
                              width={480}
                              height={320}
                              imgClassName="master-era-card-image"
                            />
                          ) : null}
                          <div>
                            <h4>{card.title}</h4>
                            <p>{card.body}</p>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </div>
              ) : null}
            </div>
            <aside className="master-aside">
              {openThroughLabel ? <p className="master-aside-status">{openThroughLabel}</p> : null}
              <h3>{chapter ? (isAlgernon ? "Продолжим с вашего отчёта" : "Продолжим с вашей главы") : "Начните со своего места"}</h3>
              <p>{chapter ? ready && payload?.chapterGuides.find(g => g.index === chapter)?.hint || (isAlgernon ? "Откроем героев, места и вопросы до прочитанного отчёта." : "Откроем героев, места и вопросы до прочитанной главы.") : isEden ? "Отметьте последнюю прочитанную главу. Мы покажем только тех героев и те события, с которыми вы уже знакомы." : `Читаете книгу вне сайта? Укажите, сколько ${isAlgernon ? "отчётов" : "глав"} уже прочитали: так мы сохраним границу спойлеров.`}</p>
              <button className="master-primary" onClick={() => chapter ? choose("discuss") : editProgress()}>{chapter ? "Обсудить с лисом" : isAlgernon ? "Указать прочитанный отчёт" : "Указать прочитанную главу"}</button>
              {!finished && <button className="master-secondary master-aside-secondary" disabled={!ready || saving || !max} onClick={() => void markFinished()}>Прочитано целиком</button>}
              <button className="master-secondary master-aside-secondary" onClick={() => choose("world")}>Посмотреть героев и связи</button>
              <nav className="master-aside-toc" aria-label="На этой странице">
                <p>На странице</p>
                <a href="#about-intro">Введение</a>
                {education ? <a href="#about-words">Слова</a> : null}
                {education?.eraGuide.length ? <a href="#about-era">Эпоха и быт</a> : null}
              </nav>
              <div className="master-author-card">
                <ZoomableImage
                  src={mediaUrl(`/brand/authors/${author.id}.webp`) ?? `/api/media/brand/authors/${author.id}.webp`}
                  alt={`Рисованный портрет: ${author.name}`}
                  caption={author.name}
                  width={96}
                  height={120}
                  imgClassName="master-author-card-image"
                  className="master-author-card-zoom"
                />
                <div>
                  <p className="master-author-card-label">Об авторе</p>
                  <Link href={`/catalog/books/authors/${author.id}`}>{author.name}</Link>
                  <p className="master-author-card-years" aria-label={`Годы жизни: ${author.years}`}>{author.years} · {author.country}</p>
                  <p className="master-author-card-note"><Link href={`/catalog/books/authors/${author.id}#history-${work.id}`}>История создания книги</Link></p>
                </div>
              </div>
            </aside>
          </div>
          </>}
        </section>
        <section id="master-panel-world" tabIndex={-1} role="tabpanel" aria-labelledby="master-tab-world" hidden={section !== "world"}>
          {worldContent()}
        </section>
        <section id="master-panel-discuss" ref={discussionPanel} tabIndex={-1} role="tabpanel" aria-labelledby="master-tab-discuss" hidden={section !== "discuss"}>
          {conversation}
        </section>
        <section id="master-panel-records" tabIndex={isSchool ? -1 : undefined} role="tabpanel" aria-labelledby="master-tab-records" hidden={section !== "records"}>
          <h2>То, что хочется оставить</h2><p className="master-records-intro">Мысли, цитаты и впечатления от книги — в одном месте. Записи сохраняются в этом браузере.</p>
          {isSchool && !ready && <p role="status">Открываем мастерскую до вашей главы…</p>}
          {education ? isSchool ? <SchoolComposition key={work.id} workId={work.id} education={education} onSave={text => addNote(work.id, bookmark, text)} /> : <WorkCompositionStudio education={education} onUseDraft={text => addNote(work.id, bookmark, text)} /> : null}
          <PersonalBookQuotes workId={work.id} bookmark={bookmark} />
          <WorkDiary work={work} bookmark={bookmark} title="Мои мысли о книге" />
          {rating}
        </section>
        {isEden && <details className="master-rating"><summary>О материалах и источниках</summary><p>Разборы и портреты подготовлены по роману Джона Стейнбека. По мере чтения некоторые герои на портретах взрослеют. Обстановка и детали костюмов отчасти условны.</p><p><a href="https://www.steinbeckintheschools.com/east-of-eden-reading-guides/synopsis" target="_blank" rel="noreferrer">Обзор романа</a> · <a href="https://www.oprah.com/oprahsbookclub/your-guide-to-east-of-eden-chapter-summaries" target="_blank" rel="noreferrer">Справочник по главам</a></p></details>}
        {isOrwell && <details className="master-rating"><summary>О материалах и источниках</summary><p>Основа — роман Джорджа Оруэлла, три части и приложение. Разборы отделяют события от объяснений персонажей и возможных прочтений. Иллюстрации — художественные образы, не карта города.</p><p><a href="https://gutenberg.net.au/ebooks01/0100021h.html" target="_blank" rel="noreferrer">Оригинал · Project Gutenberg Australia</a></p></details>}
      </div>
    </div>
    </>}
  </article>
}
