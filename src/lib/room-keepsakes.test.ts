import { describe, expect, it } from "vitest"
import { normalizeAppState } from "./storage"
import { changeLetter, letterStage, placeSouvenir, roomMemories } from "./room-keepsakes"
import { chapters } from "./reading-progress"
import { editNote, noteHref, restoreNote, trashNote } from "./notes"
import { works, getWork } from "./works"

const id = "eugene-onegin"
const book = getWork(id)!
const mark = (index: number) => ({ kind: "chapter" as const, index, label: "Глава " + index })
const now = "2026-12-30T03:00:00Z"
const earlier = "2026-12-24T12:00:00Z"
const original = { id: "1", text: "У пруда", workId: id, bookmark: mark(2), createdAt: earlier }
const state = normalizeAppState({
  notes: [original, { ...original, id: "2", workId: "the-prestige", createdAt: now }],
  progress: { [id]: { bookmark: mark(3), status: "in_progress", lastActiveAt: earlier } },
})
const reload = (data: unknown) => normalizeAppState(JSON.parse(JSON.stringify(data)))

describe("desk and album", () => {
  it("pins a reference to the chosen entry without touching the bookmark or duplicating a note", () => {
    const first = placeSouvenir(state, "2", { kind: "ticket", placedAt: earlier })!
    const next = reload(placeSouvenir(first, "1", { kind: "lantern", placedAt: now }))
    expect(next.notes).toHaveLength(2)
    expect(next.progress).toEqual(state.progress)
    expect(roomMemories(next.notes, true).map(n => n.id)).toEqual(["1", "2"])
    expect(roomMemories(next.notes).map(n => n.id)).toEqual(["2", "1"])
    expect(noteHref(next.notes[0])).toBe("/work/eugene-onegin?tab=records#note-1")
    expect(noteHref(next.notes[1])).toBe("/work/the-prestige?tab=diary#note-2")
    expect(state.notes[0].souvenir).toBeUndefined()
    expect(next.notes.map(note => note.text)).toEqual(state.notes.map(note => note.text))
  })

  it("follows edits, trash, restoration, replacement and removal", () => {
    const pinned = placeSouvenir(state, "1", { kind: "watch", placedAt: now })!
    const notes = trashNote(editNote(pinned.notes, "1", "Новый текст", now), "1", now)
    expect(roomMemories(notes, true)).toHaveLength(0)
    expect(roomMemories(notes)).toHaveLength(1)
    expect(placeSouvenir({ ...state, notes }, "1", undefined)).toBeUndefined()
    const restored = restoreNote(reload({ notes }).notes, "1")
    expect(roomMemories(restored, true)[0]).toMatchObject({ text: "Новый текст", souvenir: { kind: "watch" } })
    const swapped = placeSouvenir({ ...state, notes: restored }, "1", { kind: "rose", placedAt: now })!
    expect(roomMemories(swapped.notes, true)[0].souvenir?.kind).toBe("rose")
    const cleared = reload(placeSouvenir(swapped, "1", undefined))
    expect(roomMemories(cleared.notes, true)).toEqual([])
    expect(cleared.notes[0].text).toBe("Новый текст")
    expect(reload({ notes: [{ ...original, souvenir: { kind: "unknown", placedAt: now } }] }).notes[0].souvenir).toBeUndefined()
  })
})

describe("letters from the room", () => {
  it("uses the actual chapter in every book, even after moving the bookmark back", () => {
    for (const work of works) {
      if (work.kind !== "book") {
        expect(letterStage(work)).toBe("unavailable")
        continue
      }
      const saved = { ...state.progress[id], workId: work.id }
      const reading = { ...state, progress: { [work.id]: saved } }
      const sealed = reload(changeLetter(reading, work, { type: "seal", text: "  Догадка  " }))
      const progress = sealed.progress[work.id]
      expect(progress.letter).toEqual({ chapter: 3, text: "Догадка" })
      expect(progress.lastActiveAt).toBe(earlier)
      expect(letterStage(work, progress)).toBe("sealed")
      expect(changeLetter(sealed, work, { type: "seal", text: "Другое" })).toBeUndefined()
      expect(changeLetter(sealed, work, { type: "reply", text: "Рано" })).toBeUndefined()
      const end = { ...progress, bookmark: mark(chapters[work.id]) }
      expect(letterStage(work, end)).toBe("ready")
      const answered = reload(changeLetter({ ...sealed, progress: { [work.id]: end } }, work, { type: "reply", text: "Ответ" }))
      expect(answered.progress[work.id].letter).toEqual({ ...progress.letter, reply: "Ответ" })
      expect(letterStage(work, { ...answered.progress[work.id], bookmark: mark(2) })).toBe("sealed")
      expect(changeLetter(answered, work, { type: "remove" })?.progress[work.id].letter).toBeUndefined()
    }
  })

  it("keeps old envelopes and rejects invalid drafts without changing progress", () => {
    const letter = { chapter: 2, text: "До финала" }
    expect(reload({ progress: { [id]: { letter: { ...letter, reply: "x".repeat(1201) } } } }).progress[id].letter).toEqual(letter)
    for (const text of [" ", "x".repeat(1201)]) expect(changeLetter(state, book, { type: "seal", text })).toBeUndefined()
    expect(letterStage(book, { ...state.progress[id], bookmark: mark(0) })).toBe("unstarted")
    expect(letterStage(book, { ...state.progress[id], bookmark: mark(8) })).toBe("finished")
    expect(state.progress[id].letter).toBeUndefined()
  })
})
