import { generateAvatarResponse } from "@inner-avatar/ai"
import { prisma } from "@inner-avatar/db"
import { getJournalAccessError, requireJournalAccessUser } from "@/lib/journal-access"
import { prepareLegacyReflection } from "@/lib/legacy-reflection"
import { reflectionLengthResponse } from "@/lib/journal-submission"
import { buildLegacyAvatarResponse } from "@/lib/legacy-reflection-response"
import { readPrivateApiError } from "@/lib/private-api-error"
import { privateJson } from "@/lib/private-json"

export async function POST(request: Request) {
  try {
    const user = await requireJournalAccessUser()
    const prepared = await prepareLegacyReflection(user, await request.json())
    if (!prepared.allowed) return reflectionLengthResponse(user.preferredLanguage, prepared.reason)
    const { journalEntry, responseLanguage, safety, analysis, dimensionSelection } = prepared
    const avatarResponse = await generateAvatarResponse(journalEntry.rawText, analysis, safety, {
      tone: user.avatarTone,
      intensity: user.intensityLevel,
      language: responseLanguage,
      dimensionSelection,
    })

    const saved = await prisma.avatarResponse.upsert({
      where: { journalEntryId: journalEntry.id },
      update: avatarResponse,
      create: {
        journalEntryId: journalEntry.id,
        userId: user.id,
        ...avatarResponse,
      },
    })

    return privateJson(buildLegacyAvatarResponse({
      journalEntryId: journalEntry.id,
      safety,
      analysis,
      avatarResponse: saved,
    }))
  } catch (error) {
    const accessError = getJournalAccessError(error)
    if (accessError) {
      return privateJson({ error: accessError.error, code: accessError.code }, { status: accessError.status })
    }
    const apiError = readPrivateApiError(error, { fallback: "Unable to generate avatar response." })
    return privateJson({ error: apiError.error }, { status: apiError.status })
  }
}
