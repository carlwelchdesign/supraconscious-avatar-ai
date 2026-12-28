import {
  analyzeEntry,
} from "./analyze-entry.js"
import { generateAvatarResponse } from "./generate-avatar-response.js"
import { generateCouncilRun } from "./generate-council-run.js"
import { generateSymbolicPrompt } from "./generate-symbolic-prompt.js"
import { retrieveCouncilContext } from "./source-context.js"
import { buildGraphRagContext, type GraphRagContext } from "./reasoning-ontology.js"
import { buildSourceProvenanceMessage, SOURCE_PROVENANCE_PILOT_SCOPE } from "./source-provenance.js"
import { shouldWritePatternMemory, updatePatternMemory } from "./pattern-memory.js"
import { checkAndAdvanceProgression } from "./progression.js"
import { classifyJournalSafety } from "./safety-classifier.js"
import { buildCrisisGroundingContent, shouldShortCircuitReflection } from "./safety-policy.js"
import { validateCouncilRunForPilot } from "./council-pilot-validator.js"
import { buildCouncilPromptVersion, resolveCouncilPromptTemplate } from "./council-prompt-template.js"
import { readFounderCalibrationScenario, type FounderCalibrationScenario } from "./founder-calibration-scenarios.js"
import {
  DIMENSION_SELECTOR_VERSION,
  selectDimensions,
  visibleDimensions,
  type DimensionHandlingPreference,
  type DimensionSelection,
} from "./dimension-selection.js"
import { DOCTRINE_CONTRACT_VERSION } from "./doctrine-contract.js"
import { FOUNDER_CONTEXT_APPROVED_CHECKSUMS } from "./founder-context-registry.js"
import type { SafetyCheck } from "./schemas.js"
import { resolveResponseLanguage, type ResponseLanguage } from "@inner-avatar/ai/response-language"
import {
  buildGenerationTraceLangSmithMetadata,
  recordLangSmithEvent,
  withLangSmithRun,
  type LangSmithTraceContext,
} from "./langsmith-observability.js"
import { emitPilotEvent, hashPilotInput } from "./pilot-events.js"
import { prisma } from "@inner-avatar/db"
import { isRetryableReflectionProviderError, ReflectionUnavailableError } from "./openai.js"

export class DraftUnavailableError extends Error {}

export type CouncilReflectionUser = {
  id: string
  avatarTone: string
  intensityLevel: number
  currentLevel: number
  avatarStage: number
  patternMemoryEnabled: boolean
  preferredLanguage?: string | null
}

export type CouncilReflectionInput = {
  text: string
  /** Internal result from the server's submission check. Never accept this from the request body. */
  precomputedSafety?: SafetyCheck
  draftId?: string
  preserveDraftUntilComplete?: boolean
  inputMode?: "text" | "voice"
  councilModeEnabled: boolean
  ragEnabled: boolean
  calibrationScenario?: FounderCalibrationScenario
  requestId?: string
  responseLanguage?: ResponseLanguage
  handlingPreference?: DimensionHandlingPreference
  /** Legacy compatibility only. Active reflection always sets this to false. */
  personaStageProgressionEnabled?: boolean
}

/**
 * Legacy orchestration implementation retained for historical/internal tooling.
 * Production clients must call runActiveReflection(), which fail-closes council
 * orchestration and persona-stage progression before reaching this service.
 */
export async function runCouncilReflection(user: CouncilReflectionUser, input: CouncilReflectionInput) {
  const { value } = await withLangSmithRun("inner-council.reflection", {
    requestId: input.requestId,
    userId: user.id,
    inputHash: hashPilotInput(input.text),
    inputMode: input.inputMode ?? "text",
    councilModeEnabled: input.councilModeEnabled,
    ragEnabled: input.ragEnabled,
    calibrationScenario: readFounderCalibrationScenario(input.calibrationScenario),
    responseLanguage: resolveReflectionLanguage(user, input),
  }, async (langsmith) => {
    const inputMode = input.inputMode ?? "text"
    const write = buildJournalEntryCreateArgs(user.id, input.text, inputMode)
    const draftId = input.preserveDraftUntilComplete ? input.draftId : undefined
    const updated = draftId && await prisma.journalEntry.updateMany({
      where: { id: draftId, userId: user.id, isDraft: true },
      data: { rawText: input.text, inputMode },
    })
    // A previous tab may already have discarded or completed the draft.
    // A stale reference must not prevent access to immediate support.
    if (draftId && updated && !updated.count) {
      const safety = input.precomputedSafety ?? await classifyJournalSafety(input.text, resolveReflectionLanguage(user, input))
      if (!shouldShortCircuitReflection(safety)) throw new DraftUnavailableError()
      input = { ...input, precomputedSafety: safety }
    }
    const entry = draftId && updated && updated.count === 1
      ? { id: draftId }
      : await prisma.journalEntry.create({
          ...write,
          data: { ...write.data, isDraft: input.preserveDraftUntilComplete ?? false },
        })

    try {
      const result = await runCouncilReflectionInternal(user, input, langsmith, entry)
      if (input.preserveDraftUntilComplete) {
        await prisma.journalEntry.update({ where: { id: entry.id }, data: { isDraft: false } })
      }
      return result
    } catch (error) {
      if (input.preserveDraftUntilComplete && isRetryableReflectionProviderError(error)) {
        throw new ReflectionUnavailableError(entry.id, { cause: error })
      }
      throw error
    }
  })

  return value
}

async function runCouncilReflectionInternal(
  user: CouncilReflectionUser,
  input: CouncilReflectionInput,
  langsmith: LangSmithTraceContext,
  journalEntry: { id: string },
) {
  const responseLanguage = resolveReflectionLanguage(user, input)
  const calibrationScenario = readFounderCalibrationScenario(input.calibrationScenario)
  const featureFlags = {
    council_mode: input.councilModeEnabled,
    rag_enabled: input.ragEnabled,
  }
  const inputMode = input.inputMode ?? "text"
  recordLangSmithEvent(langsmith, "journal_submitted", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputHash: hashPilotInput(input.text),
    inputMode,
    wordCount: input.text.trim().split(/\s+/).filter(Boolean).length,
    calibrationScenario,
  })

  await emitPilotEvent({
    eventName: "journal_submitted",
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputText: input.text,
    featureFlags,
    requestId: input.requestId,
    properties: { inputMode, wordCount: input.text.trim().split(/\s+/).filter(Boolean).length, calibrationScenario },
  })

  const safetyStart = Date.now()
  const safety = input.precomputedSafety ?? await classifyJournalSafety(input.text, responseLanguage)
  const safetyLatencyMs = Date.now() - safetyStart
  recordLangSmithEvent(langsmith, "safety_classified", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputHash: hashPilotInput(input.text),
    safetySeverity: safety.severity,
    flags: safety.flags,
    allowReflectiveFlow: safety.allowReflectiveFlow,
    latencyMs: safetyLatencyMs,
    calibrationScenario,
  })
  await emitPilotEvent({
    eventName: "safety_classified",
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputText: input.text,
    safetySeverity: safety.severity,
    featureFlags,
    requestId: input.requestId,
    properties: { flags: safety.flags, allowReflectiveFlow: safety.allowReflectiveFlow, calibrationScenario },
  })

  if (safety.severity !== "none") {
    await prisma.safetyEvent.create({
      data: {
        userId: user.id,
        journalEntryId: journalEntry.id,
        severity: safety.severity,
        flags: safety.flags,
        recommendedAction: safety.recommendedAction,
      },
    })
  }

  if (shouldShortCircuitReflection(safety)) {
    const dimensionSelection = selectDimensions({
      text: input.text,
      safety,
      handlingPreference: resolveDimensionHandlingPreference(user, input),
      preferredIntensity: user.intensityLevel,
    })
    const grounding = buildCrisisGroundingContent(safety, responseLanguage)
    const avatarResponse = await prisma.avatarResponse.create({
      data: {
        userId: user.id,
        journalEntryId: journalEntry.id,
        openingLine: grounding.openingLine,
        mirror: grounding.userMessage,
        patternName: grounding.patternName,
        socraticQuestion: grounding.immediateAction,
        integrationStep: grounding.connectionAction,
        closingLine: grounding.closingLine,
      },
    })

    const reflectionSession = await persistV2ReflectionSession(
      user.id,
      journalEntry.id,
      safety,
      dimensionSelection,
    )

    await prisma.generationTrace.create({
      data: {
        userId: user.id,
        reflectionSessionId: reflectionSession.id,
        traceType: "safety",
        inputHash: hashPilotInput(input.text),
        outputJson: {
          ...safety,
          langsmith: buildGenerationTraceLangSmithMetadata(langsmith, {
            step: "safety_bypass",
            requestId: input.requestId,
            journalEntryId: journalEntry.id,
            safetySeverity: safety.severity,
            latencyMs: safetyLatencyMs,
          }),
        },
        validationStatus: "safety_bypass",
        latencyMs: safetyLatencyMs,
      },
    })

    await persistDimensionSelectionTrace(user.id, journalEntry.id, input.text, dimensionSelection, reflectionSession.id)

    await emitPilotEvent({
      eventName: "council_response_finalized",
      userId: user.id,
      journalEntryId: journalEntry.id,
      inputText: input.text,
      sourceMode: "none",
      safetySeverity: safety.severity,
      featureFlags,
      requestId: input.requestId,
      properties: { safetyBypass: true, calibrationScenario },
    })

    return {
      journalEntry,
      safety,
      analysis: null,
      avatarResponse,
      prompt: null,
      progression: unchangedProgression(user),
      dimensionSelection,
      reflectionSessionId: reflectionSession.id,
    }
  }

  const analysisStart = Date.now()
  const analysis = await analyzeEntry(input.text, safety, responseLanguage)
  const analysisLatencyMs = Date.now() - analysisStart
  recordLangSmithEvent(langsmith, "entry_analyzed", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputHash: hashPilotInput(input.text),
    safetySeverity: safety.severity,
    suggestedLevel: analysis.suggestedLevel,
    intensityScore: analysis.emotionalSignals.intensity,
    patternCount: analysis.behavioralPatterns.length,
    latencyMs: analysisLatencyMs,
    calibrationScenario,
  })

  if (input.councilModeEnabled) {
    return runCouncilMode(user, input, journalEntry, safety, analysis, featureFlags, {
      safetyLatencyMs,
      analysisLatencyMs,
    }, langsmith)
  }

  const dimensionSelection = selectDimensions({
    text: input.text,
    safety,
    analysis,
    handlingPreference: resolveDimensionHandlingPreference(user, input),
    preferredIntensity: user.intensityLevel,
  })
  recordLangSmithEvent(langsmith, "dimensions_selected", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    selectorVersion: dimensionSelection.selectorVersion,
    doctrineVersion: dimensionSelection.doctrineVersion,
    selectedDimensions: dimensionSelection.selected.map((item) => item.dimension),
    selectedDepths: dimensionSelection.selected.map((item) => item.depth),
    safetyMode: dimensionSelection.safetyMode,
    handlingPreference: dimensionSelection.handlingPreference,
    returningContextUsed: dimensionSelection.returningContext.used,
  })

  const [avatar, prompt] = await Promise.all([
    generateAvatarResponse(input.text, analysis, safety, {
      tone: user.avatarTone,
      intensity: user.intensityLevel,
      language: responseLanguage,
      dimensionSelection,
    }),
    dimensionSelection.safetyMode === "reflective"
      ? generateSymbolicPrompt(analysis, safety, responseLanguage, { journalEntry: input.text, dimensionSelection })
      : null,
  ])

  const visibleSelection = visibleDimensions(dimensionSelection, avatar.mirror, safety)
  const [avatarResponse, generatedPrompt, storedAnalysis] = await Promise.all([
    prisma.avatarResponse.create({
      data: {
        userId: user.id,
        journalEntryId: journalEntry.id,
        openingLine: avatar.openingLine,
        mirror: avatar.mirror,
        patternName: avatar.patternName,
        contradiction: avatar.contradiction,
        socraticQuestion: avatar.socraticQuestion,
        integrationStep: avatar.integrationStep,
        closingLine: avatar.closingLine,
      },
    }),
    prompt ? prisma.generatedPrompt.create({ data: buildPromptData(user.id, journalEntry.id, prompt) }) : null,
    prisma.entryAnalysis.create({
      data: buildAnalysisData(user.id, journalEntry.id, analysis),
    }),
    maybeUpdateMemory(user, journalEntry.id, analysis),
  ])

  const reflectionSession = await persistV2ReflectionSession(
    user.id,
    journalEntry.id,
    safety,
    visibleSelection,
    {
      synthesisStatement: avatar.mirror,
      socraticQuestion: avatar.socraticQuestion,
      embodimentInvitation: avatar.integrationStep,
    },
  )
  await persistDimensionSelectionTrace(user.id, journalEntry.id, input.text, dimensionSelection, reflectionSession.id)

  const progression = input.personaStageProgressionEnabled === false
    ? unchangedProgression(user)
    : await checkAndAdvanceProgression(user.id, user.currentLevel, user.avatarStage)

  return {
    journalEntry,
    safety,
    analysis: storedAnalysis,
    avatarResponse,
    prompt: generatedPrompt,
    progression,
    dimensionSelection: visibleSelection,
    reflectionSessionId: reflectionSession.id,
  }
}

export function buildJournalEntryCreateArgs(userId: string, rawText: string, inputMode: "text" | "voice") {
  return {
    data: {
      userId,
      rawText,
      inputMode,
    },
    select: { id: true },
  } as const
}

function unchangedProgression(user: CouncilReflectionUser) {
  return {
    levelChanged: false,
    stageChanged: false,
    newLevel: user.currentLevel,
    newStage: user.avatarStage,
    previousLevel: user.currentLevel,
    previousStage: user.avatarStage,
  }
}

export function resolveDimensionHandlingPreference(
  user: Pick<CouncilReflectionUser, "avatarTone" | "intensityLevel">,
  input: Pick<CouncilReflectionInput, "handlingPreference">,
): DimensionHandlingPreference {
  if (input.handlingPreference) return input.handlingPreference
  if (user.avatarTone.toLowerCase().includes("gentle") || user.intensityLevel <= 2) return "gentler"
  return "standard"
}

function persistDimensionSelectionTrace(
  userId: string,
  journalEntryId: string,
  text: string,
  selection: DimensionSelection,
  reflectionSessionId?: string,
) {
  return prisma.generationTrace.create({
    data: {
      userId,
      reflectionSessionId,
      traceType: "dimension_selection",
      promptVersion: DIMENSION_SELECTOR_VERSION,
      inputHash: hashPilotInput(text),
      outputJson: {
        dimensionSelection: selection,
        doctrineVersion: DOCTRINE_CONTRACT_VERSION,
      },
      validationStatus: selection.safetyMode === "plain_grounding" ? "grounding_redirect" : "selected",
    },
  })
}

function persistV2ReflectionSession(
  userId: string,
  journalEntryId: string,
  safety: SafetyCheck,
  selection: DimensionSelection,
  guide?: {
    synthesisStatement: string
    socraticQuestion: string
    embodimentInvitation: string
  },
) {
  return prisma.$transaction(async (tx) => {
    const doctrineVersion = await tx.doctrineVersion.upsert({
      where: { version: DOCTRINE_CONTRACT_VERSION },
      update: {},
      create: {
        version: DOCTRINE_CONTRACT_VERSION,
        contentChecksum: FOUNDER_CONTEXT_APPROVED_CHECKSUMS.foundational_consciousness_architecture_v1,
        approvalState: "founder_supplied",
        metadata: {
          source: "foundational_consciousness_architecture_v1",
          engineeringRegistrationOnly: true,
        },
      },
    })

    return tx.reflectionSession.create({
      data: {
        userId,
        journalEntryId,
        doctrineVersionId: doctrineVersion.id,
        responseMode: selection.safetyMode === "plain_grounding" ? "grounding" : "guide",
        status: selection.safetyMode === "plain_grounding" ? "grounded" : "completed",
        safetySnapshot: {
          severity: safety.severity,
          flags: safety.flags,
          recommendedAction: safety.recommendedAction,
          allowReflectiveFlow: safety.allowReflectiveFlow,
        },
        selectorVersion: selection.selectorVersion,
        selectionPolicy: selection.policySource,
        completedAt: new Date(),
        dimensions: {
          create: selection.selected.map((item) => ({
            dimension: item.dimension,
            displayOrder: item.order,
            depth: item.depth,
            reasonCodes: item.reasonCodes,
            evidenceRefs: item.evidenceRefs,
            epistemicStatus: "selected",
          })),
        },
        guideSynthesis: guide
          ? {
              create: {
                guideVersion: DOCTRINE_CONTRACT_VERSION,
                synthesisStatement: guide.synthesisStatement,
                socraticQuestion: guide.socraticQuestion,
                embodimentInvitation: guide.embodimentInvitation,
                validationStatus: "generated",
              },
            }
          : undefined,
      },
    })
  })
}

async function runCouncilMode(
  user: CouncilReflectionUser,
  input: CouncilReflectionInput,
  journalEntry: { id: string },
  safety: Awaited<ReturnType<typeof classifyJournalSafety>>,
  analysis: Awaited<ReturnType<typeof analyzeEntry>>,
  featureFlags: Record<string, boolean>,
  timings: { safetyLatencyMs: number; analysisLatencyMs: number },
  langsmith: LangSmithTraceContext,
) {
  const responseLanguage = resolveReflectionLanguage(user, input)
  const calibrationScenario = readFounderCalibrationScenario(input.calibrationScenario)
  const graphRagStart = Date.now()
  const graphRagContext = await safelyBuildGraphRagContext(input.text, analysis, input.ragEnabled, graphRagStart)
  const retrievalStart = Date.now()
  const sourceContext = input.ragEnabled
    ? await retrieveCouncilContext(input.text, {
        safetySeverity: safety.severity,
        boostedSourceChunkIds: graphRagContext.enabled ? graphRagContext.sourceChunkIds : [],
      })
    : []
  const retrievalLatencyMs = Date.now() - retrievalStart
  const sourceMode = input.ragEnabled
    ? sourceContext.length > 0 ? "rag" : "no_eligible_source"
    : "none"
  const promptGraphRagContext = sourceContext.length > 0 && graphRagContext.trace.status === "selected"
    ? graphRagContext
    : null
  recordLangSmithEvent(langsmith, "rag_retrieved", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputHash: hashPilotInput(input.text),
    sourceMode,
    safetySeverity: safety.severity,
    selectedCount: sourceContext.length,
    ontologyAssisted: Boolean(promptGraphRagContext),
    ontologyStatus: graphRagContext.trace.status,
    ontologySelectedConceptCount: graphRagContext.trace.selectedConceptIds.length,
    ontologySelectedRelationshipCount: graphRagContext.trace.selectedRelationshipIds.length,
    ontologySelectedSourceChunkCount: graphRagContext.trace.selectedSourceChunkIds.length,
    selectedSources: sourceContext.map((chunk) => ({
      id: chunk.id,
      sourceDocumentId: chunk.sourceDocumentId,
      title: chunk.title,
      rank: chunk.rank,
      score: chunk.score,
      matchedTerms: chunk.matchedTerms,
      matchedFields: chunk.matchedFields,
      sourcePolicyVersion: chunk.sourcePolicyVersion,
    })),
    latencyMs: retrievalLatencyMs,
    calibrationScenario,
  })

  if (input.ragEnabled) {
    await emitPilotEvent({
      eventName: "rag_retrieved",
      userId: user.id,
      journalEntryId: journalEntry.id,
      inputText: input.text,
      sourceMode,
      safetySeverity: safety.severity,
      featureFlags,
      requestId: input.requestId,
      properties: {
        selectedCount: sourceContext.length,
        latencyMs: retrievalLatencyMs,
        calibrationScenario,
        ontologyAssisted: Boolean(promptGraphRagContext),
        ontologyStatus: graphRagContext.trace.status,
        ontologySelectedConceptCount: graphRagContext.trace.selectedConceptIds.length,
        ontologySelectedRelationshipCount: graphRagContext.trace.selectedRelationshipIds.length,
      },
    })
  }

  await emitPilotEvent({
    eventName: "council_run_started",
    userId: user.id,
    journalEntryId: journalEntry.id,
    inputText: input.text,
    sourceMode,
    safetySeverity: safety.severity,
    featureFlags,
    requestId: input.requestId,
    properties: { calibrationScenario },
  })

  const councilPromptTemplate = await resolveCouncilPromptTemplate()
  const councilPromptVersion = buildCouncilPromptVersion(councilPromptTemplate)
  recordLangSmithEvent(langsmith, "prompt_resolved", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    promptKey: councilPromptTemplate.key,
    promptVersion: councilPromptVersion,
    promptSource: councilPromptTemplate.source,
    calibrationScenario,
  })
  const councilStart = Date.now()
  const councilRun = await generateCouncilRun(input.text, analysis, safety, {
    tone: user.avatarTone,
    intensity: user.intensityLevel,
    currentLevel: user.currentLevel,
    avatarStage: user.avatarStage,
    sourceContext,
    graphRagContext: promptGraphRagContext,
    promptTemplate: councilPromptTemplate,
    language: responseLanguage,
  })
  const councilLatencyMs = Date.now() - councilStart
  const validation = validateCouncilRunForPilot(councilRun, { sourceContext, safety, sourceMode })
  recordLangSmithEvent(langsmith, "council_validated", {
    requestId: input.requestId,
    userId: user.id,
    journalEntryId: journalEntry.id,
    sourceMode,
    safetySeverity: safety.severity,
    model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
    promptVersion: councilPromptVersion,
    validationStatus: validation.passed ? "validated" : "pilot_validation_failed",
    failedRules: validation.failedRules,
    warnings: validation.warnings,
    citationCoverage: validation.citationCoverage,
    evidenceCoverage: validation.evidenceCoverage,
    ontologyAssisted: Boolean(promptGraphRagContext),
    selectedOntologyConceptIds: promptGraphRagContext?.trace.selectedConceptIds ?? [],
    selectedOntologyRelationshipIds: promptGraphRagContext?.trace.selectedRelationshipIds ?? [],
    latencyMs: councilLatencyMs,
    calibrationScenario,
  })
  const dimensionSelection = selectDimensions({
    text: input.text,
    safety,
    analysis,
    handlingPreference: resolveDimensionHandlingPreference(user, input),
    preferredIntensity: user.intensityLevel,
  })
  const prompt = dimensionSelection.safetyMode === "reflective"
    ? await generateSymbolicPrompt(analysis, safety, responseLanguage, { journalEntry: input.text, dimensionSelection })
    : null
  const storedAnalysis = await prisma.entryAnalysis.create({
    data: buildAnalysisData(user.id, journalEntry.id, analysis),
  })
  const retrievalTraceCreates = buildRetrievalTraceCreates(user.id, input.text, sourceContext, input.ragEnabled, retrievalLatencyMs, langsmith, input.requestId)
  const graphRagTraceCreate = buildGraphRagTraceCreate(user.id, input.text, graphRagContext, promptGraphRagContext, langsmith, input.requestId)

  const councilSession = await prisma.councilSession.create({
    data: {
      userId: user.id,
      journalEntryId: journalEntry.id,
      status: validation.passed ? "completed" : "completed_with_warnings",
      observerSignal: councilRun.observer,
      safetySnapshot: safety,
      sourceMode,
      messages: {
        create: councilRun.messages.map((message) => ({
          role: message.role,
          displayName: message.displayName,
          lens: message.lens,
          content: message.content,
          evidence: message.evidence,
          confidence: message.confidence,
          riskLevel: message.riskLevel,
          abstained: message.abstained,
          abstainReason: message.abstainReason || null,
          sourceChunkIds: message.sourceChunkIds,
        })),
      },
      synthesis: {
        create: {
          guideName: councilRun.synthesis.guideName,
          openingLine: councilRun.synthesis.openingLine,
          coreTension: councilRun.synthesis.coreTension,
          integratorQuestion: councilRun.synthesis.integratorQuestion,
          integrationStep: councilRun.synthesis.integrationStep,
          closingLine: councilRun.synthesis.closingLine,
          sourceChunkIds: councilRun.synthesis.sourceChunkIds,
        },
      },
      generationTraces: {
        create: [
          {
            userId: user.id,
            traceType: "safety",
            inputHash: hashPilotInput(input.text),
            outputJson: {
              ...safety,
              langsmith: buildGenerationTraceLangSmithMetadata(langsmith, {
                step: "safety",
                requestId: input.requestId,
                journalEntryId: journalEntry.id,
                safetySeverity: safety.severity,
                latencyMs: timings.safetyLatencyMs,
              }),
            },
            validationStatus: "validated",
            latencyMs: timings.safetyLatencyMs,
          },
          {
            userId: user.id,
            traceType: "analysis",
            inputHash: hashPilotInput(input.text),
            outputJson: {
              summary: analysis.summary,
              suggestedLevel: analysis.suggestedLevel,
              langsmith: buildGenerationTraceLangSmithMetadata(langsmith, {
                step: "analysis",
                requestId: input.requestId,
                journalEntryId: journalEntry.id,
                suggestedLevel: analysis.suggestedLevel,
                intensityScore: analysis.emotionalSignals.intensity,
                patternCount: analysis.behavioralPatterns.length,
                latencyMs: timings.analysisLatencyMs,
              }),
            },
            validationStatus: "validated",
            latencyMs: timings.analysisLatencyMs,
          },
          {
            userId: user.id,
            traceType: "council",
            model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
            promptVersion: councilPromptVersion,
            inputHash: hashPilotInput(input.text),
            outputJson: {
              councilRun,
              pilotValidation: validation,
              promptTemplate: { key: councilPromptTemplate.key, version: councilPromptTemplate.version, source: councilPromptTemplate.source },
              calibration: { scenario: calibrationScenario },
              graphRag: promptGraphRagContext
                ? {
                    assisted: true,
                    selectedConceptIds: promptGraphRagContext.trace.selectedConceptIds,
                    selectedRelationshipIds: promptGraphRagContext.trace.selectedRelationshipIds,
                    selectedSourceChunkIds: promptGraphRagContext.trace.selectedSourceChunkIds,
                    pathSummaries: promptGraphRagContext.trace.pathSummaries,
                  }
                : {
                    assisted: false,
                    status: graphRagContext.trace.status,
                    fallbackReason: graphRagContext.trace.fallbackReason,
                  },
              langsmith: buildGenerationTraceLangSmithMetadata(langsmith, {
                step: "council",
                requestId: input.requestId,
                journalEntryId: journalEntry.id,
                sourceMode,
                safetySeverity: safety.severity,
                promptKey: councilPromptTemplate.key,
                promptVersion: councilPromptVersion,
                promptSource: councilPromptTemplate.source,
                model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
                validationStatus: validation.passed ? "validated" : "pilot_validation_failed",
                failedRules: validation.failedRules,
                warnings: validation.warnings,
                citationCoverage: validation.citationCoverage,
                evidenceCoverage: validation.evidenceCoverage,
                selectedSourceIds: sourceContext.map((chunk) => chunk.id),
                ontologyAssisted: Boolean(promptGraphRagContext),
                selectedOntologyConceptIds: promptGraphRagContext?.trace.selectedConceptIds ?? [],
                selectedOntologyRelationshipIds: promptGraphRagContext?.trace.selectedRelationshipIds ?? [],
                latencyMs: councilLatencyMs,
                calibrationScenario,
              }),
            },
            validationStatus: validation.passed ? "validated" : "pilot_validation_failed",
            latencyMs: councilLatencyMs,
          },
          ...retrievalTraceCreates.map((trace) => ({ ...trace, promptVersion: councilPromptVersion })),
          ...(graphRagTraceCreate ? [{ ...graphRagTraceCreate, promptVersion: councilPromptVersion }] : []),
        ],
      },
    },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      synthesis: true,
    },
  })

  const [avatarResponse, generatedPrompt] = await Promise.all([
    prisma.avatarResponse.create({
      data: {
        userId: user.id,
        journalEntryId: journalEntry.id,
        openingLine: councilRun.synthesis.openingLine,
        mirror: councilRun.synthesis.coreTension,
        patternName: analysis.behavioralPatterns[0]?.label ?? "Inner Council",
        contradiction: councilRun.observer.contradiction,
        socraticQuestion: councilRun.synthesis.integratorQuestion,
        integrationStep: councilRun.synthesis.integrationStep,
        closingLine: councilRun.synthesis.closingLine,
      },
    }),
    prompt ? prisma.generatedPrompt.create({ data: buildPromptData(user.id, journalEntry.id, prompt) }) : null,
    maybeUpdateMemory(user, journalEntry.id, analysis),
  ])

  if (shouldWritePatternMemory(user.patternMemoryEnabled)) {
    await emitPilotEvent({
      eventName: "memory_updated",
      userId: user.id,
      journalEntryId: journalEntry.id,
      councilSessionId: councilSession.id,
      inputText: input.text,
      sourceMode,
      safetySeverity: safety.severity,
      featureFlags,
      requestId: input.requestId,
    })
  }

  await Promise.all([
    emitPilotEvent({
      eventName: "council_response_finalized",
      userId: user.id,
      journalEntryId: journalEntry.id,
      councilSessionId: councilSession.id,
      inputText: input.text,
      sourceMode,
      safetySeverity: safety.severity,
      featureFlags,
      requestId: input.requestId,
      properties: { validationPassed: validation.passed, failedRules: validation.failedRules, calibrationScenario },
    }),
    markFirstPilotSessionComplete(user.id),
  ])

  const progression = await checkAndAdvanceProgression(user.id, user.currentLevel, user.avatarStage)

  return {
    journalEntry,
    safety,
    analysis: storedAnalysis,
    avatarResponse,
    prompt: generatedPrompt,
    progression,
    councilSession,
    pilotValidation: validation,
    sourceProvenance: {
      sourceMode,
      message: buildSourceProvenanceMessage(sourceMode),
      sources: sourceContext.map((chunk) => ({
        id: chunk.id,
        title: chunk.title,
        rank: chunk.rank,
        score: chunk.score,
        matchedTerms: chunk.matchedTerms,
        matchedFields: chunk.matchedFields,
        allowedUse: chunk.allowedUse,
        displayExcerpt: chunk.displayExcerpt,
      })),
      pilotScope: SOURCE_PROVENANCE_PILOT_SCOPE,
    },
  }
}

function resolveReflectionLanguage(user: CouncilReflectionUser, input: CouncilReflectionInput) {
  return resolveResponseLanguage(input.responseLanguage ?? user.preferredLanguage)
}

function buildAnalysisData(userId: string, journalEntryId: string, analysis: Awaited<ReturnType<typeof analyzeEntry>>) {
  return {
    userId,
    journalEntryId,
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

function buildPromptData(userId: string, journalEntryId: string, prompt: Awaited<ReturnType<typeof generateSymbolicPrompt>>) {
  return {
    userId,
    journalEntryId,
    level: prompt.level,
    title: prompt.title,
    context: prompt.context,
    materials: prompt.materialsAndPreparation,
    execution: prompt.execution,
    integration: prompt.integration,
    targetPattern: prompt.targetPattern,
  }
}

async function maybeUpdateMemory(user: CouncilReflectionUser, journalEntryId: string, analysis: Awaited<ReturnType<typeof analyzeEntry>>) {
  return shouldWritePatternMemory(user.patternMemoryEnabled)
    ? updatePatternMemory(user.id, journalEntryId, analysis)
    : Promise.resolve()
}

async function safelyBuildGraphRagContext(
  text: string,
  analysis: Awaited<ReturnType<typeof analyzeEntry>>,
  ragEnabled: boolean,
  startedAt: number,
): Promise<GraphRagContext> {
  if (!ragEnabled) {
    return {
      enabled: false,
      concepts: [],
      relationships: [],
      paths: [],
      gaps: [],
      stakeholderPaths: [],
      bridgeQuestions: [],
      sourceChunkIds: [],
      trace: {
        enabled: false,
        status: "disabled",
        queryTerms: [],
        selectedConceptIds: [],
        selectedRelationshipIds: [],
        selectedSourceChunkIds: [],
        pathSummaries: [],
        fallbackReason: "Source RAG is disabled for this run.",
        latencyMs: Date.now() - startedAt,
      },
    }
  }

  try {
    return await buildGraphRagContext(text, { analysis })
  } catch (error) {
    return {
      enabled: true,
      concepts: [],
      relationships: [],
      paths: [],
      gaps: [],
      stakeholderPaths: [],
      bridgeQuestions: [],
      sourceChunkIds: [],
      trace: {
        enabled: true,
        status: "failed",
        queryTerms: [],
        selectedConceptIds: [],
        selectedRelationshipIds: [],
        selectedSourceChunkIds: [],
        pathSummaries: [],
        fallbackReason: error instanceof Error ? error.message : "GraphRAG retrieval failed.",
        latencyMs: Date.now() - startedAt,
      },
    }
  }
}

function buildGraphRagTraceCreate(
  userId: string,
  text: string,
  graphRagContext: GraphRagContext,
  promptGraphRagContext: GraphRagContext | null,
  langsmith?: LangSmithTraceContext,
  requestId?: string,
) {
  if (graphRagContext.trace.status === "disabled") return null

  return {
    userId,
    traceType: "ontology_retrieval",
    inputHash: hashPilotInput(text),
    outputJson: {
      status: graphRagContext.trace.status,
      enabled: graphRagContext.enabled,
      assisted: Boolean(promptGraphRagContext),
      queryTerms: graphRagContext.trace.queryTerms,
      selectedConceptIds: graphRagContext.trace.selectedConceptIds,
      selectedRelationshipIds: graphRagContext.trace.selectedRelationshipIds,
      selectedSourceChunkIds: graphRagContext.trace.selectedSourceChunkIds,
      pathSummaries: graphRagContext.trace.pathSummaries,
      concepts: graphRagContext.concepts.map((concept) => ({
        id: concept.id,
        label: concept.label,
        score: concept.score,
        evidenceSourceChunkIds: concept.evidence.map((item) => item.sourceChunkId).filter(Boolean),
      })),
      relationships: graphRagContext.relationships.map((relationship) => ({
        id: relationship.id,
        fromLabel: relationship.fromLabel,
        toLabel: relationship.toLabel,
        relationType: relationship.relationType,
        confidence: relationship.confidence,
        score: relationship.score,
      })),
      gaps: graphRagContext.gaps,
      stakeholderPaths: graphRagContext.stakeholderPaths,
      fallbackReason: graphRagContext.trace.fallbackReason,
      langsmith: langsmith
        ? buildGenerationTraceLangSmithMetadata(langsmith, {
            step: "ontology_retrieval",
            requestId,
            status: graphRagContext.trace.status,
            assisted: Boolean(promptGraphRagContext),
            selectedConceptCount: graphRagContext.trace.selectedConceptIds.length,
            selectedRelationshipCount: graphRagContext.trace.selectedRelationshipIds.length,
            selectedSourceChunkCount: graphRagContext.trace.selectedSourceChunkIds.length,
            latencyMs: graphRagContext.trace.latencyMs,
          })
        : undefined,
    },
    validationStatus: promptGraphRagContext ? "selected" : graphRagContext.trace.status,
    fallbackReason: graphRagContext.trace.fallbackReason,
    latencyMs: graphRagContext.trace.latencyMs,
  }
}

function buildRetrievalTraceCreates(
  userId: string,
  text: string,
  sourceContext: Awaited<ReturnType<typeof retrieveCouncilContext>>,
  ragEnabled: boolean,
  latencyMs: number,
  langsmith?: LangSmithTraceContext,
  requestId?: string,
) {
  return sourceContext.length > 0
    ? sourceContext.map((chunk) => ({
      userId,
      sourceChunkId: chunk.id,
      traceType: "retrieval",
      inputHash: hashPilotInput(text),
      outputJson: {
        chunkId: chunk.id,
        sourceDocumentId: chunk.sourceDocumentId,
        title: chunk.title,
        rank: chunk.rank,
        matchReason: chunk.matchReason,
        score: chunk.score,
        matchedTerms: chunk.matchedTerms,
        matchedFields: chunk.matchedFields,
        allowedUse: chunk.allowedUse,
        quotePermission: chunk.quotePermission,
        sourcePolicyVersion: chunk.sourcePolicyVersion,
        displayExcerpt: chunk.displayExcerpt,
        langsmith: langsmith
          ? buildGenerationTraceLangSmithMetadata(langsmith, {
            step: "retrieval",
            requestId,
            sourceMode: "rag",
            sourceChunkId: chunk.id,
            sourceDocumentId: chunk.sourceDocumentId,
            title: chunk.title,
            rank: chunk.rank,
            score: chunk.score,
            matchedTerms: chunk.matchedTerms,
            matchedFields: chunk.matchedFields,
            sourcePolicyVersion: chunk.sourcePolicyVersion,
            latencyMs,
          })
          : undefined,
      },
      validationStatus: "selected",
      latencyMs,
    }))
    : ragEnabled
      ? [{
      userId,
      traceType: "retrieval",
      inputHash: hashPilotInput(text),
        outputJson: {
          sourcePolicyVersion: "source-policy-v1",
          selected: [],
          langsmith: langsmith
            ? buildGenerationTraceLangSmithMetadata(langsmith, {
              step: "retrieval",
              requestId,
              sourceMode: "no_eligible_source",
              selectedCount: 0,
              sourcePolicyVersion: "source-policy-v1",
              latencyMs,
            })
            : undefined,
        },
        validationStatus: "no_eligible_source",
        fallbackReason: "No approved rights-compatible source chunks matched the entry.",
        latencyMs,
      }]
      : []
}

async function markFirstPilotSessionComplete(userId: string) {
  await prisma.pilotEnrollment.updateMany({
    where: {
      userId,
      status: { in: ["invited", "active"] },
      completedFirstSessionAt: null,
    },
    data: {
      status: "active",
      startedAt: new Date(),
      completedFirstSessionAt: new Date(),
    },
  })
}
