import { generateSymbolicPrompt } from "@inner-avatar/ai"
import { prisma } from "@inner-avatar/db"
import { getJournalAccessError, requireJournalAccessUser } from "@/lib/journal-access"
import { prepareLegacyReflection } from "@/lib/legacy-reflection"
import { reflectionLengthResponse } from "@/lib/journal-submission"
import { buildLegacyPromptResponse } from "@/lib/legacy-reflection-response"
import { readPrivateApiError } from "@/lib/private-api-error"
import { privateJson } from "@/lib/private-json"

export async function POST(request: Request) {
  try {
    const user = await requireJournalAccessUser()
    const prepared = await prepareLegacyReflection(user, await request.json())
    if (!prepared.allowed) return reflectionLengthResponse(user.preferredLanguage, prepared.reason)
    const { journalEntry, responseLanguage, safety, analysis, dimensionSelection } = prepared
    if (!analysis || dimensionSelection.safetyMode !== "reflective") {
      return privateJson(buildLegacyPromptResponse({
        journalEntryId: journalEntry.id, safety, analysis: null, prompt: null,
      }))
    }
    const prompt = await generateSymbolicPrompt(analysis, safety, responseLanguage, {
      journalEntry: journalEntry.rawText,
      dimensionSelection,
    })

    const saved = await prisma.generatedPrompt.create({
      data: {
        userId: user.id,
        journalEntryId: journalEntry.id,
        level: prompt.level,
        title: prompt.title,
        context: prompt.context,
        materials: prompt.materialsAndPreparation,
        execution: prompt.execution,
        integration: prompt.integration,
        targetPattern: prompt.targetPattern,
      },
    })

    return privateJson(buildLegacyPromptResponse({
      journalEntryId: journalEntry.id,
      safety,
      analysis,
      prompt: saved,
    }))
  } catch (error) {
    const accessError = getJournalAccessError(error)
    if (accessError) {
      return privateJson({ error: accessError.error, code: accessError.code }, { status: accessError.status })
    }
    const apiError = readPrivateApiError(error, { fallback: "Unable to generate personalized prompt." })
    return privateJson({ error: apiError.error }, { status: apiError.status })
  }
}
