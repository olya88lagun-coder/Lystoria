import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { CastRelationGraph } from "./cast-relation-graph"
import { buildCastGraph } from "@/lib/cast-graph"
import { getWorld } from "@/lib/worlds"

it("renders a full-bleed constellation with clickable edge labels for Onegin", () => {
  const world = getWorld("eugene-onegin")
  expect(world).toBeTruthy()
  const graph = buildCastGraph(world!, { kind: "chapter", index: 4, label: "Глава 4" }, 900)
  const html = renderToStaticMarkup(
    <CastRelationGraph
      graph={graph}
      selectedId="onegin"
      selectedEdgeId={null}
      onSelectNode={() => {}}
      onSelectEdge={() => {}}
    />
  )
  expect(html).toContain("cast-constellation")
  expect(html).toContain("cast-mobile-relations")
  expect(html).toContain("Кто с кем связан")
  expect(html).toContain("Герои и связи")
  expect(html).toContain("Онегин")
  expect(html).toContain("Татьяна")
  expect(html).toContain("разговор в саду")
  expect(html).toContain("карточки связей крупным текстом")
})
