"use client"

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

export function CastRelationGraph({
  graph,
  selectedId,
  selectedEdgeId,
  onSelectNode,
  onSelectEdge,
}: {
  graph: CastGraph
  selectedId: string | null
  selectedEdgeId: string | null
  onSelectNode: (id: string) => void
  onSelectEdge: (edge: CastGraphEdge) => void
}) {
  const openNodes = graph.nodes.filter((node) => node.unlocked)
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

  return (
    <section className="cast-constellation" aria-label="Схема связей героев">
      <header className="cast-constellation-header">
        <p className="cast-constellation-eyebrow">Круг героев</p>
        <h3>Кто с кем связан</h3>
        <p>
          Нажмите портрет — фокус на герое. Нажмите линию или подпись на ней — смысл связи.
        </p>
      </header>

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
              active ||
              selectedId === edge.from ||
              selectedId === edge.to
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

        {openEdges.map((edge) => {
          const from = byId.get(edge.from)!
          const to = byId.get(edge.to)!
          const mid = edgeMid(from, to)
          const active = selectedEdgeId === edge.id
          const linked =
            active || selectedId === edge.from || selectedId === edge.to
          const faded = dimmed && !linked
          const dense = openNodes.length > 8
          const showLabel = !dense || linked || active
          return (
            <button
              key={`chip-${edge.id}`}
              type="button"
              className={[
                "cast-edge-chip",
                active ? "is-active" : "",
                linked ? "is-linked" : "",
                faded ? "is-faded" : "",
                showLabel ? "" : "is-dot",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                left: `${(mid.x / graph.width) * 100}%`,
                top: `${(mid.y / graph.height) * 100}%`,
              }}
              aria-pressed={active}
              aria-label={`Связь: ${from.name} и ${to.name}. ${edge.relation}`}
              onClick={() => onSelectEdge(edge)}
            >
              {showLabel ? <span>{edge.relation}</span> : <span className="sr-only">{edge.relation}</span>}
            </button>
          )
        })}

        {openNodes.map((node) => {
          const active = selectedId === node.id
          const linked = focusIds.has(node.id)
          const faded = dimmed && !linked
          const src =
            mediaUrl(node.portrait?.imageSrc) ?? node.portrait?.imageSrc ?? ""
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
        <p className="cast-constellation-caption" aria-live="polite">
          <span>Сейчас открыта связь</span>
          <strong>
            {byId.get(selectedEdge.from)?.name} · {byId.get(selectedEdge.to)?.name}
          </strong>
          <em>{selectedEdge.relation}</em>
        </p>
      ) : (
        <p className="cast-constellation-caption cast-constellation-caption-hint">
          Подписи на линиях можно нажимать — так удобнее на телефоне.
        </p>
      )}
    </section>
  )
}
