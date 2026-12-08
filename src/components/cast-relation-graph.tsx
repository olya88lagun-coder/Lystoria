"use client"

import { CharacterPortraitNode } from "./character-portrait"
import type { CastGraph, CastGraphEdge, CastGraphNode } from "@/lib/cast-graph"
import { MASTER_PORTRAIT_STYLE } from "@/lib/portraits"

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
  const size = Math.min(graph.width, 420)
  const scale = size / graph.width

  return (
    <div className="cast-relation-graph" aria-label="Схема связей героев">
      <p className="cast-relation-graph-lead">
        Нажмите на линию — откроется смысл связи. На портрет — фокус на герое.
      </p>
      <svg
        viewBox={`0 0 ${graph.width} ${graph.height}`}
        width={size}
        height={size * scale}
        role="img"
        aria-label="Круг героев и связей"
        className="cast-relation-svg"
      >
        <circle
          cx={graph.width / 2}
          cy={graph.height / 2}
          r={Math.min(graph.width, graph.height) * 0.36}
          fill="none"
          stroke="#c9b18a55"
          strokeWidth={1.5}
          strokeDasharray="4 6"
        />
        {graph.edges.map((edge) => {
          const from = byId.get(edge.from)
          const to = byId.get(edge.to)
          if (!from?.unlocked || !to?.unlocked) return null
          const active = selectedEdgeId === edge.id
          const linked =
            selectedId === edge.from || selectedId === edge.to || active
          return (
            <g key={edge.id}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={active ? "#8d5e2b" : linked ? "#b8894a" : "#a58c5e88"}
                strokeWidth={active ? 4 : linked ? 3 : 2}
                strokeLinecap="round"
              />
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="transparent"
                strokeWidth={18}
                className="cast-relation-hit"
                role="button"
                tabIndex={0}
                aria-label={`Связь: ${from.name} и ${to.name}. ${edge.relation}`}
                onClick={() => onSelectEdge(edge)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    onSelectEdge(edge)
                  }
                }}
              />
            </g>
          )
        })}
        {openNodes.map((node) => (
          <GraphNode
            key={node.id}
            node={node}
            active={selectedId === node.id}
            linked={
              Boolean(selectedEdgeId) &&
              graph.edges.some(
                (edge) =>
                  edge.id === selectedEdgeId &&
                  (edge.from === node.id || edge.to === node.id)
              )
            }
            onSelect={() => onSelectNode(node.id)}
          />
        ))}
      </svg>
    </div>
  )
}

function GraphNode({
  node,
  active,
  linked,
  onSelect,
}: {
  node: CastGraphNode
  active: boolean
  linked: boolean
  onSelect: () => void
}) {
  return (
    <g
      transform={`translate(${node.x},${node.y})`}
      className="cast-relation-node"
      role="button"
      tabIndex={0}
      aria-label={`Герой: ${node.name}`}
      aria-pressed={active}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onSelect()
        }
      }}
    >
      <CharacterPortraitNode
        id={`graph-${node.id}`}
        unlocked
        portrait={node.portrait}
        style={MASTER_PORTRAIT_STYLE}
        active={active}
        linked={linked}
      />
      <text
        y={42}
        textAnchor="middle"
        className="cast-relation-label"
        fill="#3d3226"
        fontSize={14}
        fontFamily="var(--font-display), Georgia, serif"
      >
        {node.shortLabel}
      </text>
    </g>
  )
}
