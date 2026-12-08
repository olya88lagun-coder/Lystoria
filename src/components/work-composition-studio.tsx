"use client"

import { useState } from "react"
import type { ClassicEducation } from "@/lib/classic-education"

export function WorkCompositionStudio({
  education,
  onUseDraft,
}: {
  education: ClassicEducation
  onUseDraft: (text: string) => void
}) {
  const prompts = education.compositionStudio.prompts
  const [selectedId, setSelectedId] = useState(prompts[0]?.id ?? "")
  const selected =
    prompts.find((prompt) => prompt.id === selectedId) ?? prompts[0]

  if (!selected) return null

  return (
    <section className="space-y-3 rounded-[1.35rem] border border-[#8d6a45]/45 bg-[#fff5df] px-4 py-4">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[#8d5e2b]">
          Мастерская сочинений
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#4a3b28]">
          {education.compositionStudio.intro}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt.id}
            type="button"
            aria-pressed={selected.id === prompt.id}
            onClick={() => setSelectedId(prompt.id)}
            className={
              selected.id === prompt.id
                ? "rounded-full border border-[#8d5e2b] bg-[#ead3a6] px-3 py-1.5 text-xs text-[#6b4420]"
                : "rounded-full border border-[#8d6a45]/45 bg-[#fff5df] px-3 py-1.5 text-xs text-[#1f2a22]"
            }
          >
            {prompt.title}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <h4 className="font-[family-name:var(--font-display)] text-lg text-[#1f2a22]">
          {selected.schoolQuestion}
        </h4>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-[#4a3b28]">
          {selected.scaffold.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <button
          type="button"
          className="mt-2 rounded-full border border-[#aa9066] bg-[#ead3a6] px-3 py-1.5 text-xs text-[#1f2a22] hover:border-[#8d5e2b]"
          onClick={() =>
            onUseDraft(
              [
                selected.schoolQuestion,
                "",
                ...selected.scaffold.map((step, i) => `${i + 1}. ${step}`),
                "",
                "Мой черновик:",
              ].join("\n")
            )
          }
        >
          Вставить каркас в заметку
        </button>
      </div>
    </section>
  )
}
