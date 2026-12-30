import { lessonHref } from "./story-links"

// Outgoing links are built from public destinations only, never from a reader's URL.
const invitations = {
  onegin_lesson: {
    path: lessonHref("eugene-onegin"),
    label: "Скопировать ссылку на урок",
  },
  onegin_club: {
    path: "/together/onegin",
    label: "Скопировать ссылку на встречу",
  },
  prestige_trial: {
    path: "/together",
    label: "Скопировать ссылку на пробный раунд",
  },
} as const

export type Invitation = keyof typeof invitations

export function readingInvitation(destination: Invitation) {
  const { path, label } = invitations[destination]
  const url = new URL(path, "https://lystoria.ru")
  url.search = new URLSearchParams({
    utm_source: "reader", utm_medium: "share",
    utm_campaign: "lystoria_invite", utm_content: destination,
  }).toString()
  return { label, href: url.href }
}
