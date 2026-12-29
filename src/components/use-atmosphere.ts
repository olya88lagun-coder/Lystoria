"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { playSoundscape } from "@/lib/room-rain"
import type { Sound } from "@/lib/story-atmosphere"

const motionKey = "lystoria-motion-v1"

// Mount one per scene. Only the visual preference survives a change of story.
export function useAtmosphere() {
  const [motion, setMotion] = useState(false)
  const [visible, setVisible] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const sound = useRef<{ stop: () => void } | null>(null)
  const stop = useCallback(() => {
    sound.current?.stop()
    sound.current = null
    setPlaying(false)
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    const preference = () => {
      let paused = false
      try { paused = localStorage.getItem(motionKey) === "off" } catch { /* storage is optional */ }
      setMotion(!paused && !reduced?.matches)
    }
    function visibility() {
      setVisible(!document.hidden)
      if (document.hidden) stop()
    }
    preference()
    visibility()
    reduced?.addEventListener("change", preference)
    document.addEventListener("visibilitychange", visibility)
    window.addEventListener("pagehide", stop)
    return () => {
      reduced?.removeEventListener("change", preference)
      document.removeEventListener("visibilitychange", visibility)
      window.removeEventListener("pagehide", stop)
      sound.current?.stop()
      sound.current = null
    }
  }, [stop])

  function toggleMotion() {
    setMotion(!motion)
    try { localStorage.setItem(motionKey, motion ? "off" : "on") } catch { /* session only */ }
  }

  async function toggleSound(kind: Sound = "rain", pace = 1) {
    if (sound.current) return stop()
    setAudioError(false)
    const current = { stop: () => {} }
    sound.current = current
    try {
      const context = new AudioContext()
      current.stop = () => { if (context.state !== "closed") void context.close().catch(() => {}) }
      setPlaying(true)
      await context.resume()
      if (sound.current !== current) return
      current.stop = playSoundscape(context, kind, pace)
    } catch {
      if (sound.current !== current) return
      stop()
      setAudioError(true)
    }
  }
  return { moving: motion && visible, motion, toggleMotion, playing, audioError, toggleSound }
}
