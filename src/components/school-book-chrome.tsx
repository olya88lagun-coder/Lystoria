"use client"

import { useEffect, useRef, useState } from "react"

import Link from "next/link"
import { isReadingEdition, readingEdition, readingUnitLabel, readingUnitNumber } from "@/lib/reading-editions"
import { ArrowDown, ArrowUpRight, BookOpen, Check, ChevronDown, Feather, LockKeyhole, Map, MessageCircle, ShieldCheck, X } from "lucide-react"
import type { Author } from "@/lib/authors"
import type { ChapterGuide, Work } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"

export function isSchoolExemplar(id: string) {
  return isReadingEdition(id)
}

export function SchoolBookHero({ work, author, chapter, ready, onBegin, onExplore }: {
  work: Work; author: Author; chapter: number; ready: boolean; onBegin: () => void; onExplore: () => void
}) {
  const edition = readingEdition(work.id)
  return <header className="school-hero" data-reading-edition={work.id}>
    <img className="school-hero-art" src={mediaUrl(`/places/${work.id}/header-1536.webp`)} srcSet={`${mediaUrl(`/places/${work.id}/header-768.webp`)} 768w, ${mediaUrl(`/places/${work.id}/header-1536.webp`)} 1536w`} sizes="(max-width: 767px) 100vw, (min-width: 1500px) 68vw, 76vw" alt="" fetchPriority="high" decoding="async" />
    <div className="school-hero-shade" />
    <nav className="school-breadcrumb" aria-label="Хлебные крошки"><Link href="/catalog">Библиотека</Link><span>/</span><Link href="/catalog/books">Книги</Link><span>/</span><span aria-current="page">{work.title}</span></nav>
    <div className="school-hero-content">
      <p className="school-kicker"><span /> Классика. Своими глазами</p>
      <Link className="school-author" href={`/catalog/books/authors/${author.id}`}>{author.name}<span>{author.years}</span></Link>
      <h1>{edition.title[0]}{" "}<br /><em>{edition.title[1]}</em></h1>
      <p className="school-hero-meta">{edition.meta}</p>
      <p className="school-hero-lead">{edition.lead}</p>
      <div className="school-hero-actions"><button className="school-button" onClick={onBegin} disabled={!ready}><BookOpen size={17} aria-hidden="true" />{chapter ? `Продолжить с главы ${chapter}` : "Начать знакомство"}<ArrowUpRight size={17} aria-hidden="true" /></button><button className="school-hero-link" onClick={onExplore}>Как устроена страница <ArrowDown size={16} aria-hidden="true" /></button></div>
      <p className="school-hero-footnote"><ShieldCheck size={15} aria-hidden="true" /> Материалы открываются по мере чтения</p>
    </div>
    <div className="school-hero-caption" aria-hidden="true"><span>Иллюстрированный мир</span><b>{edition.caption}</b></div>
  </header>
}

type ReadingCoverPreview = {
  index: number
  src: string
  alt: string
  label?: string
  description: string
  groupLabel: string
  groupEnd: number
}

export function SchoolReadingPath({ workId, chapter, max, guides, onChoose, onExplore, ready = true }: {
  ready?: boolean; workId: string; chapter: number; max: number; guides: ChapterGuide[]; onChoose: (index: number) => void; onExplore: () => void
}) {
  const isMaster = workId === "master-and-margarita"
  const isOnegin = workId === "eugene-onegin"
  const edition = readingEdition(workId)
  const groups = edition.groups.filter(group => group.start <= max).map(group => ({ ...group, end: Math.min(group.end, max) }))
  const chapterCovers = "chapterCovers" in edition ? edition.chapterCovers : []
  const current = guides.find(g => g.index === chapter)
  const totalRead = isMaster ? Math.min(chapter, 32) : chapter
  const totalCount = isMaster ? 32 : max
  const progressPercent = totalCount ? Math.min(100, Math.round(totalRead / totalCount * 100)) : 0
  const progressLabel = isMaster
    ? "Прочитано глав: " + totalRead + " из 32" + (chapter > 32 ? "; эпилог прочитан" : "; эпилог ещё впереди")
    : "Прочитано глав: " + chapter + " из " + max
  const [selectedCover, setSelectedCover] = useState<ReadingCoverPreview | null>(null)
  const coverDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = coverDialog.current
    if (!dialog) return
    if (selectedCover && !dialog.open) dialog.showModal()
    else if (!selectedCover && dialog.open) dialog.close()
  }, [selectedCover])

  const closeCover = () => {
    setSelectedCover(null)
    if (coverDialog.current?.open) coverDialog.current.close()
  }
  const selectedLabel = selectedCover
    ? selectedCover.label || readingUnitLabel(workId, selectedCover.index)
    : ""
  const selectedReadThrough = selectedCover
    ? isOnegin ? selectedCover.index : selectedCover.groupEnd
    : 0
  const selectedDescriptionUnlocked = selectedCover
    ? isOnegin ? selectedCover.index <= chapter : selectedCover.groupEnd <= chapter
    : false
  const selectedMarkLabel = selectedCover?.label === "Эпилог"
    ? "Отметить эпилог прочитанным"
    : isOnegin ? "Отметить главу прочитанной" : "Отметить часть прочитанной"

  return <section id="school-reading-path" className="school-reading-path" aria-labelledby="school-path-title">
    <div className="school-path-heading">
      <div className="school-path-heading-copy">
        <p className="school-eyebrow">Ваш читательский маршрут</p>
        <h2 id="school-path-title">Путь по книге</h2>
        <p className="school-path-instruction"><LockKeyhole size={14} aria-hidden="true" /> Отметьте последнюю прочитанную главу — будущие материалы останутся скрыты.</p>
      </div>
      <div className="school-path-progress">
        <div className="school-path-progress-label">
          <strong aria-label={progressLabel}>{totalRead}<span> / {totalCount}</span></strong>
          <small>{chapter > 32 && isMaster ? "и эпилог" : "глав прочитано"}</small>
        </div>
        <div className="school-path-progress-track" role="progressbar" aria-label="Прогресс чтения" aria-valuemin={0} aria-valuemax={totalCount} aria-valuenow={totalRead}>
          <span style={{ width: progressPercent + "%" }} />
        </div>
      </div>
    </div>

    <div className="school-path-groups" aria-label="Части книги и главы">
      {groups.map((group, groupIndex) => {
        const groupTotal = group.end - group.start + 1
        const groupRead = Math.max(0, Math.min(chapter, group.end) - group.start + 1)
        const firstNumber = readingUnitNumber(workId, group.start)
        const lastNumber = readingUnitNumber(workId, group.end)
        const range = group.start === group.end
          ? readingUnitLabel(workId, group.start)
          : "Главы " + firstNumber + "–" + lastNumber
        const groupCovers = chapterCovers.filter(cover => cover.index >= group.start && cover.index <= group.end)

        return <details className="school-path-group" key={group.label} open={(chapter >= group.start && chapter <= group.end) || (!chapter && groupIndex === 0)}>
          <summary className="school-path-group-summary">
            <span className="school-path-part-index">{String(groupIndex + 1).padStart(2, "0")}</span>
            <span className="school-path-part-title"><strong>{group.label}</strong><small>{range}</small></span>
            <span className="school-path-part-status">{groupRead === groupTotal ? "Прочитано" : groupRead > 0 ? groupRead + " из " + groupTotal : "Впереди"}</span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className="school-path-group-content">
            <ol aria-label={"Главы: " + group.label}>
              {Array.from({ length: groupTotal }, (_, i) => i + group.start).map(index => (
                <li key={index}>
                  <button type="button" disabled={!ready} className={(index <= chapter ? "is-read" : "is-locked") + (index === chapter ? " is-current" : "")}
                    aria-current={index === chapter ? "step" : undefined}
                    aria-label={readingUnitLabel(workId, index) + (index === chapter ? ", ваша закладка" : index < chapter ? ", прочитана" : ", выбрать как прочитанную")}
                    onClick={() => onChoose(index)}>
                    {readingUnitNumber(workId, index)}
                    <span aria-hidden="true">{index < chapter ? <Check size={11} /> : index > chapter ? <LockKeyhole size={10} /> : <Feather size={12} />}</span>
                  </button>
                </li>
              ))}
            </ol>

            {groupCovers.length > 0 && <div className="school-path-covers" aria-label={isOnegin ? "Обложки глав" : "Обложки частей"}>
              <div className="school-path-covers-heading">
                <span>{isOnegin ? "Иллюстрации глав" : "Иллюстрация части"}</span>
                <small>Нажмите, чтобы рассмотреть</small>
              </div>
              <div className="school-chapter-covers-grid">
                {groupCovers.map(cover => {
                  const label = "label" in cover && cover.label ? cover.label : readingUnitLabel(workId, cover.index)
                  const groupComplete = isOnegin ? cover.index <= chapter : group.end <= chapter
                  const unlocked = groupComplete || cover.index <= chapter + 1
                  const status = groupComplete ? "Прочитано" : cover.index <= chapter ? "Читаем" : cover.index === chapter + 1 ? "Следующая" : "Впереди"
                  const coverClass = "school-chapter-cover" + (groupComplete ? " is-read" : cover.index === chapter + 1 ? " is-next" : "")

                  return unlocked
                    ? <button key={cover.index} type="button" className={coverClass}
                        aria-label={status + " " + label + " Рассмотреть" + (groupComplete ? "" : ". Описание откроется после чтения")}
                        onClick={() => setSelectedCover({ ...cover, label, groupLabel: group.label, groupEnd: group.end })}>
                        <img src={mediaUrl("/places/" + workId + "/" + cover.src)} alt={cover.alt} loading="lazy" decoding="async" />
                        <span className="school-chapter-cover-shade" aria-hidden="true" />
                        <span className="school-chapter-cover-label"><small>{status}</small>{" "}<strong>{label}</strong></span>
                        <span className="school-chapter-cover-open" aria-hidden="true">{" "}Рассмотреть</span>
                      </button>
                    : <div key={cover.index} className="school-chapter-cover is-locked" aria-label={label + ". Обложка откроется по мере чтения"}>
                        <span className="school-chapter-cover-locked" aria-hidden="true"><LockKeyhole size={18} /></span>
                        <span className="school-chapter-cover-shade" aria-hidden="true" />
                        <span className="school-chapter-cover-label"><small>Впереди</small><strong>{label}</strong></span>
                      </div>
                })}
              </div>
            </div>}
          </div>
        </details>
      })}
    </div>

    <div className="school-current-chapter">
      <span className="school-current-mark"><BookOpen size={19} aria-hidden="true" /></span>
      <div>
        <p className="school-eyebrow">{chapter ? "Ваша закладка" : "Первая страница"}</p>
        <h3>{current?.label ?? (chapter ? "Глава " + chapter : "У каждой истории есть начало")}</h3>
        <p>{current?.hint || "Читайте в своём издании. Здесь можно вернуться к деталям, героям и своим вопросам."}</p>
      </div>
      <button className="school-inline-link" disabled={!ready} onClick={chapter ? onExplore : () => onChoose(1)}>
        {chapter ? "К материалам" : "Указать главу"}<ArrowUpRight size={16} aria-hidden="true" />
      </button>
    </div>

    <dialog ref={coverDialog} className="school-cover-dialog" aria-labelledby="school-cover-dialog-title"
      onClose={() => setSelectedCover(null)}
      onClick={event => { if (event.target === event.currentTarget) closeCover() }}>
      {selectedCover && <div className="school-cover-dialog-inner">
        <div className="school-cover-dialog-art">
          <img src={mediaUrl("/places/" + workId + "/" + selectedCover.src)} alt={selectedCover.alt} />
        </div>
        <div className="school-cover-dialog-copy">
          <button type="button" className="school-cover-dialog-close" aria-label="Закрыть просмотр обложки" onClick={closeCover}><X size={19} aria-hidden="true" /></button>
          <p className="school-eyebrow">{selectedCover.groupLabel}</p>
          <h3 id="school-cover-dialog-title">{selectedLabel}</h3>
          {selectedDescriptionUnlocked
            ? <p className="school-cover-description">{selectedCover.description}</p>
            : <p className="school-cover-description is-sealed"><LockKeyhole size={16} aria-hidden="true" /> Описание событий откроется после чтения этой {isOnegin ? "главы" : "части"}.</p>}
          {selectedReadThrough > chapter && <button type="button" className="school-cover-mark-read" disabled={!ready}
            onClick={() => { onChoose(selectedReadThrough); closeCover() }}>
            {selectedMarkLabel}<ArrowUpRight size={16} aria-hidden="true" />
          </button>}
        </div>
      </div>}
    </dialog>
  </section>
}
export function SchoolOverview({ workId, onBegin, onWorld, onDiscuss, onRecords, onStudy }: {
  workId: string; onBegin: () => void; onWorld: () => void; onDiscuss: () => void; onRecords: () => void; onStudy: () => void
}) {
  const edition = readingEdition(workId)
  const onegin = workId === "eugene-onegin"
  const guided = onegin || workId === "crime-and-punishment" || workId === "master-and-margarita"
  return <section id="about-intro" className="school-overview" aria-labelledby="school-overview-title">
    <div className="school-intro"><p className="school-eyebrow">Читать. Замечать. Понимать.</p><h2 id="school-overview-title">{edition.introTitle[0]}<br /><em>{edition.introTitle[1]}</em></h2><p>{edition.intro}</p></div>
    {guided ? <div className="school-first-steps">
      <div className="school-start-main">
        <div className="school-start-copy">
          <p className="school-eyebrow">Первый шаг</p>
          <h3>Где вы остановились?</h3>
          <p>Укажите последнюю прочитанную главу — материалы откроются без спойлеров.</p>
        </div>
        <button className="school-start-primary" onClick={onBegin}>
          <BookOpen size={19} aria-hidden="true" />
          <span><b>Выбрать главу</b><small>Настроить материалы под чтение</small></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="school-start-links" role="group" aria-label="Быстрый переход к материалам">
        <button className="school-start-link" onClick={onWorld}>
          <Map size={19} aria-hidden="true" />
          <span><b>Герои и места</b><small>Кто есть кто и где всё происходит</small></span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
        <button className="school-start-link" onClick={onStudy}>
          <Feather size={19} aria-hidden="true" />
          <span><b>Сцены и детали</b><small>Иллюстрации, язык и контекст</small></span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
      <details className="school-extra-entrances"><summary>Другие материалы</summary><div>
        <button onClick={onStudy}>{onegin ? "Словарь, строфа, эпоха и параллели" : "Словарь, события, эпоха и прочтения"}</button>
        <button onClick={onDiscuss}>Обсудить роман и проверить себя</button>
        <button onClick={onRecords}>Сохранить свою мысль</button>
      </div></details>
    </div> : <div className="school-entrances">
      <button onClick={onWorld}><span className="school-entrance-icon"><Map size={22} aria-hidden="true" /></span><span><b>Войти в мир книги</b><small>Герои, отношения, места и события</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onStudy}><span className="school-entrance-icon"><BookOpen size={22} aria-hidden="true" /></span><span><b>{edition.tools}</b><small>{edition.toolsHint}</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onDiscuss}><span className="school-entrance-icon"><MessageCircle size={22} aria-hidden="true" /></span><span><b>Задать свой вопрос</b><small>Разбор сцены и разговор с лисом</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
      <button onClick={onRecords}><span className="school-entrance-icon"><Feather size={22} aria-hidden="true" /></span><span><b>Собрать свою мысль</b><small>Мастерская сочинения и личные записи</small></span><ArrowUpRight size={20} aria-hidden="true" /></button>
    </div>}
  </section>
}
