import { getJournalAccessError, requireJournalAccessUser } from "@/lib/journal-access"
import { buildMobileSavedSessionsResponse } from "@/lib/mobile-api"
import { readPrivateApiError } from "@/lib/private-api-error"
import { privateJson } from "@/lib/private-json"
import { listMobileSavedSessions } from "@/lib/mobile-saved-session-queries"

export async function GET() {
  try {
    const user = await requireJournalAccessUser()
    const sessions = await listMobileSavedSessions(user.id, 25)

    return privateJson(buildMobileSavedSessionsResponse(sessions))
  } catch (error) {
    const accessError = getJournalAccessError(error)
    if (accessError) {
      return privateJson({ error: accessError.error, code: accessError.code }, { status: accessError.status })
    }
    const apiError = readPrivateApiError(error, { fallback: "Unable to load saved sessions." })
    return privateJson({ error: apiError.error }, { status: apiError.status })
  }
}
