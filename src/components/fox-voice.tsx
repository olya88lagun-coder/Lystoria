"use client"

import type { FoxPose } from "@/lib/fox-welcome"

export function FoxVoice({ pose, label, line }: { pose: FoxPose; label: string; line: string }) {
  return <div className="fox-voice">
    <span className="fox-portrait" data-pose={pose} aria-hidden="true" />
    <div>
      <p className="fox-cue">{label}</p>
      <p className="fox-speech">{line}</p>
    </div>
  </div>
}
