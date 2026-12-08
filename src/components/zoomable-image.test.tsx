import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { ZoomableImage } from "./zoomable-image"

it("renders a button that exposes enlarge affordance", () => {
  const html = renderToStaticMarkup(
    <ZoomableImage src="/portraits/eugene-onegin/onegin.webp" alt="Онегин" />
  )
  expect(html).toContain('aria-label="Онегин"')
  expect(html).toContain("Увеличить")
  expect(html).toContain("/portraits/eugene-onegin/onegin.webp")
})
