"use client"

import { useEffect, useRef } from "react"
import { mediaUrl } from "@/lib/media-url"
import type { CastGraph, CastGraphEdge, CastGraphNode } from "@/lib/cast-graph"

function nodeSize(count: number) {
  if (count <= 4) return 118
  if (count <= 8) return 92
  if (count <= 12) return 72
  return 58
}

function edgeMid(from: CastGraphNode, to: CastGraphNode) {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
}

function portraitSrc(node: CastGraphNode) {
  return mediaUrl(node.portrait?.imageSrc) ?? node.portrait?.imageSrc ?? ""
}

export function CastRelationGraph({
  graph,
  selectedId,
  selectedEdgeId,
  onSelectNode,
  onSelectEdge,
  mobileAction,
  workId,
}: {
  graph: CastGraph
  selectedId: string | null
  selectedEdgeId: string | null
  onSelectNode: (id: string) => void
  onSelectEdge: (edge: CastGraphEdge) => void
  mobileAction?: React.ReactNode
  workId?: string
}) {
  const eden = workId === "east-of-eden"
  const openNodes = graph.nodes.filter((node) => node.unlocked)
  const mobileDetailRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!selectedEdgeId || !mobileDetailRef.current) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    mobileDetailRef.current.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    })
    // Extra nudge so both action buttons clear the sticky bottom nav.
    const navClearance = 88
    const rect = mobileDetailRef.current.getBoundingClientRect()
    const overflow = rect.bottom - (window.innerHeight - navClearance)
    if (overflow > 0) {
      window.scrollBy({ top: overflow + 8, behavior: reduce ? "auto" : "smooth" })
    }
  }, [selectedEdgeId])
  if (openNodes.length < 2) return null

  const byId = new Map(graph.nodes.map((node) => [node.id, node]))
  const openEdges = graph.edges.filter((edge) => {
    const from = byId.get(edge.from)
    const to = byId.get(edge.to)
    return Boolean(from?.unlocked && to?.unlocked)
  })
  const portraitPx = nodeSize(openNodes.length)
  const selectedEdge = openEdges.find((edge) => edge.id === selectedEdgeId) ?? null
  const focusIds = new Set<string>()
  if (selectedEdge) {
    focusIds.add(selectedEdge.from)
    focusIds.add(selectedEdge.to)
  } else if (selectedId) {
    focusIds.add(selectedId)
    for (const edge of openEdges) {
      if (edge.from === selectedId || edge.to === selectedId) {
        focusIds.add(edge.from)
        focusIds.add(edge.to)
      }
    }
  }
  const dimmed = focusIds.size > 0
  const mobileEdges = selectedId
    ? openEdges.filter((edge) => edge.from === selectedId || edge.to === selectedId)
    : openEdges
  const selectedNode = selectedId ? byId.get(selectedId) : null

  return (
    <section className="cast-constellation" aria-label="Схема связей героев">
      <header className="cast-constellation-header">
        <p className="cast-constellation-eyebrow cast-constellation-eyebrow-desktop">Круг героев</p>
        <p className="cast-constellation-eyebrow cast-constellation-eyebrow-mobile">Герои и связи</p>
        <h3>Кто с кем связан</h3>
        <p className="cast-constellation-lead-desktop">
          Нажмите портрет — фокус на герое. Нажмите линию или подпись на ней — смысл связи.
        </p>
        <p className="cast-constellation-lead-mobile">
          {eden ? "Листайте портреты и выберите героя. Ниже вы увидите, с кем он связан." : "Выберите героя в ленте — ниже карточки связей крупным текстом."}
        </p>
      </header>

      {/* Mobile-first readable relations */}
      <div className="cast-mobile-relations">
        <div className="cast-mobile-strip" role="tablist" aria-label="Герои">
          {openNodes.map((node) => {
            const src = portraitSrc(node)
            const active = selectedId === node.id
            return (
              <button
                key={`m-${node.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? "is-active" : undefined}
                onClick={() => onSelectNode(node.id)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {src ? <img src={src} alt="" draggable={false} /> : <span className="cast-constellation-fallback" />}
                <strong>{node.name}</strong>
              </button>
            )
          })}
        </div>

        {selectedNode ? (
          <p className="cast-mobile-focus">
            {!eden && "Сейчас: "}<strong>{selectedNode.name}</strong>
            {selectedNode.role ? <span>{eden ? <br /> : " — "}{selectedNode.role}</span> : null}
          </p>
        ) : (
          <p className="cast-mobile-focus">Выберите героя выше, чтобы увидеть его связи.</p>
        )}

        {mobileAction}
        <ul className="cast-mobile-edge-list" aria-label="Связи выбранного героя">
          {mobileEdges.map((edge) => {
            const from = byId.get(edge.from)!
            const to = byId.get(edge.to)!
            const active = selectedEdgeId === edge.id
            return (
              <li key={`m-edge-${edge.id}`}>
                <button
                  type="button"
                  className={active ? "is-active" : undefined}
                  aria-pressed={active}
                  onClick={() => onSelectEdge(edge)}
                >
                  <span className="cast-mobile-edge-pair">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={portraitSrc(from)} alt="" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={portraitSrc(to)} alt="" />
                  </span>
                  <span className="cast-mobile-edge-copy">
                    <strong>
                      {from.name} <span aria-hidden="true">·</span> {to.name}
                    </strong>
                    <span className="cast-mobile-edge-relation">{edge.relation}</span>
                  </span>
                </button>
                {active ? (
                  <div
                    className="cast-mobile-edge-detail"
                    aria-live="polite"
                    ref={mobileDetailRef}
                  >
                    <p className="story-eyebrow">Связь</p>
                    <p className="cast-mobile-edge-relation">{edge.relation}</p>
                    <div className="cast-mobile-edge-detail-actions">
                      <button
                        type="button"
                        className="master-secondary"
                        aria-label={`Открыть: ${from.name}`}
                        onClick={() => onSelectNode(from.id)}
                      >
                        {from.shortLabel}
                      </button>
                      <button
                        type="button"
                        className="master-secondary"
                        aria-label={`Открыть: ${to.name}`}
                        onClick={() => onSelectNode(to.id)}
                      >
                        {to.shortLabel}
                      </button>
                    </div>
                  </div>
                ) : null}
              </li>
            )
          })}
          {!mobileEdges.length ? (
            <li className="cast-mobile-empty">Связи этого героя ещё не открыты до вашей главы.</li>
          ) : null}
        </ul>
      </div>

      {/* Desktop constellation */}
      <div
        className="cast-constellation-stage"
        style={{ ["--cast-node" as string]: `${portraitPx}px` }}
      >
        <div className="cast-constellation-glow" aria-hidden="true" />
        <svg
          className="cast-constellation-edges"
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cast-edge-active" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c4893a" />
              <stop offset="100%" stopColor="#8d5e2b" />
            </linearGradient>
          </defs>
          <circle
            className="cast-constellation-ring"
            cx={graph.width / 2}
            cy={graph.height / 2}
            r={Math.min(graph.width, graph.height) * 0.36}
          />
          {openEdges.map((edge) => {
            const from = byId.get(edge.from)!
            const to = byId.get(edge.to)!
            const active = selectedEdgeId === edge.id
            const linked =
              active || selectedId === edge.from || selectedId === edge.to
            const faded = dimmed && !linked
            return (
              <g key={edge.id} className={faded ? "is-faded" : undefined}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  className={
                    active
                      ? "cast-edge-line is-active"
                      : linked
                        ? "cast-edge-line is-linked"
                        : "cast-edge-line"
                  }
                />
              </g>
            )
          })}
        </svg>

        {(() => {
          type Chip = {
            edge: (typeof openEdges)[number]
            from: (typeof openNodes)[number]
            to: (typeof openNodes)[number]
            x: number
            y: number
            nx: number
            ny: number
            active: boolean
            linked: boolean
            faded: boolean
            showLabel: boolean
          }
          const pairCounts = new Map<string, number>()
          const pairSeen = new Map<string, number>()
          for (const edge of openEdges) {
            const key = [edge.from, edge.to].sort().join(":")
            pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1)
          }
          const chips: Chip[] = openEdges.map((edge) => {
            const from = byId.get(edge.from)!
            const to = byId.get(edge.to)!
            // Stable orientation so swapped from/to edges do not collapse to one point.
            const a = edge.from < edge.to ? from : to
            const b = edge.from < edge.to ? to : from
            const dx = b.x - a.x
            const dy = b.y - a.y
            const length = Math.hypot(dx, dy) || 1
            const key = [edge.from, edge.to].sort().join(":")
            const total = pairCounts.get(key) ?? 1
            const index = pairSeen.get(key) ?? 0
            pairSeen.set(key, index + 1)
            // Multiple relations for one pair: place along the chord, not on one mid-point.
            const t = total === 1 ? 0.5 : (index + 1) / (total + 1)
            const alongX = a.x + dx * t
            const alongY = a.y + dy * t
            const side = total === 1 ? 0 : (index - (total - 1) / 2) * 64
            const nx = -dy / length
            const ny = dx / length
            // Pull labels toward the circle center so they clear portrait disks.
            const cx = graph.width / 2
            const cy = graph.height / 2
            const inward = total > 1 ? 0.28 : 0.16
            const x = alongX + nx * side + (cx - alongX) * inward
            const y = alongY + ny * side + (cy - alongY) * inward
            const active = selectedEdgeId === edge.id
            const linked =
              active || selectedId === edge.from || selectedId === edge.to
            const faded = dimmed && !linked
            // With a focused hero, keep only their edge labels — others become dots.
            const showLabel = !dimmed || linked || active
            return {
              edge,
              from,
              to,
              x,
              y,
              nx,
              ny,
              active,
              linked,
              faded,
              showLabel,
            }
          })
          // Nudge remaining near-misses apart.
          for (let pass = 0; pass < 6; pass++) {
            for (let i = 0; i < chips.length; i++) {
              for (let j = i + 1; j < chips.length; j++) {
                const left = chips[i]
                const right = chips[j]
                if (!left.showLabel || !right.showLabel) continue
                const dx = right.x - left.x
                const dy = right.y - left.y
                const dist = Math.hypot(dx, dy)
                const minDist = 96
                if (dist >= minDist) continue
                if (dist < 0.001) {
                  left.x -= left.nx * 40
                  left.y -= left.ny * 40
                  right.x += right.nx * 40
                  right.y += right.ny * 40
                  continue
                }
                const push = (minDist - dist) / 2
                const ux = dx / dist
                const uy = dy / dist
                left.x -= ux * push
                left.y -= uy * push
                right.x += ux * push
                right.y += uy * push
              }
            }
          }
          return chips.map((chip) => (
            <button
              key={`chip-${chip.edge.id}`}
              type="button"
              className={[
                "cast-edge-chip",
                chip.active ? "is-active" : "",
                chip.linked ? "is-linked" : "",
                chip.faded ? "is-faded" : "",
                chip.showLabel ? "" : "is-dot",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                left: `${(chip.x / graph.width) * 100}%`,
                top: `${(chip.y / graph.height) * 100}%`,
              }}
              aria-pressed={chip.active}
              aria-label={`Связь: ${chip.from.name} и ${chip.to.name}. ${chip.edge.relation}`}
              onClick={() => onSelectEdge(chip.edge)}
            >
              {chip.showLabel ? (
                <span>{chip.edge.relation}</span>
              ) : (
                <span className="sr-only">{chip.edge.relation}</span>
              )}
            </button>
          ))
        })()}

        {openNodes.map((node) => {
          const active = selectedId === node.id
          const linked = focusIds.has(node.id)
          const faded = dimmed && !linked
          const src = portraitSrc(node)
          return (
            <button
              key={node.id}
              type="button"
              className={
                active
                  ? "cast-constellation-node is-active"
                  : linked
                    ? "cast-constellation-node is-linked"
                    : faded
                      ? "cast-constellation-node is-faded"
                      : "cast-constellation-node"
              }
              style={{
                left: `${(node.x / graph.width) * 100}%`,
                top: `${(node.y / graph.height) * 100}%`,
              }}
              aria-pressed={active}
              aria-label={`Герой: ${node.name}`}
              onClick={() => onSelectNode(node.id)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {src ? (
                <img src={src} alt="" draggable={false} />
              ) : (
                <span className="cast-constellation-fallback" aria-hidden="true" />
              )}
              <strong>{node.shortLabel}</strong>
            </button>
          )
        })}
      </div>

      {selectedEdge ? (
        <p className="cast-constellation-caption cast-constellation-caption-desktop" aria-live="polite">
          <span>Сейчас открыта связь</span>
          <strong>
            {byId.get(selectedEdge.from)?.name} · {byId.get(selectedEdge.to)?.name}
          </strong>
          <em>{selectedEdge.relation}</em>
        </p>
      ) : (
        <p className="cast-constellation-caption cast-constellation-caption-hint cast-constellation-caption-desktop">
          Подписи на линиях можно нажимать.
        </p>
      )}
    </section>
  )
}
