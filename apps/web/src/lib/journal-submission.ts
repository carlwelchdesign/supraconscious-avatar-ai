import { classifyJournalSafety, classifyJournalSafetyLocally, shouldShortCircuitReflection, type SafetyCheck } from "@inner-avatar/ai"
import { resolveResponseLanguage } from "@inner-avatar/ai/response-language"
import { getWebMessages } from "./web-messages"
import { privateJson } from "./private-json"

type SubmissionDecision = { allowed: false; reason?: "too_long" } | { allowed: true; precomputedSafety?: SafetyCheck }

// Only run this after consent and a deliberate submit. Limit provider input
// without truncating a draft or missing a local signal at the end of a long entry.
export async function prepareJournalSubmission(text: string, preferredLanguage?: string | null): Promise<SubmissionDecision> {
  const length = text.trim().length
  if (!length) return { allowed: false }
  const language = resolveResponseLanguage(preferredLanguage)
  if (length > 20_000) {
    const safety = classifyJournalSafetyLocally(text, language)
    return shouldShortCircuitReflection(safety) ? { allowed: true, precomputedSafety: safety } : { allowed: false, reason: "too_long" }
  }
  if (length >= 20) return { allowed: true }
  const safety = await classifyJournalSafety(text, language)
  return shouldShortCircuitReflection(safety) ? { allowed: true, precomputedSafety: safety } : { allowed: false }
}

export function reflectionLengthResponse(preferredLanguage?: string | null, reason?: "too_long") {
  const messages = getWebMessages(preferredLanguage).journal
  return privateJson({
    code: reason ? "reflection_too_long" : "reflection_too_short",
    error: reason ? messages.entryTooLong : messages.addMoreContext,
  }, { status: 400 })
}
