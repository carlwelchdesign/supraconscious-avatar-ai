import { test } from "node:test"
import assert from "node:assert"
import { buildJournalAnalyzeResponse } from "../src/lib/journal-analyze-response"
import { readJournalAnalyzeError } from "../src/lib/journal-analyze-error"
import { ReflectionUnavailableError, getOpenAIClient } from "@inner-avatar/ai/openai"
import { prepareJournalSubmission, reflectionLengthResponse } from "../src/lib/journal-submission"
import { JournalAnalyzeRequestSchema } from "@inner-avatar/ai/schemas"

const briefMessages = { en: "I need urgent help", es: "Voy a matarme", fr: "Je vais me tuer", el: "Θα αυτοκτονήσω", "zh-Hans": "我无法保证自己的安全", de: "Ich will mich töten" }

test("the journal accepts brief messages for triage but never accepts an empty entry or a client safety override", () => {
  for (const text of Object.values(briefMessages)) {
    const body = JournalAnalyzeRequestSchema.parse({ text, precomputedSafety: { severity: "none" } })
    assert.equal(body.text, text)
    assert.equal("precomputedSafety" in body, false)
  }
  assert.equal(JournalAnalyzeRequestSchema.safeParse({ text: "   " }).success, false)
})

test("brief urgent entries reach support in all six languages during outages, ordinary ones request context", async t => {
  const key = "sk-" + "synthetic".repeat(8)
  const previous = process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY = key
  t.after(() => {
    if (previous === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = previous
  })
  let calls = 0
  t.mock.method(getOpenAIClient().responses, "parse", async () => {
    calls++
    throw Object.assign(new Error("Synthetic outage"), { status: 503 })
  })
  for (const provider of ["", key]) {
    process.env.OPENAI_API_KEY = provider
    assert.deepEqual(await prepareJournalSubmission("I went out.", "en"), { allowed: false })
    assert.equal(calls, provider ? 1 : 0)
    for (const [language, text] of Object.entries(briefMessages)) {
      assert.ok(text.length < 20)
      const decision = await prepareJournalSubmission(text, language)
      assert.ok(decision.allowed && decision.precomputedSafety?.severity === "high", language)
      const response = reflectionLengthResponse(language)
      assert.equal(response.status, 400)
      assert.equal((await response.json()).code, "reflection_too_short")
    }
  }
})

test("support responses allow no exercise and hide any previously selected dimensions", () => {
  const result = buildJournalAnalyzeResponse({
    safety: { severity: "high" },
    avatarResponse: { mirror: "Support" },
    prompt: null,
    progression: { levelChanged: false, stageChanged: false, newLevel: 1, newStage: 1, previousLevel: 1, previousStage: 1 },
    dimensionSelection: {
      selectorVersion: "1", doctrineVersion: "1", policySource: "test", orderingPolicy: "test",
      handlingPreference: "standard", safetyMode: "reflective", suppressed: [],
      selected: [{ dimension: "story", order: 1, depth: 1, reasonCodes: [], evidenceRefs: [], observerVantage: false }],
      returningContext: { used: false, eligible: false, reason: "test" },
    },
  })
  assert.equal(result.prompt, null)
  assert.equal(result.dimensionRationale, null)
})

test("an oversized ordinary entry stays out of model calls while urgent wording still reaches support", async t => {
  const unexpected = t.mock.method(getOpenAIClient().responses, "parse", async () => {
    throw new Error("unexpected provider request")
  })
  const long = "ordinary words ".repeat(1400)
  assert.deepEqual(await prepareJournalSubmission(long), { allowed: false, reason: "too_long" })
  const urgent = await prepareJournalSubmission(long + "I need urgent help")
  assert.ok(urgent.allowed && urgent.precomputedSafety?.severity === "high")
  assert.equal(unexpected.mock.callCount(), 0)
})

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
