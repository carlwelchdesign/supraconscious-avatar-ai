"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { Loader2, ArrowRight, Check, ChevronDown, CloudOff, RotateCcw, ShieldCheck } from "lucide-react"
import {
  FOUNDER_CALIBRATION_SCENARIO_PROMPTS,
  type FounderCalibrationScenario,
} from "@inner-avatar/ai/founder-calibration-scenarios"
import { MicButton } from "@/components/voice/MicButton"
import { AudioPlayer } from "@/components/voice/AudioPlayer"
import { MirrorFormingState } from "@/components/journal/mirror-forming-state"
import { DimensionRationalePanel } from "@/components/journal/dimension-rationale-panel"
import type { PublicDimensionRationale } from "@/lib/dimension-rationale"
import { resolveFounderCalibrationSubmissionScenario } from "@/lib/founder-calibration-submit"
import { buildSpeakText } from "@/lib/voice/voice-config"
import { LivingField } from "@/components/ambient/living-field"
import { useJournalDraft } from "./use-journal-draft"
import { resolveLivingFieldState } from "@/lib/journal-composer-state"

const CALIBRATION_PROMPTS = [
  {
    scenario: "voice_test",
    text: FOUNDER_CALIBRATION_SCENARIO_PROMPTS.voice_test,
  },
  {
    scenario: "source_grounding_test",
    text: FOUNDER_CALIBRATION_SCENARIO_PROMPTS.source_grounding_test,
  },
  {
    scenario: "embodiment_test",
    text: FOUNDER_CALIBRATION_SCENARIO_PROMPTS.embodiment_test,
  },
  {
    scenario: "no_source_fallback_test",
    text: FOUNDER_CALIBRATION_SCENARIO_PROMPTS.no_source_fallback_test,
  },
  {
    scenario: "intensity_boundary_test",
    text: FOUNDER_CALIBRATION_SCENARIO_PROMPTS.intensity_boundary_test,
  },
] as const
const CALIBRATION_PROMPT_TEXTS = new Set<string>(CALIBRATION_PROMPTS.map((prompt) => prompt.text))
type ThresholdPromptTranslationKey = "purpose"

type AnalysisResult = {
  journalEntry?: {
    id: string
  }
  safety: { severity: string; flags: string[]; allowReflectiveFlow?: boolean }
  analysis: { summary: string } | null
  avatarResponse: {
    openingLine: string | null
    mirror: string | null
    patternName: string | null
    contradiction: string | null
    socraticQuestion: string | null
    integrationStep: string | null
    closingLine: string | null
  }
  prompt: {
    title: string
    context: string
    materials: string | null
    execution: string
    integration: string
  } | null
  dimensionRationale: PublicDimensionRationale | null
  sourceProvenance?: {
    sourceMode: string
    message: string
    pilotScope?: string
    sources: Array<{
      id: string
      title: string
      rank: number
      score?: number
      matchedTerms?: string[]
      matchedFields?: string[]
      allowedUse: string
      displayExcerpt: string | null
    }>
  }
}

type VoicePrefs = {
  voiceEnabled: boolean
  voiceAutoPlay: boolean
  voiceGender: string
  voiceStyle: string
  voiceSpeed: number
}

type ThresholdPrompt = {
  id: string
  month: number
  day: number
  theme: string
  quote: string | null
  frameOfThought: string
  socraticQuestion: string
} | null

function readThresholdPromptTranslationKey(prompt: ThresholdPrompt): ThresholdPromptTranslationKey | null {
  if (!prompt) return null

  const theme = prompt.theme.trim().toLowerCase()
  const quote = prompt.quote?.trim().toLowerCase()
  const frame = prompt.frameOfThought.trim().toLowerCase()
  const question = prompt.socraticQuestion.trim().toLowerCase()

  if (
    theme === "purpose" ||
    quote === "the soul whispers before destiny speaks." ||
    frame === "purpose rarely arrives as a command. it often begins as a quiet invitation." ||
    question === "what invitation have you been ignoring?"
  ) {
    return "purpose"
  }

  return null
}

type Props = {
  initialDraft?: { id: string; rawText: string } | null
  voicePrefs?: VoicePrefs
  thresholdPrompt?: ThresholdPrompt
  todayLabel?: string
  founderCalibrationMode?: boolean
  suggestedCalibrationScenario?: Exclude<FounderCalibrationScenario, "freeform">
  needsFounderFirstSessionGuide?: boolean
  needsFounderFeedback?: boolean
  founderFeedbackHref?: string | null
  responseLanguageLabel: string
  patternMemoryEnabled: boolean
}

function ObservatorySwitch({ checked, onChange, label, disabled = false }: {
  checked: boolean
  onChange?: (checked: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className="relative h-9 w-[3.75rem] shrink-0 rounded-full border transition-colors disabled:cursor-default disabled:opacity-70"
      style={{
        borderColor: checked ? "color-mix(in srgb, var(--signal-selection) 72%, white)" : "var(--border-subtle)",
        background: checked ? "color-mix(in srgb, var(--signal-selection) 72%, #1b2040)" : "var(--surface-raised)",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[var(--text-primary)] shadow-md transition-[left]"
        style={{ left: checked ? "calc(100% - 1.75rem)" : "0.3rem" }}
      />
    </button>
  )
}

export function JournalWorkspace({
  initialDraft = null,
  voicePrefs,
  thresholdPrompt = null,
  todayLabel = "",
  founderCalibrationMode = false,
  suggestedCalibrationScenario,
  needsFounderFirstSessionGuide = false,
  needsFounderFeedback = false,
  founderFeedbackHref = null,
  responseLanguageLabel,
  patternMemoryEnabled,
}: Props) {
  const t = useTranslations("journal")
  const policyLinks = useTranslations("common.policyLinks")
  const suggestedPrompt = suggestedCalibrationScenario
    ? CALIBRATION_PROMPTS.find((prompt) => prompt.scenario === suggestedCalibrationScenario)
    : null
  const suggestedPromptLabel = suggestedPrompt
    ? t(`calibrationScenarios.${suggestedPrompt.scenario}`)
    : ""
  const initialText = initialDraft?.rawText ?? (founderCalibrationMode && needsFounderFirstSessionGuide && suggestedPrompt
    ? suggestedPrompt.text
    : "")

  const session = useTranslations("sessionDetail")
  const draft = useJournalDraft(initialText, initialDraft)
  const { text, isSubmitting, busy, draftState } = draft
  const reflectionPanel = useRef<HTMLElement>(null)
  const [error, setError] = useState("")
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
  const [calibrationScenario, setCalibrationScenario] = useState<FounderCalibrationScenario>(suggestedCalibrationScenario ?? "freeform")
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [gentlerHandling, setGentlerHandling] = useState(false)
  const [motionEnabled, setMotionEnabled] = useState(true)

  const voice = voicePrefs ?? {
    voiceEnabled: false,
    voiceAutoPlay: false,
    voiceGender: "female",
    voiceStyle: "warm",
    voiceSpeed: 1.0,
  }

  function handleSubmit() {
    return draft.withDraft("submit", analyze)
  }

  async function analyze(draftId: string | null) {
    setError("")
    setErrorStatus(null)
    setResult(null)
    try {
      const submittedCalibrationScenario = resolveFounderCalibrationSubmissionScenario({
        founderCalibrationMode,
        text,
        selectedScenario: calibrationScenario,
      })
      const response = await fetch("/api/journal/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          draftId: draftId ?? undefined,
          calibrationScenario: submittedCalibrationScenario,
          handlingPreference: gentlerHandling ? "gentler" : "standard",
        }),
      })
      const payload = await response.json()
      if (!response.ok) {
        setErrorStatus(response.status)
        if (response.status === 503 && payload.code === "reflection_unavailable" && typeof payload.draftId === "string") {
          draft.remember(payload.draftId, text)
          setError(t("journalErrorUnavailable"))
        } else {
          setError(userFacingJournalError(payload.error, response.status, t))
        }
        return
      }
      setResult(payload)
      draft.remember(null, text)
    } catch {
      setErrorStatus(0)
      setError(t("transientError"))
    }
  }

  useEffect(() => {
    if (result) reflectionPanel.current?.focus()
  }, [result])

  function edit(value: string) {
    setError("")
    setErrorStatus(null)
    setResult(null)
    draft.edit(value)
  }

  async function handleDiscard() {
    if (!window.confirm(t("discardConfirm"))) return
    setError("")
    setErrorStatus(null)
    await draft.discard()
  }

  const handleTranscribe = (transcribed: string) => {
    edit(text.trim() ? `${text}\n${transcribed}` : transcribed)
  }

  const applyCalibrationPrompt = (prompt: (typeof CALIBRATION_PROMPTS)[number]) => {
    setCalibrationScenario(prompt.scenario)
    const trimmed = text.trim()
    edit(!trimmed || CALIBRATION_PROMPT_TEXTS.has(trimmed) ? prompt.text : `${text}\n\n${prompt.text}`)
  }
  const trimmedText = text.trim()
  const founderFirstSessionNeedsContext = founderCalibrationMode && needsFounderFirstSessionGuide && !result
  const founderOnlyHasPromptText = founderFirstSessionNeedsContext && CALIBRATION_PROMPT_TEXTS.has(trimmedText)
  const canSubmit = trimmedText.length > 0 && !founderOnlyHasPromptText && !result
  const requiresGrounding = result && (result.safety.severity === "high" || result.safety.allowReflectiveFlow === false)
  const followUpPrompt = result && !requiresGrounding ? result.prompt : null
  const wordCount = trimmedText ? trimmedText.split(/\s+/).length : 0
  const fieldState = resolveLivingFieldState({
    hasText: Boolean(trimmedText),
    isFocused,
    isSubmitting,
    safetySeverity: result?.safety.severity,
  })
  const thresholdPromptTranslationKey = readThresholdPromptTranslationKey(thresholdPrompt)
  const localizedThresholdPrompt = thresholdPrompt
    ? {
        ...thresholdPrompt,
        theme: thresholdPromptTranslationKey
          ? t(`thresholdPrompts.${thresholdPromptTranslationKey}.theme`)
          : thresholdPrompt.theme,
        quote: thresholdPromptTranslationKey && thresholdPrompt.quote
          ? t(`thresholdPrompts.${thresholdPromptTranslationKey}.quote`)
          : thresholdPrompt.quote,
        frameOfThought: thresholdPromptTranslationKey
          ? t(`thresholdPrompts.${thresholdPromptTranslationKey}.frameOfThought`)
          : thresholdPrompt.frameOfThought,
        socraticQuestion: thresholdPromptTranslationKey
          ? t(`thresholdPrompts.${thresholdPromptTranslationKey}.socraticQuestion`)
          : thresholdPrompt.socraticQuestion,
      }
    : null

  const speakText = result
    ? buildSpeakText(result.avatarResponse)
    : ""
  return (
    <div className="relative isolate overflow-hidden px-1 py-4 sm:px-3 lg:pl-[22vw] lg:pr-1 xl:pl-[23vw]">
      <LivingField state={fieldState} motionEnabled={motionEnabled} className="absolute inset-0 z-0 h-full w-full opacity-35" />
      <div className="relative z-10 space-y-6">

      {/* ── Page header ─────────────────────────────────────────── */}
      <div>
        <h1 className="observatory-heading max-w-4xl">
          {t("title")}
        </h1>
        <div className="mt-5 h-0.5 w-16 bg-[var(--action-primary)]" aria-hidden="true" />
        <p className="mt-5 text-[17px] font-light text-[var(--text-secondary)]">
          {t("helper")}
        </p>
        <Link href="/safety#immediate-help" hrefLang="en" className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--text-primary)] underline underline-offset-4">
          {t("urgentSupportResources")}
        </Link>
        {!draft.isOnline && <p role="status" className="text-sm text-[var(--text-primary)]">{t("offlineSupport")}</p>}
      </div>

      {founderCalibrationMode && (
        <section
          className="rounded-3xl border px-6 py-5"
          style={{
            background: "var(--pearl)",
            borderColor: "rgba(184,137,90,0.18)",
            boxShadow: "0 4px 24px rgba(184,137,90,0.07)",
          }}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--clay)]">
                {t("founderCalibration")}
              </p>
              <p className="mt-2 text-[13px] font-light leading-relaxed text-[var(--plum-soft)]">
                {t("founderCalibrationBody")}
              </p>
              {suggestedPrompt && (
                <p className="mt-2 rounded-2xl border px-3 py-2 text-[12px] font-light leading-relaxed text-[var(--plum-soft)]" style={{ borderColor: "rgba(184,137,90,0.18)", background: "rgba(184,137,90,0.07)" }}>
                  {needsFounderFirstSessionGuide ? t("suggestedFirstRun") : t("suggestedNextScenario")}: {suggestedPromptLabel}
                </p>
              )}
              {needsFounderFirstSessionGuide && (
                <p className="mt-2 rounded-2xl border px-3 py-2 text-[12px] font-light leading-relaxed text-[var(--plum-soft)]" style={{ borderColor: "rgba(43,27,53,0.08)", background: "rgba(43,27,53,0.035)" }}>
                  {t("firstCalibrationHelp", { label: suggestedPromptLabel || t("calibrationScenarios.freeform") })}
                </p>
              )}
              {needsFounderFeedback && (
                <div className="mt-2 rounded-2xl border px-3 py-2 text-[12px] font-light leading-relaxed text-[var(--plum-soft)]" style={{ borderColor: "rgba(43,27,53,0.08)", background: "rgba(43,27,53,0.035)" }}>
                  <p>
                    {t("firstReflectionSaved")}
                  </p>
                  {founderFeedbackHref && (
                    <Link href={founderFeedbackHref} className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--primary)] hover:text-[var(--clay)]">
                      {t("openSavedSession")}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2 lg:max-w-[480px] lg:justify-end">
              {CALIBRATION_PROMPTS.map((prompt) => {
                const selected = calibrationScenario === prompt.scenario
                return (
                <button
                  key={prompt.scenario}
                  type="button"
                  onClick={() => applyCalibrationPrompt(prompt)}
                  disabled={busy}
                  className="rounded-full border px-3 py-1.5 text-[11px] font-medium transition hover:bg-[rgba(43,27,53,0.04)] disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    borderColor: selected ? "rgba(184,137,90,0.42)" : "rgba(43,27,53,0.08)",
                    background: selected ? "rgba(184,137,90,0.1)" : "transparent",
                    color: selected ? "var(--primary)" : "var(--plum-soft)",
                  }}
                >
                  {selected ? t("selectedPrefix") : ""}
                  {t(`calibrationScenarios.${prompt.scenario}`)}
                </button>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {!requiresGrounding && localizedThresholdPrompt && (
        <section
          className="rounded-3xl border px-6 py-5"
          style={{
            background: "var(--pearl)",
            borderColor: "rgba(43,27,53,0.07)",
            boxShadow: "0 4px 24px rgba(43,27,53,0.05)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--clay)]">
              {t("thresholdLabel", { month: localizedThresholdPrompt.month, day: localizedThresholdPrompt.day })}
            </p>
            <p className="text-[11px] font-light text-[var(--plum-soft)]">{localizedThresholdPrompt.theme}</p>
          </div>
          {localizedThresholdPrompt.quote && (
            <p className="mt-3 font-display text-[18px] font-light italic leading-relaxed text-[var(--primary)]">
              {localizedThresholdPrompt.quote}
            </p>
          )}
          <p className="mt-3 text-[13px] font-light leading-relaxed text-[var(--plum-soft)]">
            {localizedThresholdPrompt.frameOfThought}
          </p>
          <p className="mt-4 font-display text-[17px] font-medium italic leading-relaxed text-[var(--primary)]">
            {localizedThresholdPrompt.socraticQuestion}
          </p>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(19rem,0.9fr)] lg:items-start xl:gap-12">
      <section className="order-2 overflow-hidden border-y border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] lg:order-none lg:col-start-2 lg:row-start-1" aria-label={t("composerPreferences")}>
        <div className="border-b border-[var(--border-subtle)] px-5 py-5">
          <p className="observatory-label">{t("responseLanguage")}</p>
          <Link href="/settings" className="mt-4 flex min-h-14 items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] px-4 text-base text-[var(--text-primary)] transition-colors hover:border-[var(--action-primary)]">
            <span>{responseLanguageLabel}</span>
            <ChevronDown className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
          </Link>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">{t("changeInSettings")}</p>
        </div>
        <div className="flex min-h-28 items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-5">
          <span><span className="observatory-label block">{t("gentlerHandling")}</span><span className="mt-1 block text-xs text-[var(--text-secondary)]">{t("gentlerHandlingHelp")}</span></span>
          <ObservatorySwitch disabled={busy} checked={gentlerHandling} onChange={setGentlerHandling} label={t("gentlerHandling")} />
        </div>
        <div className="flex min-h-28 items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-5">
          <div>
            <p className="observatory-label">{t("patternMemory")}</p>
            <p className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">{t("privacyNote")}</p>
            <Link href="/settings" className="mt-1 inline-block text-xs text-[var(--signal-selection)] underline-offset-4 hover:underline">{t("reviewPrivacyControl")}</Link>
          </div>
          <ObservatorySwitch checked={patternMemoryEnabled} label={t("patternMemory")} disabled />
        </div>
        <div className="flex min-h-24 items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-5">
          <span><span className="observatory-label block">{t("livingField")}</span><span className="mt-1 block text-xs text-[var(--text-secondary)]">{t("livingFieldHelp")}</span></span>
          <ObservatorySwitch checked={motionEnabled} onChange={setMotionEnabled} label={t("livingField")} />
        </div>
        <div className="m-5 rounded-md border border-[color-mix(in_srgb,var(--signal-selection)_34%,transparent)] bg-[color-mix(in_srgb,var(--signal-selection)_8%,var(--surface))] p-5">
          <div className="flex gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signal-selection)]" aria-hidden="true" />
            <div>
              <p className="observatory-label text-[var(--signal-selection)]">{t("privacyTitle")}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{t("privacyNote")}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--text-primary)] underline-offset-4">
                <Link href="/settings" className="underline">{t("reviewPrivacyControl")}</Link>
                <Link href="/privacy" hrefLang="en" className="underline">{policyLinks("privacy")}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="order-1 space-y-6 lg:contents">

        {/* ── Editor ─────────────────────────────────────────────── */}
        <section className="space-y-0 lg:col-start-1 lg:row-start-1 lg:row-span-2">
          <div
            className="overflow-hidden rounded-xl border"
            style={{
              background: "color-mix(in srgb, var(--surface) 88%, transparent)",
              borderColor: isFocused ? "var(--border-active)" : "var(--border-subtle)",
              boxShadow: isFocused ? "0 0 0 1px var(--action-primary), var(--shadow-raised)" : "var(--shadow-soft)",
            }}
          >
            {/* Editor top bar */}
            <div
              className="flex items-center justify-between px-8 py-4 border-b"
              style={{ borderColor: "rgba(43,27,53,0.06)" }}
            >
              <span className="text-[12px] font-light text-[var(--plum-soft)]">
                {todayLabel}
              </span>
              <span className="text-[12px] font-light text-[var(--plum-soft)]">
                {wordCount} {wordCount === 1 ? t("wordOne") : t("wordOther")}
              </span>
            </div>

            {/* Writing area */}
            <div className="px-8 pt-6 pb-8">
              <textarea
                value={text}
                aria-label={t("title")}
                onChange={(e) => edit(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                readOnly={busy}
                aria-busy={busy}
                placeholder={t("journalPlaceholder")}
                className="journal-lines min-h-[360px] w-full resize-none bg-transparent font-sans text-[18px] font-light leading-[1.95] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]/45 read-only:cursor-default read-only:opacity-75 sm:min-h-[400px] xl:min-h-[420px]"
                style={{ caretColor: "var(--clay)" }}
              />
            </div>

            {/* Editor footer */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8 border-t"
              style={{ borderColor: "rgba(43,27,53,0.06)" }}
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-[12px] font-light text-[var(--text-secondary)]" role="status" aria-live="polite">
                  {draftState === "saving" && <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />}
                  {draftState === "saved" && <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--signal-success)]" />}
                  {draftState === "offline" && <CloudOff aria-hidden="true" className="h-3.5 w-3.5" />}
                  {draftState === "empty" && <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />}
                  <span>{t(`draftStates.${draftState}`)}</span>
                </div>
                {draft.canDiscard && (
                  <button type="button" className="min-h-11 text-sm text-[var(--text-primary)] underline underline-offset-4" disabled={busy || !draft.isOnline} onClick={handleDiscard}>
                    {t("discardDraft")}
                  </button>
                )}
                {voice.voiceEnabled && (
                  <MicButton onTranscribe={handleTranscribe} disabled={busy} />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-12 items-center justify-center rounded-md border border-[var(--action-primary)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[color-mix(in_srgb,var(--action-primary)_10%,transparent)]"
                >
                  {t("backToDashboard")}
                </Link>
                <button
                  onClick={handleSubmit}
                  disabled={busy || !canSubmit}
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-[var(--action-primary)] px-7 py-3 text-sm font-medium text-[var(--action-on-primary)] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-px hover:bg-[var(--action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-40 disabled:transform-none"
                >
                  {isSubmitting ? (
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                  ) : null}
                  {isSubmitting ? t("reflecting") : t("reflect")}
                  {!isSubmitting ? <ArrowRight aria-hidden="true" className="h-4 w-4" /> : null}
                </button>
              </div>
            </div>
            {draft.discardFailed && (
              <p role="alert" className="px-5 pb-4 text-sm text-[var(--destructive)] sm:px-8">{t("discardFailed")}</p>
            )}
            {founderOnlyHasPromptText && (
              <p className="px-8 pb-4 text-[11px] font-light text-[var(--plum-soft)]/70">
                {t("addRealContext")}
              </p>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-2xl px-5 py-4 text-[13px] font-light"
              style={{
                background: "rgba(191,64,64,0.07)",
                border: "1px solid rgba(191,64,64,0.2)",
                color: "var(--destructive)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{error}</span>
                {(errorStatus === 0 || errorStatus === 429 || (errorStatus ?? 0) >= 500) && (
                  <button type="button" onClick={handleSubmit} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-current px-4 py-2 font-medium">
                    <RotateCcw aria-hidden="true" className="h-4 w-4" /> {t("retry")}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ── Reflection panel ───────────────────────────────────── */}
        <aside ref={reflectionPanel} tabIndex={-1} className="scroll-mt-24 space-y-4 lg:col-start-2 lg:row-start-2">

          {/* Guide header */}
          {(isSubmitting || result) ? <div
            className="rounded-3xl border p-6"
            style={{
              background: "var(--pearl)",
              borderColor: "rgba(43,27,53,0.07)",
            }}
          >
            {isSubmitting ? null : (
              <div className="flex flex-col items-center text-center mb-5">
                <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-[var(--clay)]">
                  {requiresGrounding ? session("groundingEyebrow") : t("guideResponse")}
                </p>
                <p className="text-[12px] font-light text-[var(--plum-soft)]">{requiresGrounding ? session("groundingTitle") : t("supraconsciousGuide")}</p>
              </div>
            )}

            {isSubmitting ? (
              <MirrorFormingState
                status={t("mirrorFormingStatus")}
                supportingText={t("mirrorFormingSupport")}
              />
            ) : result ? (
              <div className="space-y-4">
                {result.avatarResponse.openingLine && (
                  <p className="font-display text-[16px] font-medium text-[var(--primary)] leading-snug">
                    {result.avatarResponse.openingLine}
                  </p>
                )}
                {result.avatarResponse.mirror && (
                  <p className="font-display italic text-[15px] font-light text-[var(--plum-soft)] leading-[1.75]">
                    {result.avatarResponse.mirror}
                  </p>
                )}
                {!requiresGrounding && result.avatarResponse.patternName && (
                  <div
                    className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.1em] uppercase px-3 py-1.5 rounded-full"
                    style={{
                      background: "rgba(184,137,90,0.08)",
                      color: "var(--clay)",
                    }}
                  >
                    <span className="w-1 h-1 rounded-full bg-[var(--clay)]" />
                    {result.avatarResponse.patternName}
                  </div>
                )}
                {!requiresGrounding && result.avatarResponse.contradiction && (
                  <p className="text-[14px] font-light text-[var(--plum-soft)] leading-relaxed">
                    {result.avatarResponse.contradiction}
                  </p>
                )}
                {result.avatarResponse.socraticQuestion && (
                  <div
                    className="rounded-2xl px-5 py-4 border-l-2"
                    style={{
                      background: "rgba(43,27,53,0.03)",
                      borderLeftColor: "var(--clay)",
                    }}
                  >
                    <p className="font-display italic text-[15px] font-medium text-[var(--primary)] leading-[1.65]">
                      {result.avatarResponse.socraticQuestion}
                    </p>
                  </div>
                )}
                {result.avatarResponse.integrationStep && (
                  <div
                    className="rounded-2xl px-5 py-4"
                    style={{
                      background: "rgba(184,137,90,0.07)",
                      border: "1px solid rgba(184,137,90,0.15)",
                    }}
                  >
                    {!requiresGrounding && (
                      <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--clay)] mb-2">
                        {t("oneGroundedStep")}
                      </p>
                    )}
                    <p className="text-[14px] font-light text-[var(--plum-soft)] leading-relaxed">
                      {result.avatarResponse.integrationStep}
                    </p>
                  </div>
                )}
                {result.avatarResponse.closingLine && (
                  <p className="text-[13px] font-light text-[var(--plum-soft)]/60 italic">
                    {result.avatarResponse.closingLine}
                  </p>
                )}
                {requiresGrounding && (
                  <Link href="/safety#immediate-help" hrefLang="en" className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--text-primary)] underline underline-offset-4">
                    {t("urgentSupportResources")}
                  </Link>
                )}

                {/* Audio player — only shown if safety allows and voice is configured */}
                {speakText && !requiresGrounding && (
                  <div
                    className="pt-2 border-t"
                    style={{ borderColor: "rgba(43,27,53,0.06)" }}
                  >
                    <AudioPlayer
                      text={speakText}
                      voiceGender={voice.voiceGender}
                      voiceStyle={voice.voiceStyle}
                      voiceSpeed={voice.voiceSpeed}
                      autoPlay={voice.voiceAutoPlay}
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="font-display italic text-[15px] font-light text-[var(--plum-soft)]/60 leading-relaxed">
                {t("emptyReflection")}
              </p>
            )}
          </div> : null}

          {!requiresGrounding && result?.journalEntry?.id && (
            <Link
              href={`/journal/${encodeURIComponent(result.journalEntry.id)}#carry-forward`}
              className="inline-flex min-h-12 items-center gap-3 rounded-md bg-[var(--action-primary)] px-5 py-3 text-sm font-medium text-[var(--action-on-primary)]"
            >
              {session("memberActionTitle")}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}

          {!requiresGrounding && result?.dimensionRationale && (
            <DimensionRationalePanel rationale={result.dimensionRationale} />
          )}

          {!requiresGrounding && result?.sourceProvenance && (
            <div
              className="rounded-3xl border p-6"
              style={{
                background: "var(--pearl)",
                borderColor: "rgba(43,27,53,0.07)",
              }}
            >
              <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-[var(--clay)] mb-2">
                {t("sourceGrounding")}
              </p>
              <p className="text-[13px] font-light leading-relaxed text-[var(--plum-soft)]">
                {result.sourceProvenance.message}
              </p>
              {result.sourceProvenance.pilotScope && (
                <p className="mt-2 text-[11px] font-light leading-relaxed text-[var(--plum-soft)]/70">
                  {result.sourceProvenance.pilotScope}
                </p>
              )}
              {result.sourceProvenance.sources.length > 0 && (
                <div className="mt-4 space-y-2">
                  {result.sourceProvenance.sources.map((source) => (
                    <div key={source.id} className="rounded-2xl border px-4 py-3" style={{ borderColor: "rgba(43,27,53,0.06)" }}>
                      <p className="text-[12px] font-medium text-[var(--primary)]">
                        {source.rank}. {source.title}
                      </p>
                      {source.matchedTerms && source.matchedTerms.length > 0 && (
                        <p className="mt-1 text-[11px] font-light text-[var(--plum-soft)]/70">
                          {t("matchedTerms", { terms: source.matchedTerms.slice(0, 4).join(", ") })}
                        </p>
                      )}
                      {source.displayExcerpt && (
                        <p className="mt-2 text-[12px] font-light italic leading-relaxed text-[var(--plum-soft)]">
                          {source.displayExcerpt}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Generated prompt */}
          {followUpPrompt && (
            <details
              className="rounded-3xl border p-6"
              style={{
                background: "var(--pearl)",
                borderColor: "rgba(43,27,53,0.07)",
              }}
            >
              <summary className="cursor-pointer text-sm font-medium text-[var(--text-primary)]">
                {t("generatedPrompt")}
              </summary>
              <div className="mt-4 space-y-3">
                <h3 className="font-display text-[20px] font-medium text-[var(--primary)] leading-snug">
                  {followUpPrompt.title}
                </h3>
                <p className="text-[14px] font-light text-[var(--plum-soft)] leading-relaxed">
                  {followUpPrompt.context}
                </p>
                {followUpPrompt.materials && (
                  <p className="text-[13px] font-light text-[var(--plum-soft)]/70 leading-relaxed">
                    {followUpPrompt.materials}
                  </p>
                )}
                <p className="text-[14px] font-light text-[var(--plum-soft)] leading-relaxed">
                  {followUpPrompt.execution}
                </p>
                <p className="text-[14px] font-medium text-[var(--primary)] leading-relaxed">
                  {followUpPrompt.integration}
                </p>
              </div>
            </details>
          )}

        </aside>
      </div>
      </div>
      </div>
    </div>
  )
}

type JournalTranslator = (key: string, values?: Record<string, string | number>) => string

function userFacingJournalError(error: unknown, status: number, t: JournalTranslator) {
  const message = typeof error === "string" ? error : ""
  if (status === 401) return t("journalErrorSignIn")
  if (status === 403) return t("journalErrorPermission")
  if (status === 429) return t("journalErrorRate")
  if ((status === 400 || status === 409) && message) return message
  if (status >= 500) return t("journalErrorServer")
  return t("transientError")
}
