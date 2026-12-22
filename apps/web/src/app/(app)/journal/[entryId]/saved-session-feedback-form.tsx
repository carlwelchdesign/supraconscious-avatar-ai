"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { FOUNDER_FEEDBACK_NOTE_TEMPLATES } from "@inner-avatar/ai/founder-feedback-notes"
import {
  readInitialSavedSessionFeedbackType,
  SAVED_SESSION_FEEDBACK_TYPES,
  type SavedSessionFeedbackType,
} from "@/lib/saved-session-feedback"

type FeedbackAction = (formData: FormData) => void | Promise<void>

type Props = {
  action: FeedbackAction
  councilSessionId: string
  founderCalibrationMode: boolean
  labels: {
    save: string
    saving: string
    chooseBeforeSaving: string
    founderHelp: string
    founderPlaceholder: string
    standardPlaceholder: string
    feedbackTypes: Record<string, string>
  }
}

export function SavedSessionFeedbackForm({ action, councilSessionId, founderCalibrationMode, labels }: Props) {
  const [note, setNote] = useState("")
  const [feedbackType, setFeedbackType] = useState<SavedSessionFeedbackType | "">(
    readInitialSavedSessionFeedbackType(founderCalibrationMode),
  )
  const canSubmit = Boolean(feedbackType)

  const applyTemplate = (template: string) => {
    setNote((current) => (current.trim() ? `${current.trim()}\n${template}` : template).slice(0, 500))
  }

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="councilSessionId" value={councilSessionId} />
      <input type="hidden" name="feedbackType" value={feedbackType} />
      <div className="flex flex-wrap gap-2">
        {SAVED_SESSION_FEEDBACK_TYPES.map(([value, fallbackLabel]) => (
          <button
            key={value}
            type="button"
            aria-pressed={feedbackType === value}
            onClick={() => setFeedbackType(value)}
            className="min-h-11 rounded-full border px-3 py-1.5 text-sm font-medium transition hover:bg-[rgba(43,27,53,0.04)]"
            style={{
              borderColor: feedbackType === value ? "rgba(184,137,90,0.42)" : "rgba(43,27,53,0.08)",
              background: feedbackType === value ? "rgba(184,137,90,0.1)" : "transparent",
              color: feedbackType === value ? "var(--primary)" : "var(--plum-soft)",
            }}
          >
            {labels.feedbackTypes[value] ?? fallbackLabel}
          </button>
        ))}
      </div>
      <textarea
        name="note"
        aria-label={founderCalibrationMode ? labels.founderPlaceholder : labels.standardPlaceholder}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={500}
        placeholder={founderCalibrationMode ? labels.founderPlaceholder : labels.standardPlaceholder}
        className="w-full min-h-[86px] resize-none rounded-xl border bg-transparent px-3 py-2 text-base font-light leading-relaxed text-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] placeholder:text-[var(--plum-soft)]"
        style={{ borderColor: "rgba(43,27,53,0.08)" }}
      />
      {founderCalibrationMode && (
        <>
          <div className="flex flex-wrap gap-2">
            {FOUNDER_FEEDBACK_NOTE_TEMPLATES.map((template) => (
              <button
                key={template}
                type="button"
                onClick={() => applyTemplate(template)}
                className="rounded-full border px-3 py-1.5 text-[11px] font-medium text-[var(--plum-soft)] transition hover:bg-[rgba(43,27,53,0.04)]"
                style={{ borderColor: "rgba(43,27,53,0.08)" }}
              >
                {template.replace(": ", "")}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-light leading-relaxed text-[var(--plum-soft)]/70">
            {labels.founderHelp}
          </p>
          {!feedbackType && (
            <p className="text-[11px] font-light leading-relaxed text-[var(--clay)]">
              {labels.chooseBeforeSaving}
            </p>
          )}
        </>
      )}
      <FeedbackSubmit canSubmit={canSubmit} labels={labels} />
    </form>
  )
}

function FeedbackSubmit({ canSubmit, labels }: Pick<Props, "labels"> & { canSubmit: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={!canSubmit || pending}
      className="observatory-button-secondary min-h-11 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {pending ? labels.saving : labels.save}
    </button>
  )
}
