import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { IllustratedCharacterCard } from "./illustrated-character-card"
import { IllustratedPlaceCard } from "./illustrated-place-card"

it("character card exposes enlarge affordance on portrait", () => {
  const html = renderToStaticMarkup(
    <IllustratedCharacterCard
      name="Марк Скаут"
      role="MDR"
      imageSrc="/portraits/severance/mark.jpg"
      onDiscuss={() => {}}
    />
  )
  expect(html).toContain("Увеличить")
  expect(html).toContain("Обсудить героя")
  expect(html).toContain("Марк Скаут")
})

it("place card exposes enlarge affordance on still", () => {
  const html = renderToStaticMarkup(
    <IllustratedPlaceCard
      name="Этаж MDR"
      note="Офис"
      imageSrc="/places/severance/mdr-floor.jpg"
      onDiscuss={() => {}}
    />
  )
  expect(html).toContain("Увеличить")
  expect(html).toContain("Обсудить место")
  expect(html).toContain("Этаж MDR")
})
