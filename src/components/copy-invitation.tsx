"use client"

import { useState } from "react"
import { Link2 } from "lucide-react"
import { readingInvitation, type Invitation } from "@/lib/reading-invitations"
import "./copy-invitation.css"

export function CopyInvitation({ destination }: { destination: Invitation }) {
  const { label, href } = readingInvitation(destination)
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle")

  async function copy() {
    try {
      await navigator.clipboard.writeText(href)
      setStatus("copied")
    } catch {
      setStatus("manual")
    }
  }

  return <div className="story-invite">
    <button type="button" onClick={copy}>
      <Link2 size={17} aria-hidden />
      {label}
    </button>
    <span role="status">
      {status === "copied" && "Ссылка скопирована."}
      {status === "manual" && "Выделите и скопируйте ссылку вручную."}
    </span>
    {status === "manual" && <input readOnly type="text" value={href}
      aria-label={label} onFocus={event => event.currentTarget.select()} />}
  </div>
}
