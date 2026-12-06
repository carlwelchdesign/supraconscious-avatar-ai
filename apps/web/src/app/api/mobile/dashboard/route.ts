import { prisma } from "@inner-avatar/db"
import { getJournalAccessError, requireJournalAccessUser } from "@/lib/journal-access"
import { buildMobileDashboardResponse } from "@/lib/mobile-api"
import { readPrivateApiError } from "@/lib/private-api-error"
import { privateJson } from "@/lib/private-json"
import { listMobileSavedSessions } from "@/lib/mobile-saved-session-queries"

export async function GET() {
  try {
    const user = await requireJournalAccessUser()
    const [entryCount, activePatternCount, recentSessions] = await Promise.all([
      prisma.journalEntry.count({ where: { userId: user.id, isDraft: false } }),
      prisma.patternMemory.count({ where: { userId: user.id, active: true } }),
      listMobileSavedSessions(user.id, 6),
    ])

    return privateJson(buildMobileDashboardResponse({
      user,
      entryCount,
      activePatternCount,
      recentSessions,
    }))
  } catch (error) {
    const accessError = getJournalAccessError(error)
    if (accessError) {
      return privateJson({ error: accessError.error, code: accessError.code }, { status: accessError.status })
    }
    const apiError = readPrivateApiError(error, { fallback: "Unable to load mobile dashboard." })
    return privateJson({ error: apiError.error }, { status: apiError.status })
  }
}
