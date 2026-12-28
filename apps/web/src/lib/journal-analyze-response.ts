import { buildPublicDimensionRationale } from "@/lib/dimension-rationale"

type JournalAnalyzeResult = {
  journalEntry?: { id: string } | null
  safety: {
    severity: string
    flags?: string[]
    allowReflectiveFlow?: boolean
  }
  analysis?: { summary?: string | null } | null
  avatarResponse: {
    openingLine?: string | null
    mirror?: string | null
    patternName?: string | null
    contradiction?: string | null
    socraticQuestion?: string | null
    integrationStep?: string | null
    closingLine?: string | null
  }
  prompt: {
    title: string
    context: string
    materials?: string | null
    execution: string
    integration: string
  } | null
  progression: {
    levelChanged: boolean
    stageChanged: boolean
    newLevel: number
    newStage: number
    previousLevel: number
    previousStage: number
  }
  reflectionSessionId?: string | null
  dimensionSelection?: {
    selectorVersion: string
    doctrineVersion: string
    policySource: string
    orderingPolicy: string
    handlingPreference: string
    safetyMode: string
    selected: Array<{
      dimension: string
      order: number
      depth: number
      reasonCodes: string[]
      evidenceRefs: Array<{ source: string; signal: string }>
      observerVantage: boolean
    }>
    suppressed: Array<{ dimension: string; reasonCode: string }>
    returningContext: { eligible: boolean; used: boolean; reason: string }
  }
  councilSession?: {
    id: string
    observerSignal?: unknown
    messages?: Array<{
      id: string
      role: string
      displayName: string
      lens: string
      content: string
      confidence: number
      abstained: boolean
    }>
    synthesis?: {
      integratorQuestion: string
      integrationStep: string
      coreTension?: string | null
    } | null
  } | null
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

export function buildJournalAnalyzeResponse(result: JournalAnalyzeResult) {
  const grounding = result.safety.severity === "high"
    || result.safety.allowReflectiveFlow === false
    || result.dimensionSelection?.safetyMode === "plain_grounding"
  return {
    journalEntry: result.journalEntry ? { id: result.journalEntry.id } : null,
    safety: {
      severity: result.safety.severity,
      flags: result.safety.flags ?? [],
      allowReflectiveFlow: !grounding,
    },
    analysis: !grounding && result.analysis ? { summary: result.analysis.summary ?? "" } : null,
    avatarResponse: {
      openingLine: result.avatarResponse.openingLine ?? null,
      mirror: result.avatarResponse.mirror ?? null,
      patternName: result.avatarResponse.patternName ?? null,
      contradiction: result.avatarResponse.contradiction ?? null,
      socraticQuestion: result.avatarResponse.socraticQuestion ?? null,
      integrationStep: result.avatarResponse.integrationStep ?? null,
      closingLine: result.avatarResponse.closingLine ?? null,
    },
    prompt: grounding || !result.prompt ? null : {
      title: result.prompt.title,
      context: result.prompt.context,
      materials: result.prompt.materials ?? null,
      execution: result.prompt.execution,
      integration: result.prompt.integration,
    },
    dimensionRationale: grounding ? null : buildPublicDimensionRationale(
      result.dimensionSelection,
      result.reflectionSessionId,
    ),
    sourceProvenance: !grounding && result.sourceProvenance
      ? {
          sourceMode: result.sourceProvenance.sourceMode,
          message: result.sourceProvenance.message,
          pilotScope: result.sourceProvenance.pilotScope,
          sources: result.sourceProvenance.sources.map((source) => ({
            id: source.id,
            title: source.title,
            rank: source.rank,
            score: source.score,
            matchedTerms: source.matchedTerms,
            matchedFields: source.matchedFields,
            allowedUse: source.allowedUse,
            displayExcerpt: source.displayExcerpt,
          })),
        }
      : undefined,
  }
}
