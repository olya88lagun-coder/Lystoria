import "server-only"
import type { AnnaFocus } from "../anna-focus-types"
import { annaFocusParts1to2 } from "./anna-focus-i-ii"
import { annaFocusParts3to4 } from "./anna-focus-iii-iv"
import { annaFocusParts5to6 } from "./anna-focus-v-vi"
import { annaFocusParts7to8 } from "./anna-focus-vii-viii"
import { annaLines } from "./anna-lines"
import { annaPlates } from "./anna-plates"

const focus = [...annaFocusParts1to2, ...annaFocusParts3to4, ...annaFocusParts5to6, ...annaFocusParts7to8]

export function openAnnaFocus(chapter: number): AnnaFocus[] {
  return focus.filter(entry => entry.chapter <= chapter).map(entry => ({
    ...entry,
    line: annaLines[entry.chapter],
    image: annaPlates[entry.chapter],
  }))
}
