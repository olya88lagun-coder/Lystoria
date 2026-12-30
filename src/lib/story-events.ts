const counter = 114920387

export type StoryEvent =
  | "pick_start" | "pick_shown" | "pick_open" | "pick_next"
  | "demo_answer" | "catalog_preview" | "work_add" | "catalog_open" | "catalog_add" | "catalog_empty" | "story_resume"
  | "chapter_saved" | "fox_open" | "letter_sealed" | "letter_opened" | "duo_start" | "duo_reveal" | "duo_finish"
  | "duo_intro" | "duo_trial_result" | "club_open" | "club_finish" | "club_print"
  | "duo_trial" | "duo_offer" | "duo_checkout" | "duo_card"

// Deliberately accepts no query, note, answer or user data.
export function trackStory(event: StoryEvent) {
  if (typeof window === "undefined" || !isPublicPage(window.location.pathname)) return
  try { window.ym?.(counter, "reachGoal", "lystoria_" + event) } catch { /* optional analytics */ }
}

export function isPublicPage(path: string) {
  return !["/api", "/room", "/diary", "/stats", "/journeys", "/plans", "/words"].some(
    root => path === root || path.startsWith(root + "/")
  )
}

export { counter as STORY_COUNTER }
