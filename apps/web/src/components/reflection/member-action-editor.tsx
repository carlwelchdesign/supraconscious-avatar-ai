"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import type { choiceLabels } from "@/lib/choice-labels"

type SavedAction = { id: string; text: string }
type Labels = typeof choiceLabels.en & {
  question: string; placeholder: string; save: string; saved: string; error: string
  cancel: string; confirm: string; saving: string
}

export function MemberActionEditor({ councilSessionId, initialAction, labels, removalOnly = false }: {
  councilSessionId: string
  initialAction: SavedAction | null
  labels: Labels
  removalOnly?: boolean
}) {
  const router = useRouter()
  const inputId = useId()
  const [action, setAction] = useState(initialAction)
  const [text, setText] = useState(initialAction?.text ?? "")
  const [mode, setMode] = useState<"edit" | "view" | "confirm">(initialAction ? "view" : "edit")
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState("")

  async function update(method: "POST" | "DELETE") {
    const trimmed = text.trim()
    if (pending || (method === "POST" && (!trimmed || removalOnly))) return
    setPending(true)
    setStatus("")
    try {
      const response = await fetch("/api/council/embodiment", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ councilSessionId, responseId: action?.id, text: method === "POST" ? trimmed : undefined }),
      })
      if (!response.ok) throw new Error("choice_update_failed")
      const payload = await response.json()
      if (method === "DELETE") {
        setAction(null)
        setText("")
        setStatus(labels.removed)
      } else {
        setAction({ id: payload.response.id, text: trimmed })
        setText(trimmed)
        setStatus(labels.saved)
      }
      setMode("view")
      router.refresh()
    } catch {
      setStatus(method === "DELETE" ? labels.removeError : labels.error)
    } finally {
      setPending(false)
    }
  }

  function closeEditor() {
    setText(action?.text ?? "")
    setStatus(action ? "" : labels.skipped)
    setMode("view")
  }

  return (
    <div aria-busy={pending}>
      {mode === "edit" && !removalOnly ? (
        <>
          <label htmlFor={inputId} className="font-display text-xl text-[var(--text-primary)]">{labels.question}</label>
          <p className="mt-1 text-sm text-[var(--text-secondary)]" id={inputId + "-help"}>{labels.help}</p>
          <textarea
            id={inputId}
            aria-describedby={inputId + "-help"}
            value={text}
            onChange={(event) => { setText(event.target.value); setStatus("") }}
            readOnly={pending}
            maxLength={1000}
            placeholder={labels.placeholder}
            className="mt-4 min-h-24 w-full resize-y rounded-xl border border-[var(--border-active)] bg-[var(--surface)] px-4 py-3 text-base text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="observatory-button-primary min-h-11 disabled:opacity-40" onClick={() => update("POST")} disabled={!text.trim() || pending}>
              {pending && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
              {pending ? labels.saving : labels.save}
            </button>
            <button type="button" className="observatory-button-secondary min-h-11" onClick={closeEditor} disabled={pending}>{action ? labels.cancel : labels.skip}</button>
          </div>
        </>
      ) : (
        <>
          {action && <p className="whitespace-pre-wrap break-words text-base text-[var(--text-primary)]">{action.text}</p>}
          <div className="mt-3 flex flex-wrap gap-3">
            {mode === "confirm" ? (
              <>
                <button type="button" className="observatory-button-secondary min-h-11" onClick={() => update("DELETE")} disabled={pending}>{labels.confirm}</button>
                <button type="button" className="observatory-button-secondary min-h-11" onClick={closeEditor} disabled={pending}>{labels.cancel}</button>
              </>
            ) : (
              <>
                {!removalOnly && <button type="button" className="observatory-button-secondary min-h-11" onClick={() => { setMode("edit"); setStatus("") }}>{action ? labels.edit : labels.add}</button>}
                {action && <button type="button" className="min-h-11 px-3 underline underline-offset-4" onClick={() => { setMode("confirm"); setStatus("") }}>{labels.remove}</button>}
              </>
            )}
          </div>
        </>
      )}
      <p className="mt-2 text-sm text-[var(--text-secondary)]" role="status">{status}</p>
    </div>
  )
}
