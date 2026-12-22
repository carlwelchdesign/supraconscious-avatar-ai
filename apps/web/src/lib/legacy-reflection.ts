import {
  analyzeEntry,
  classifyJournalSafety,
  EntryAnalysisSchema,
  JournalAnalyzeRequestSchema,
  resolveDimensionHandlingPreference,
  selectDimensions,
  shouldShortCircuitReflection,
  type EntryAnalysis,
  type SafetyCheck,
} from "@inner-avatar/ai"
import { resolveResponseLanguage, type ResponseLanguage } from "@inner-avatar/ai/response-language"
import { prisma } from "@inner-avatar/db"
import { z } from "zod"
import { prepareJournalSubmission } from "./journal-submission"

export type LegacyJournalEntry = Awaited<ReturnType<typeof resolveLegacyJournalEntry>>

const legacySubmission = z.object({
  journalEntryId: z.string().min(1).optional(),
  entryId: z.string().min(1).optional(),
  text: JournalAnalyzeRequestSchema.shape.text.optional(),
  handlingPreference: JournalAnalyzeRequestSchema.shape.handlingPreference,
}).refine((data) => data.journalEntryId || data.entryId || data.text, {
  message: "Provide journalEntryId, entryId, or text.",
})

export async function prepareLegacyReflection(
  user: { id: string; avatarTone: string; intensityLevel: number; preferredLanguage?: string | null },
  json: unknown,
) {
  const body = legacySubmission.parse(json)
  const journalEntryId = body.journalEntryId ?? body.entryId
  const responseLanguage = resolveResponseLanguage(user.preferredLanguage)
  // When an ID is supplied, the owned entry is authoritative, even if the request also contains text.
  const submission = !journalEntryId && body.text ? await prepareJournalSubmission(body.text, responseLanguage) : null
  if (submission && !submission.allowed) return submission
  const journalEntry = await resolveLegacyJournalEntry({ userId: user.id, journalEntryId, text: body.text })
  const decision = submission ?? await prepareJournalSubmission(journalEntry.rawText, responseLanguage)
  if (!decision.allowed) return decision
  const safety = decision.precomputedSafety ?? await classifyJournalSafety(journalEntry.rawText, responseLanguage)
  const analysis = shouldShortCircuitReflection(safety) ? null : await getOrCreateEntryAnalysis({
    userId: user.id, journalEntry, safety, responseLanguage,
  })
  const dimensionSelection = selectDimensions({
    text: journalEntry.rawText,
    analysis,
    safety,
    handlingPreference: resolveDimensionHandlingPreference(user, body),
    preferredIntensity: user.intensityLevel,
  })
  return { allowed: true as const, journalEntry, responseLanguage, safety, analysis, dimensionSelection }
}

export async function resolveLegacyJournalEntry({
  userId,
  journalEntryId,
  text,
}: {
  userId: string
  journalEntryId?: string
  text?: string
}) {
  if (journalEntryId) {
    const entry = await prisma.journalEntry.findFirst({
      where: { id: journalEntryId, userId },
      include: { analysis: true },
    })

    if (!entry) throw new Error("Journal entry not found.")
    return entry
  }

  return prisma.journalEntry.create({
    data: {
      userId,
      rawText: text ?? "",
      inputMode: "text",
      isDraft: false,
    },
    include: { analysis: true },
  })
}

export async function getOrCreateEntryAnalysis({
  userId,
  journalEntry,
  safety,
  responseLanguage,
}: {
  userId: string
  journalEntry: LegacyJournalEntry
  safety: SafetyCheck
  responseLanguage?: ResponseLanguage
}) {
  const existingAnalysis = readExistingAnalysis(journalEntry.analysis)
  if (existingAnalysis) return existingAnalysis

  const analysis = await analyzeEntry(journalEntry.rawText, safety, responseLanguage)

  await prisma.entryAnalysis.upsert({
    where: { journalEntryId: journalEntry.id },
    update: buildAnalysisData(analysis),
    create: {
      journalEntryId: journalEntry.id,
      userId,
      ...buildAnalysisData(analysis),
    },
  })

  return analysis
}

function readExistingAnalysis(analysis: LegacyJournalEntry["analysis"]): EntryAnalysis | null {
  if (!analysis) return null

  return EntryAnalysisSchema.parse({
    emotionalSignals: analysis.emotionalSignals,
    languageMarkers: analysis.languageMarkers,
    behavioralPatterns: analysis.behavioralPatterns,
    contradictionSignals: analysis.contradictionSignals,
    avoidanceSignals: analysis.avoidanceSignals,
    suggestedLevel: analysis.suggestedLevel,
    safetyFlags: analysis.safetyFlags,
    summary: analysis.summary,
  })
}

function buildAnalysisData(analysis: EntryAnalysis) {
  return {
    emotionalSignals: analysis.emotionalSignals,
    languageMarkers: analysis.languageMarkers,
    behavioralPatterns: analysis.behavioralPatterns,
    contradictionSignals: analysis.contradictionSignals,
    avoidanceSignals: analysis.avoidanceSignals,
    intensityScore: analysis.emotionalSignals.intensity,
    suggestedLevel: analysis.suggestedLevel,
    safetyFlags: analysis.safetyFlags,
    summary: analysis.summary,
  }
}
