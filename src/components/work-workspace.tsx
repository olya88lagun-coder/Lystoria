"use client"

import Link from "next/link"
import { useState } from "react"
import { Bookmark as BookmarkIcon, BookOpen } from "lucide-react"
import { BookCover } from "./book-cover"
import { WorkShelfButton } from "./work-shelf-button"
import { WorkAtlas } from "./work-atlas"
import { WorkBookmark } from "./work-bookmark"
import { WorkCast } from "./work-cast"
import { WorkCompanion } from "./work-companion"
import { WorkConfusion } from "./work-confusion"
import { WorkDiary } from "./work-diary"
import { WorkDossier } from "./work-dossier"
import { DarkPath } from "./dark-guide"
import { WorkGuide } from "./work-guide"
import { getStoryGuide } from "@/lib/story-guides"
import { getAuthorForWork } from "@/lib/authors"
import { WorldAccessGate } from "./world-access-gate"
import { useAccess } from "@/lib/access-context"
import { formatBookmark } from "@/lib/bookmark"
import { useStore } from "@/lib/store"
import { mediaUrl } from "@/lib/media-url"
import { workHeroSrc } from "@/lib/work-hero"
import type { Work } from "@/lib/types"
import { WorkWorldProvider, useWorkWorld } from "@/lib/work-world-context"
import { CuratedBookWorkspace } from "./curated-book-workspace"
import { getBookWorkspace } from "@/lib/book-workspaces"
import { InterstellarFilmWorkspace } from "./interstellar-film-workspace"
import { HarryPotterFilmWorkspace } from "./harry-potter-film-workspace"
import { InceptionFilmWorkspace } from "./inception-film-workspace"
import { PrestigeFilmWorkspace } from "./prestige-film-workspace"
import { ArrivalFilmWorkspace } from "./arrival-film-workspace"
import { ShutterIslandFilmWorkspace } from "./shutter-island-film-workspace"
import { StalkerFilmWorkspace } from "./stalker-film-workspace"
import { SeriesWorkspace } from "./series-workspace"
import { getSeriesShell } from "@/lib/series-shell"

const tabs = [
  { id: "guide", label: "Путеводитель", depth: false },
  { id: "bookmark", label: "Закладка", depth: false },
  { id: "companion", label: "Обсудить", depth: false },
  { id: "cast", label: "Герои", depth: true },
  { id: "atlas", label: "Места и время", depth: true },
  { id: "confusion", label: "Разобраться", depth: true },
  { id: "diary", label: "Заметки", depth: false },
  { id: "dossier", label: "Досье", depth: true },
] as const

function WorkWorkspaceBody({
  work,
  initialTab,
}: {
  work: Work
  initialTab?: string
}) {
  const { getProgress } = useStore()
  const { canAccessDepth, status, syncError, guest } = useAccess()
  const { ready, error, payload, refresh } = useWorkWorld()
  const progress = getProgress(work.id)
  const bookmark = progress.bookmark
  const watched = work.kind === "film" && progress.status === "finished"
  const guide = getStoryGuide(work.id)
  const author = work.kind === "book" ? getAuthorForWork(work.id) : undefined
  const availableTabs = tabs.filter((item) => {
    if (item.id === "guide") return Boolean(guide)
    return !item.depth || work.hasWorld
  })
  const [tab, setTab] = useState<string>(
    availableTabs.some((t) => t.id === initialTab) ? initialTab! : guide ? "guide" : "bookmark"
  )
  const depthOpen = canAccessDepth(work.id)
  const heroPath = workHeroSrc(work, payload?.atmosphere?.imageSrc)
  const background = mediaUrl(heroPath)
  const heroContain = Boolean(background) && !work.headerSrc
  const openTab = availableTabs.find((t) => t.id === tab)!
  const winden = work.id === "dark"
  function chooseTab(id: string) {
    setTab(id)
    if (winden) requestAnimationFrame(() => document.getElementById("story-sections")?.scrollIntoView({ block: "start" }))
    const url = new URL(window.location.href)
    url.searchParams.set("tab", id)
    window.history.replaceState(null, "", url.toString())
  }
  return (
    <article className={winden ? "work-page winden" : "work-page"}>
      <header
        className={`world-hero${heroContain ? " world-hero--contain" : ""}`}
        style={
          background
            ? {
                backgroundImage: `linear-gradient(90deg,rgba(13,35,27,.88),rgba(13,35,27,.5) 50%,rgba(13,35,27,.4)),url("${background}")`,
              }
            : undefined
        }
      >
        <div className="world-cover">
          <BookCover
            title={work.title}
            coverSrc={work.coverSrc}
            tone={work.coverTone ?? ""}
            compact
          />
        </div>
        <div className="world-hero-copy">
          <p className="world-breadcrumb">
            <Link href="/catalog">Каталог</Link>
            <span>/</span>
            {author ? <Link href={`/catalog/books/authors/${author.id}`}>{work.author}</Link> : work.author}
          </p>
          <h1>{work.title}</h1>
          {guide && <p className="world-guide-meta">{winden ? "2017–2020 · 3 сезона · 26 серий" : work.year} · {work.genre} · Бесплатный путеводитель</p>}
          <button
            className="bookmark-badge"
            onClick={() => {
              chooseTab("bookmark")
              if (!winden) requestAnimationFrame(() => document.getElementById("story-sections")?.scrollIntoView({ block: "start" }))
            }}
          >
            <BookmarkIcon size={19} aria-hidden="true" />
            {winden && bookmark.kind === "episode" && !bookmark.episode ? "Указать просмотр" : watched ? "Фильм просмотрен" : formatBookmark(bookmark)}
            {!watched && work.hasWorld && <span> · Без спойлеров</span>}
          </button>
          <WorkShelfButton work={work} />
        </div>
      </header>
      <div className="world-content paper-surface">
        {status !== "ok" && status !== "loading" && syncError && (
          <p className="story-notice" role="status">
            {syncError}
          </p>
        )}
        <nav id="story-sections" className="world-tabs" aria-label="Разделы произведения">
          {availableTabs.map((item) => (
            <button
              key={item.id}
              aria-pressed={tab === item.id}
              onClick={() => chooseTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {work.hasWorld && !ready && (
          <p className="story-notice" role="status">
            Открываем страницы этого мира…
          </p>
        )}
        {ready && error && tab !== "guide" && (
          <div className="story-notice" role="alert">
            <p>{error}</p>
            <button onClick={() => void refresh()} className="story-text-link">
              Попробовать ещё раз
            </button>
          </div>
        )}
        <div
          className={
            tab === "cast" ? "world-cast-content" : "world-tab-content"
          }
        >
          {openTab.depth && !depthOpen ? (
            <WorldAccessGate title={openTab.label} />
          ) : (
            <>
              {tab === "guide" && guide && (
                <WorkGuide guide={guide} onWrite={() => chooseTab("diary")} series={winden && (
                  <DarkPath
                    key={formatBookmark(bookmark)}
                    bookmark={bookmark}
                    ready={ready}
                    scenes={ready ? payload?.darkScenes : undefined}
                    onEdit={() => chooseTab("bookmark")}
                    onDiscuss={() => chooseTab("companion")}
                  />
                )} />
              )}
              {tab === "bookmark" && <WorkBookmark work={work} onSaved={winden ? () => chooseTab("guide") : undefined} />}
              {tab === "companion" && <>
                {winden && guest ? (
                  <div className="winden-path">
                    <p>Для разговора с лисом войдите в аккаунт. Сцены и разборы в путеводителе доступны без входа.</p>
                    <button type="button" className="winden-link" onClick={() => chooseTab("guide")}>К путеводителю</button>
                  </div>
                ) : <WorkCompanion work={work} bookmark={bookmark} />}
                {winden && bookmark.kind === "episode" && !bookmark.episode && (
                  <button className="winden-action" onClick={() => chooseTab("bookmark")}>Выбрать серию</button>
                )}
              </>}
              {tab === "cast" && (
                <WorkCast
                  work={work}
                  bookmark={bookmark}
                  onDiscuss={() => chooseTab("companion")}
                />
              )}
              {tab === "atlas" && (
                <WorkAtlas
                  work={work}
                  bookmark={bookmark}
                  onDiscuss={() => chooseTab("companion")}
                />
              )}
              {tab === "confusion" && (
                <WorkConfusion work={work} bookmark={bookmark} />
              )}
              {tab === "diary" && <WorkDiary work={work} bookmark={bookmark} />}
              {tab === "dossier" && (
                <WorkDossier work={work} bookmark={bookmark} />
              )}
            </>
          )}
        </div>
        <footer className="world-path">
          <BookOpen aria-hidden="true" />
          <span>{watched ? "Фильм просмотрен" : formatBookmark(bookmark)}</span>
          <span className="world-path-line" />
          <button onClick={() => chooseTab("bookmark")}>
            Изменить закладку
          </button>
        </footer>
      </div>
    </article>
  )
}

export function WorkWorkspace({
  work,
  initialTab,
}: {
  work: Work
  initialTab?: string
}) {
  const { getProgress } = useStore()
  const { canAccessDepth } = useAccess()
  return (
    <WorkWorldProvider
      work={work}
      bookmark={getProgress(work.id).bookmark}
      depthOpen={canAccessDepth(work.id)}
    >
      {getSeriesShell(work.id) ? (
        <SeriesWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "arrival" ? (
        <ArrivalFilmWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "shutter-island" ? (
        <ShutterIslandFilmWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "stalker" ? (
        <StalkerFilmWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "the-prestige" ? (
        <PrestigeFilmWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "interstellar" ? (
        <InterstellarFilmWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "harry-potter-film" ? (
        <HarryPotterFilmWorkspace work={work} initialTab={initialTab} />
      ) : work.id === "inception" ? (
        <InceptionFilmWorkspace work={work} initialTab={initialTab} />
      ) : getBookWorkspace(work.id) ? (
        <CuratedBookWorkspace work={work} initialTab={initialTab} />
      ) : (
        <WorkWorkspaceBody work={work} initialTab={initialTab} />
      )}
    </WorkWorldProvider>
  )
}
