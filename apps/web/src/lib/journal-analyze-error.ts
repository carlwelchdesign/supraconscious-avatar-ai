import { DraftUnavailableError } from "@inner-avatar/ai"
import { ReflectionUnavailableError } from "@inner-avatar/ai/openai"
import { readPrivateApiError } from "./private-api-error"
import { getWebMessages } from "./web-messages"

export function readJournalAnalyzeError(error: unknown, language?: string | null) {
  if (error instanceof DraftUnavailableError) {
    return { status: 409, body: { code: "draft_unavailable", error: getWebMessages(language).journal.draftUnavailable } }
  }
  if (error instanceof ReflectionUnavailableError) {
    return {
      status: 503,
      body: {
        code: "reflection_unavailable",
        error: getWebMessages(language).journal.journalErrorUnavailable,
        draftId: error.draftId,
      },
    }
  }
  const failure = readPrivateApiError(error, { fallback: "Unable to analyze journal entry." })
  return { status: failure.status, body: { error: failure.error } }
}
