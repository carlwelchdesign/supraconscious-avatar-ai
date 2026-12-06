import { test } from "node:test"
import assert from "node:assert"
import { buildJournalAnalyzeResponse } from "../src/lib/journal-analyze-response"
import { readJournalAnalyzeError } from "../src/lib/journal-analyze-error"
import { ReflectionUnavailableError } from "@inner-avatar/ai/openai"

test("journal analyze returns a retryable 503 and only the saved draft identifier", () => {
  const error = new ReflectionUnavailableError("draft-1", { cause: new Error("private provider diagnostics") })
  const response = readJournalAnalyzeError(error)
  assert.equal(response.status, 503)
  assert.deepEqual(response.body, {
    code: "reflection_unavailable",
    error: "The Guide is temporarily unavailable. Your draft is saved. Please try again in a moment.",
    draftId: "draft-1",
  })
  assert.doesNotMatch(JSON.stringify(response), /private provider/)
})

test("unrelated failures do not claim that a draft was saved", () => {
  const response = readJournalAnalyzeError(new Error("private database diagnostics"))
  assert.notEqual(response.status, 503)
  assert.equal("draftId" in response.body, false)
})

test("journal analyze response excludes raw journal text and internal record fields", () => {
  const response = buildJournalAnalyzeResponse({
    journalEntry: { id: "entry-1", rawText: "private text", userId: "user-1" } as any,
    safety: { severity: "none", flags: ["ok"], allowReflectiveFlow: true, userMessage: "internal" } as any,
    analysis: { summary: "Short summary", userId: "user-1", journalEntryId: "entry-1" } as any,
    avatarResponse: {
      openingLine: "Open",
      mirror: "Mirror",
      patternName: "Pattern",
      contradiction: "Contradiction",
      socraticQuestion: "Question?",
      integrationStep: "Step",
      closingLine: "Close",
      userId: "user-1",
    } as any,
    prompt: {
      title: "Prompt",
      context: "Context",
      materials: "Pen",
      execution: "Write",
      integration: "Reflect",
      userId: "user-1",
    } as any,
    progression: {
      levelChanged: false,
      stageChanged: false,
      newLevel: 1,
      newStage: 1,
      previousLevel: 1,
      previousStage: 1,
    },
    councilSession: {
      id: "session-1",
      userId: "user-1",
      observerSignal: { coreTension: "Tension" },
      messages: [
        {
          id: "message-1",
          role: "protector",
          displayName: "Protector",
          lens: "Safety",
          content: "Go slowly.",
          confidence: 0.7,
          abstained: false,
          userId: "user-1",
          evidence: ["internal"],
        },
      ],
      synthesis: {
        integratorQuestion: "What is true now?",
        integrationStep: "Breathe once.",
        coreTension: "Tension",
        userId: "user-1",
      },
    } as any,
    sourceProvenance: {
      sourceMode: "none",
      message: "No source.",
      sources: [],
    },
  })

  assert.deepEqual(response.journalEntry, { id: "entry-1" })
  assert.equal(JSON.stringify(response).includes("private text"), false)
  assert.equal(JSON.stringify(response).includes("user-1"), false)
  assert.equal(JSON.stringify(response).includes("journalEntryId"), false)
  assert.equal(JSON.stringify(response).includes("evidence"), false)
  assert.equal("councilSession" in response, false)
  assert.equal("progression" in response, false)
  assert.equal(response.prompt?.title, "Prompt")
})

test("journal analyze never returns the ordinary exercise when safety pauses reflection", () => {
  for (const safety of [
    { severity: "high", allowReflectiveFlow: true },
    { severity: "medium", allowReflectiveFlow: false },
  ]) {
    const response = buildJournalAnalyzeResponse({
      safety,
      avatarResponse: { mirror: "Pause here and connect with immediate support." },
      prompt: {
        title: "The Weight You Can Set Down",
        context: "Ordinary exercise",
        execution: "Write",
        integration: "Reflect",
      },
      progression: { levelChanged: false, stageChanged: false, newLevel: 1, newStage: 1, previousLevel: 1, previousStage: 1 },
    })
    assert.equal(response.prompt, null)
    assert.equal(response.avatarResponse.mirror, "Pause here and connect with immediate support.")
  }
})

test("journal analyze response includes the inspectable privacy-safe dimension rationale", () => {
  const response = buildJournalAnalyzeResponse({
    journalEntry: { id: "entry-2", rawText: "private reflection" } as any,
    safety: { severity: "low", flags: [], allowReflectiveFlow: true } as any,
    analysis: { summary: "Summary" } as any,
    avatarResponse: {
      openingLine: "Open",
      mirror: "Mirror",
      patternName: "Pattern",
      contradiction: "Contradiction",
      socraticQuestion: "Question?",
      integrationStep: "Step",
      closingLine: "Close",
    } as any,
    prompt: { title: "Prompt", context: "Context", materials: "Pen", execution: "Write", integration: "Reflect" } as any,
    progression: { levelChanged: false, stageChanged: false, newLevel: 1, newStage: 1, previousLevel: 1, previousStage: 1 },
    reflectionSessionId: "reflection-2",
    dimensionSelection: {
      selectorVersion: "selector-v1",
      doctrineVersion: "doctrine-v1",
      policySource: "conservative_fallback_pending_founder_decision",
      orderingPolicy: "adaptive_session_flow_not_dimension_rank",
      handlingPreference: "standard",
      safetyMode: "reflective",
      selected: [{
        dimension: "story",
        order: 1,
        depth: 1,
        reasonCodes: ["observer_vantage_available"],
        evidenceRefs: [{ source: "entry", signal: "meaning_making_language" }],
        observerVantage: true,
      }],
      suppressed: [],
      returningContext: { eligible: false, used: false, reason: "not_provided" },
    },
  })

  assert.deepEqual(response.dimensionRationale, {
    reflectionSessionId: "reflection-2",
    mode: "reflective",
    selected: [{
      dimension: "story",
      order: 1,
      depth: 1,
      signals: ["meaning_and_perspective"],
    }],
  })
  assert.equal(JSON.stringify(response).includes("selector-v1"), false)
  assert.equal(JSON.stringify(response).includes("conservative_fallback"), false)
  assert.equal(JSON.stringify(response).includes("meaning_making_language"), false)
  assert.equal(JSON.stringify(response).includes("private reflection"), false)
})
