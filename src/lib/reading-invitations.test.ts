import { expect, it } from "vitest"
import { readingInvitation } from "./reading-invitations"

it.each([
  ["onegin_lesson", "/catalog/books/school/eugene-onegin"],
  ["onegin_club", "/together/onegin"],
  ["prestige_trial", "/together"],
] as const)("only copies a public %s link with fixed attribution", (id, path) => {
  const { href, label } = readingInvitation(id)
  expect(label).toContain("Скопировать ссылку")
  expect(href).toBe(`https://lystoria.ru${path}?utm_source=reader&utm_medium=share&utm_campaign=lystoria_invite&utm_content=${id}`)
})
