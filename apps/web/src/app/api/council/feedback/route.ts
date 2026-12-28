import { getJournalAccessError, requireJournalAccessUser } from "@/lib/journal-access"
import { readPrivateApiError } from "@/lib/private-api-error"
import { privateJson } from "@/lib/private-json"
import { FeedbackSchema, saveSessionFeedback } from "@/lib/saved-session-actions"

export async function POST(request: Request) {
  try {
    const user = await requireJournalAccessUser()
    const result = await saveSessionFeedback(user.id, FeedbackSchema.parse(await request.json()))
    if (!result) return privateJson({ error: "Reflection session not found." }, { status: 404 })
    return privateJson({ feedback: result.feedback })
  } catch (error) {
    const accessError = getJournalAccessError(error)
    if (accessError) return privateJson({ error: accessError.error, code: accessError.code }, { status: accessError.status })
    const apiError = readPrivateApiError(error, { fallback: "Unable to save feedback." })
    return privateJson({ error: apiError.error }, { status: apiError.status })
  }
}
