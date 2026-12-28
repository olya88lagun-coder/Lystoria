"use client"

import { getBookWorkspace } from "@/lib/book-workspaces"

import { useEffect, useMemo, useRef, useState } from "react"
import { LockKeyhole, MessageCircle } from "lucide-react"
import { CharacterPortraitImage } from "./character-portrait"
import { CastRelationGraph } from "./cast-relation-graph"
import { buildCastGraph, type CastGraphEdge } from "@/lib/cast-graph"
import { mediaUrl } from "@/lib/media-url"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"

export function WorkCast({
  work,
  bookmark,
  onDiscuss,
  initialCharacterId,
}: {
  work: Work
  bookmark: Bookmark
  onDiscuss?: (characterId?: string) => void
  initialCharacterId?: string
}) {
  const { ready, error, payload } = useWorkWorld()
  const [selectedId, setSelectedId] = useState<string | null>(initialCharacterId ?? null)
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null)
  const largeCards = Boolean(getBookWorkspace(work.id))
  const detailRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!initialCharacterId) return
    detailRef.current?.scrollIntoView({ block: "start" })
    detailRef.current?.focus({ preventScroll: true })
  }, [initialCharacterId])
  function selectCharacter(id: string) {
    setSelectedId(id)
    setSelectedEdgeId(null)
  }
  function selectEdge(edge: CastGraphEdge) {
    setSelectedEdgeId(edge.id)
    setSelectedId(edge.from)
  }
  const graph = useMemo(
    () => (payload?.world ? buildCastGraph(payload.world, bookmark, 900) : null),
    [payload, bookmark]
  )
  if (!ready)
    return (
      <p className="story-notice" role="status">
        Загружаем героев…
      </p>
    )
  if (!graph || !payload?.world)
    return (
      <p className="story-notice">
        {error
          ? "Герои появятся, когда восстановится загрузка мира."
          : `У «${work.title}» пока нет подготовленной галереи героев.`}
      </p>
    )
  const open = graph.nodes.filter((node) => node.unlocked)
  const selected =
    open.find((node) => node.id === selectedId) ?? open[0] ?? null
  const locked = graph.nodes.filter((node) => !node.unlocked)
  const edges = selected
    ? graph.edges.filter(
        (edge) => edge.from === selected.id || edge.to === selected.id
      )
    : []
  const selectedEdge =
    graph.edges.find((edge) => edge.id === selectedEdgeId) ?? null
  const edgeFrom = selectedEdge
    ? open.find((node) => node.id === selectedEdge.from)
    : null
  const edgeTo = selectedEdge
    ? open.find((node) => node.id === selectedEdge.to)
    : null
  const askAboutHero = work.id === "eugene-onegin" && selected && onDiscuss && (
    <button type="button" className="onegin-hero-ask" aria-haspopup="dialog"
      aria-label={`Обсудить героя с лисом — ${selected.name}`} onClick={() => onDiscuss(selected.id)}>
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="" width={48} height={48} />
      <span aria-live="polite">{selected.name}</span>
      Обсудить героя с лисом <MessageCircle size={18} aria-hidden="true" />
    </button>
  )
  return (
    <section className={largeCards ? "cast-world cast-world-gallery" : "cast-world"} aria-label="Герои и связи">
      <div className="cast-story-canvas">
        <div className="cast-caption">
          <h2>{work.id === "eugene-onegin" ? "Герои и связи" : "Лица этой истории"}</h2>
          <p>{work.id === "eugene-onegin"
            ? open.length === 1 ? "Остальные герои появятся по мере чтения." : "Выберите портрет, чтобы увидеть связи героя и обсудить его с лисом."
            : work.id === "east-of-eden" ? "Выберите портрет, чтобы узнать, с кем связан герой и что их объединяет." : "Выберите героя или связь — откроем отношения"}</p>
          {askAboutHero}
        </div>
        {open.length ? (
          <div className="cast-focus-view">
            <div className="cast-picker" aria-label="Выбрать героя">
              {open.map((node) => (
                <button
                  key={node.id}
                  onClick={() => selectCharacter(node.id)}
                  aria-pressed={selected?.id === node.id}
                  aria-label={largeCards ? `Выбрать героя: ${node.name}` : undefined}
                  aria-controls={largeCards ? `cast-detail-${work.id}` : undefined}
                >
                  <CharacterPortraitImage
                    id={node.id}
                    unlocked
                    portrait={node.portrait}
                    size={largeCards ? "hero" : "md"}
                    alt=""
                  />
                  <span>{node.name}</span>
                  {largeCards && <small className="cast-picker-role">{node.role}</small>}
                </button>
              ))}
            </div>
            {largeCards ? (
              <CastRelationGraph
                graph={graph}
                selectedId={selected?.id ?? null}
                selectedEdgeId={selectedEdgeId}
                onSelectNode={selectCharacter}
                onSelectEdge={selectEdge}
                mobileAction={askAboutHero}
                workId={work.id}
              />
            ) : null}
            {selected && (
              <div role={largeCards ? "region" : undefined} className="cast-connections" key={selected.id} ref={detailRef} id={`cast-detail-${work.id}`} tabIndex={largeCards ? -1 : undefined} aria-label={largeCards ? `Герой: ${selected.name}` : undefined}>
                <div className="cast-focus-person">
                  <CharacterPortraitImage
                    id={"focus-" + selected.id}
                    unlocked
                    portrait={selected.portrait}
                    size="hero"
                    alt={selected.name}
                    zoomable
                  />
                  <h3>{selected.name}</h3>
                  <p>{selected.role}</p>
                  {largeCards && <><p className="cast-focus-description">{selected.portrait?.description}</p><button onClick={() => onDiscuss?.(selected.id)} className="copper-button cast-focus-discuss">Обсудить с лисом <MessageCircle size={18} aria-hidden="true" /></button></>}
                  <span>Связи, открытые к вашей закладке</span>
                </div>
                <div className="cast-connection-panel">
                  {selectedEdge && edgeFrom && edgeTo ? (
                    <article className="cast-edge-detail" aria-live="polite">
                      <p className="story-eyebrow">Связь</p>
                      <h4>
                        {edgeFrom.name} <span aria-hidden="true">·</span> {edgeTo.name}
                      </h4>
                      <p className="cast-connection-description">{selectedEdge.relation}</p>
                      <div className="cast-edge-actions">
                        <button type="button" className="master-secondary" onClick={() => selectCharacter(edgeFrom.id)}>
                          Открыть: {edgeFrom.name}
                        </button>
                        <button type="button" className="master-secondary" onClick={() => selectCharacter(edgeTo.id)}>
                          Открыть: {edgeTo.name}
                        </button>
                        <button type="button" className="copper-button" onClick={() => onDiscuss?.(edgeFrom.id)}>
                          Обсудить связь <MessageCircle size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ) : null}
                  <ul
                    className="cast-connection-cards"
                    aria-label={"Связи: " + selected.name}
                  >
                    {edges.map((edge) => {
                      const from = open.find((n) => n.id === edge.from)
                      const to = open.find((n) => n.id === edge.to)
                      const other = edge.from === selected.id ? to : from
                      if (!from || !to || !other) return null
                      return (
                        <li key={edge.id}>
                          <button
                            onClick={() => (largeCards ? selectEdge(edge) : selectCharacter(other.id))}
                            aria-pressed={selectedEdgeId === edge.id}
                            aria-label={
                              largeCards
                                ? `Открыть связь: ${from.name} и ${to.name}`
                                : "Посмотреть связи: " + other.name
                            }
                          >
                            <CharacterPortraitImage
                              id={"relation-" + edge.id}
                              unlocked
                              portrait={other.portrait}
                              size="md"
                              alt=""
                            />
                            <span>
                              <strong>
                                {from.name} <span aria-hidden="true">→</span>{" "}
                                {to.name}
                              </strong>
                              <span className="cast-connection-description">
                                {edge.relation}
                              </span>
                              <small>{largeCards ? "Открыть связь" : "Посмотреть связи"}</small>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                    {!edges.length && (
                      <li className="cast-no-connections">
                        Связи этого героя ещё не открыты. Они появятся по мере
                        чтения.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="cast-empty">
            <BookInvitation />
            <h3>Герои ещё за первой страницей</h3>
            <p>Поставьте закладку — и лица этой истории начнут открываться.</p>
          </div>
        )}
        {locked.length > 0 && (
          <div
            className="cast-future"
            aria-label={`Ещё ${locked.length} героев откроются позже`}
          >
            <div>
              {locked.slice(0, 4).map((node) => (
                <span key={node.id} className="cast-future-portrait">
                  <CharacterPortraitImage
                    id={node.id}
                    unlocked={false}
                    silhouetteSrc={payload.world!.silhouetteSrc}
                    size="md"
                  />
                  <LockKeyhole size={16} aria-hidden="true" />
                </span>
              ))}
            </div>
            <p>
              Дальше по истории <span>· ещё {locked.length}</span>
            </p>
          </div>
        )}
      </div>
      {!largeCards && <aside className="cast-character-panel">
        {selected ? (
          <>
            <CharacterPortraitImage
              id={`selected-${selected.id}`}
              unlocked
              portrait={selected.portrait}
              size="hero"
              alt={selected.name}
              className="cast-selected-image"
            />
            <div className="cast-character-copy">
              <p className="story-eyebrow">Уже знакомы</p>
              <h2>{selected.name}</h2>
              <p className="cast-selected-role">{selected.role}</p>
              <span className="brass-divider" />
              <p>{selected.portrait?.description}</p>
            </div>
          </>
        ) : (
          <div className="cast-character-copy">
            <h2>У каждой встречи есть история</h2>
            <p>Лис поможет разобраться в героях, когда ты начнёшь.</p>
          </div>
        )}
        <div className="cast-fox-action">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)!} alt="" />
          <button onClick={() => onDiscuss?.(selected?.id)} className="copper-button">
            Обсудить с лисом <MessageCircle size={20} aria-hidden="true" />
          </button>
        </div>
      </aside>}
    </section>
  )
}
function BookInvitation() {
  return (
    <span className="cast-empty-symbol" aria-hidden="true">
      ✧
    </span>
  )
}
