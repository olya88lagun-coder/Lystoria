import { expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { TatianaLetter } from "./tatiana-letter"
import { eugeneOneginEducation } from "@/lib/worlds/eugene-onegin-education"

it("renders a sealed Tatiana letter with public-domain opening line available after open markup", () => {
  const artifact = eugeneOneginEducation.letterArtifact!
  const html = renderToStaticMarkup(<TatianaLetter artifact={artifact} />)
  expect(html).toContain("tatiana-letter")
  expect(html).toContain("Открыть письмо")
  expect(html).toContain("Письмо Татьяны")
  expect(artifact.lines[0]).toContain("Я к вам пишу")
})
