import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { OneginStanzaScroll } from "./onegin-stanza-scroll"
import { eugeneOneginEducation } from "@/lib/worlds/eugene-onegin-education"

it("renders fourteen Onegin stanza lines for scroll reveal", () => {
  const reveal = eugeneOneginEducation.stanzaLesson!.reveal!
  const html = renderToStaticMarkup(
    <OneginStanzaScroll label={reveal.label} lines={reveal.lines} note={reveal.note} />
  )
  expect(html).toContain("onegin-stanza-scroll")
  expect(html).toContain("Мой дядя самых честных правил")
  expect(reveal.lines).toHaveLength(14)
})
