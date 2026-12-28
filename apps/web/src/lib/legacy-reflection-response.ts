type SafetyRecord = {
  severity: string
  flags?: string[]
  allowReflectiveFlow?: boolean
  recommendedAction?: string
  userMessage?: string
}

type AnalysisRecord = {
  summary?: string | null
  suggestedLevel?: number
  emotionalSignals?: unknown
  behavioralPatterns?: unknown
}

type AvatarResponseRecord = {
  id?: string
  openingLine?: string | null
  mirror?: string | null
  patternName?: string | null
  contradiction?: string | null
  socraticQuestion?: string | null
  integrationStep?: string | null
  closingLine?: string | null
}

type PromptRecord = {
  id?: string
  title: string
  context: string
  materials?: string | null
  execution: string
  integration: string
  targetPattern?: string | null
}

export function buildLegacyAvatarResponse(input: {
  journalEntryId: string
  safety: SafetyRecord
  analysis: AnalysisRecord | null
  avatarResponse: AvatarResponseRecord
}) {
  return {
    journalEntryId: input.journalEntryId,
    safety: projectSafety(input.safety),
    analysis: input.analysis && !isGrounding(input.safety) ? projectAnalysis(input.analysis) : null,
    avatarResponse: {
      id: input.avatarResponse.id,
      openingLine: input.avatarResponse.openingLine ?? null,
      mirror: input.avatarResponse.mirror ?? null,
      patternName: input.avatarResponse.patternName ?? null,
      contradiction: input.avatarResponse.contradiction ?? null,
      socraticQuestion: input.avatarResponse.socraticQuestion ?? null,
      integrationStep: input.avatarResponse.integrationStep ?? null,
      closingLine: input.avatarResponse.closingLine ?? null,
    },
    legacyNotice: "For the active guided reflection flow, use /api/journal/analyze.",
  }
}

export function buildLegacyPromptResponse(input: {
  journalEntryId: string
  safety: SafetyRecord
  analysis: AnalysisRecord | null
  prompt: PromptRecord | null
}) {
  return {
    journalEntryId: input.journalEntryId,
    safety: projectSafety(input.safety),
    analysis: input.analysis && !isGrounding(input.safety) ? projectAnalysis(input.analysis) : null,
    prompt: !input.prompt || isGrounding(input.safety) ? null : {
      id: input.prompt.id,
      title: input.prompt.title,
      context: input.prompt.context,
      materials: input.prompt.materials ?? null,
      execution: input.prompt.execution,
      integration: input.prompt.integration,
      targetPattern: input.prompt.targetPattern ?? null,
    },
    legacyNotice: "For the active guided reflection flow, use /api/journal/analyze.",
  }
}

function isGrounding(safety: SafetyRecord) {
  return safety.severity === "high" || safety.allowReflectiveFlow === false
}

function projectSafety(safety: SafetyRecord) {
  return {
    severity: safety.severity,
    flags: safety.flags ?? [],
    allowReflectiveFlow: !isGrounding(safety),
    recommendedAction: safety.recommendedAction,
    userMessage: safety.userMessage,
  }
}

function projectAnalysis(analysis: AnalysisRecord) {
  return {
    summary: analysis.summary ?? "",
    suggestedLevel: analysis.suggestedLevel ?? null,
    emotionalSignals: analysis.emotionalSignals,
    behavioralPatterns: analysis.behavioralPatterns,
  }
}
