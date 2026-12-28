"use client"

import { useEffect, useRef, useState } from "react"
import { draftDisplayState, shouldAutosaveDraft, type DraftSaveState } from "@/lib/journal-composer-state"

export function useJournalDraft(initialText: string, initialDraft: { id: string; rawText: string } | null) {
  const [text, setText] = useState(initialText)
  const [isOnline, setIsOnline] = useState(true)
  const [operation, setOperation] = useState<"submit" | "discard" | null>(null)
  const [hasDraft, setHasDraft] = useState(Boolean(initialDraft))
  const [discardFailed, setDiscardFailed] = useState(false)
  const [state, setState] = useState<DraftSaveState>(initialDraft ? "saved" : "empty")
  const locked = useRef(false)
  const pending = useRef<Promise<void> | null>(null)
  const saved = useRef({ id: initialDraft?.id ?? null, text: initialDraft?.rawText ?? "" })

  function remember(id: string | null, value: string) {
    saved.current = { id, text: value }
    setHasDraft(Boolean(id))
    setState(value ? "saved" : "empty")
  }

  function edit(value: string) {
    if (locked.current) return
    setDiscardFailed(false)
    setText(value)
    if (pending.current) return
    setState(value === saved.current.text ? "saved" : "dirty")
  }

  useEffect(() => {
    const sync = () => setIsOnline(navigator.onLine)
    sync()
    window.addEventListener("online", sync)
    window.addEventListener("offline", sync)
    return () => {
      window.removeEventListener("online", sync)
      window.removeEventListener("offline", sync)
    }
  }, [])

  useEffect(() => {
    if (!shouldAutosaveDraft({ text, isSubmitting: !!operation, isOnline })) return
    let cancelled = false
    const timeout = window.setTimeout(async () => {
      // Wait before comparing values. A writer can undo an edit during a PUT.
      await pending.current
      if (cancelled || locked.current) return
      if (text === saved.current.text) {
        setState("saved")
        return
      }
      setState("saving")
      const save = (async () => {
        try {
          const response = await fetch("/api/journal/draft", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: saved.current.id ?? undefined, text }),
          })
          if (!response.ok) throw new Error("draft_save_failed")
          const payload = await response.json()
          remember(payload.journalEntry.id, text)
          if (cancelled) setState("dirty")
        } catch {
          setState("error")
        }
      })()
      pending.current = save
      await save
      pending.current = null
    }, 900)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [isOnline, operation, text])

  async function withDraft(action: "submit" | "discard", run: (id: string | null) => Promise<void>) {
    if (locked.current) return
    locked.current = true
    setOperation(action)
    setDiscardFailed(false)
    try {
      await pending.current
      await run(saved.current.id)
    } finally {
      locked.current = false
      setOperation(null)
    }
  }

  function discard() {
    return withDraft("discard", async id => {
      try {
        if (id) {
          const response = await fetch("/api/journal/draft", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          })
          if (!response.ok) throw new Error("discard_failed")
        }
        remember(null, "")
        setText("")
      } catch {
        setDiscardFailed(true)
      }
    })
  }

  const displayState = !isOnline && state !== "saved" ? "offline" : state
  return {
    text, edit, remember, withDraft, discard, discardFailed, isOnline,
    isSubmitting: operation === "submit",
    busy: !!operation,
    canDiscard: hasDraft || state === "saving",
    draftState: draftDisplayState(displayState, hasDraft, text),
  }
}
