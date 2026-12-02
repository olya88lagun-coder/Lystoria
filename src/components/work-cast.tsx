"use client"

import { useMemo, useState } from "react"
import { LockKeyhole, MessageCircle } from "lucide-react"
import { CharacterPortraitImage } from "./character-portrait"
import { buildCastGraph } from "@/lib/cast-graph"
import { mediaUrl } from "@/lib/media-url"
import { BRAND_MASCOT_SRC } from "@/lib/brand"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"

export function WorkCast({
  work,
  bookmark,
  onDiscuss,
}: {
  work: Work
  bookmark: Bookmark
  onDiscuss?: () => void
}) {
  const { ready, error, payload } = useWorkWorld()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const graph = useMemo(
    () => (payload?.world ? buildCastGraph(payload.world, bookmark) : null),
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
    open.find((node) => node.id === selectedId) ?? open[open.length - 1]
  const locked = graph.nodes.filter((node) => !node.unlocked)
  const cols = open.length <= 3 ? 3 : Math.min(4, open.length)
  const height =
    open.length <= 3 ? 500 : Math.ceil(open.length / cols) * 255 + 100
  const positions = Object.fromEntries(
    open.map((node, i) => [
      node.id,
      {
        x:
          open.length <= 3
            ? [160, 430, 700][i]
            : 120 + (i % cols) * (660 / Math.max(1, cols - 1)),
        y:
          open.length <= 3
            ? [190, 295, 170][i]
            : 150 + Math.floor(i / cols) * 255,
      },
    ])
  )
  const edges = selected
    ? graph.edges.filter(
        (edge) => edge.from === selected.id || edge.to === selected.id
      )
    : []
  return (
    <section className="cast-world" aria-label="Герои и связи">
      <div className="cast-story-canvas">
        <div className="cast-caption">
          <h2>Лица этой истории</h2>
          <p>Выбери героя — проследим его связи</p>
        </div>
        {open.length ? (
          <div
            className="cast-illustrated-board"
            style={{ aspectRatio: `900 / ${height}` }}
          >
            <svg
              viewBox={`0 0 900 ${height}`}
              className="cast-relation-lines"
              aria-hidden="true"
            >
              {graph.edges.map((edge) => {
                const from = positions[edge.from],
                  to = positions[edge.to]
                if (!from || !to) return null
                const active =
                  edge.from === selected?.id || edge.to === selected?.id
                const mx = (from.x + to.x) / 2,
                  my = (from.y + to.y) / 2 - 85
                return (
                  <g key={edge.id} opacity={active ? 1 : 0.35}>
                    <path
                      d={`M${from.x},${from.y} Q${mx},${my} ${to.x},${to.y}`}
                    />
                    <rect
                      x={mx - 87}
                      y={my + 18}
                      width={174}
                      height={28}
                      rx={14}
                    />
                    <text x={mx} y={my + 37} textAnchor="middle">
                      {edge.relation.length > 25
                        ? edge.relation.slice(0, 24) + "…"
                        : edge.relation}
                    </text>
                  </g>
                )
              })}
            </svg>
            {open.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                aria-pressed={selected?.id === node.id}
                className="cast-portrait-button"
                style={{
                  left: `${positions[node.id].x / 9}%`,
                  top: `${(positions[node.id].y / height) * 100}%`,
                }}
              >
                <CharacterPortraitImage
                  id={node.id}
                  unlocked
                  portrait={node.portrait}
                  silhouetteSrc={payload.world!.silhouetteSrc}
                  size="hero"
                  alt={node.name}
                />
                <span className="cast-name-ribbon">{node.name}</span>
                <span className="cast-role">{node.role}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="cast-empty">
            <BookInvitation />
            <h3>Герои ещё за первой страницей</h3>
            <p>Поставь закладку — и лица этой истории начнут открываться.</p>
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
      <aside className="cast-character-panel">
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
              {edges.length > 0 && (
                <ul className="cast-panel-relations">
                  {edges.map((edge) => {
                    const other = open.find(
                      (n) =>
                        n.id ===
                        (edge.from === selected.id ? edge.to : edge.from)
                    )
                    return (
                      other && (
                        <li key={edge.id}>
                          <button onClick={() => setSelectedId(other.id)}>
                            <span>{other.name}</span>
                            <small>{edge.relation}</small>
                          </button>
                        </li>
                      )
                    )
                  })}
                </ul>
              )}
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
          <img src={mediaUrl(BRAND_MASCOT_SRC)!} alt="" />
          <button onClick={onDiscuss} className="copper-button">
            Обсудить с лисом <MessageCircle size={20} aria-hidden="true" />
          </button>
        </div>
      </aside>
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
