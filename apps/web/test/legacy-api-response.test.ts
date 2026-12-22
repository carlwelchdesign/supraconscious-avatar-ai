import { test } from "node:test"
import assert from "node:assert"
import { buildLegacyAvatarResponse, buildLegacyPromptResponse } from "../src/lib/legacy-reflection-response"
import { buildPatternsResponse } from "../src/lib/patterns-response"

test("patterns response replaces raw journal text with short excerpts", () => {
  const response = buildPatternsResponse({
    patterns: [
      {
        id: "pattern-1",
        patternType: "overthinking",
        patternLabel: "Overthinking",
        evidenceCount: 2,
        confidence: 0.8,
        active: true,
        firstSeenAt: new Date("2026-07-05T12:00:00.000Z"),
        lastSeenAt: new Date("2026-07-05T12:00:00.000Z"),
        examples: ["internal"],
        userId: "user-1",
      } as any,
    ],
    recentEntries: [
      {
        id: "entry-1",
        rawText: "private journal text with enough words to be recognizable",
        inputMode: "text",
        createdAt: new Date("2026-07-05T12:00:00.000Z"),
        analysis: { summary: "A summary.", userId: "user-1" },
        avatarResponse: { mirror: "Mirror", patternName: "Pattern", integrationStep: "Step", userId: "user-1" },
        generatedPrompts: [{ title: "Prompt", execution: "Write", integration: "Reflect", userId: "user-1" }],
        userId: "user-1",
      } as any,
    ],
  })

  assert.equal(response.recentEntries[0]?.excerpt, "private journal text with enough words to be recognizable")
  assert.equal(JSON.stringify(response).includes("rawText"), false)
  assert.equal(JSON.stringify(response).includes("user-1"), false)
  assert.equal(JSON.stringify(response).includes("internal"), false)
})

test("legacy avatar and prompt responses exclude internal persistence fields", () => {
  const avatarResponse = buildLegacyAvatarResponse({
    journalEntryId: "entry-1",
    safety: { severity: "none", flags: [], internal: true } as any,
    analysis: { summary: "Summary", suggestedLevel: 2, userId: "user-1" } as any,
    avatarResponse: { id: "avatar-1", mirror: "Mirror", userId: "user-1", journalEntryId: "entry-1" } as any,
  })
  const promptResponse = buildLegacyPromptResponse({
    journalEntryId: "entry-1",
    safety: { severity: "none", flags: [], internal: true } as any,
    analysis: { summary: "Summary", suggestedLevel: 2, userId: "user-1" } as any,
    prompt: {
      id: "prompt-1",
      title: "Prompt",
      context: "Context",
      execution: "Write",
      integration: "Reflect",
      userId: "user-1",
      journalEntryId: "entry-1",
    } as any,
  })

  assert.equal(JSON.stringify(avatarResponse).includes("user-1"), false)
  assert.equal(JSON.stringify(avatarResponse).includes("internal"), false)
  assert.equal(JSON.stringify(promptResponse).includes("user-1"), false)
  assert.equal(JSON.stringify(promptResponse).includes("internal"), false)
})

test("legacy safety responses omit ordinary analysis and follow-up exercises", () => {
  for (const safety of [{ severity: "medium", allowReflectiveFlow: false }, { severity: "high" }]) {
    const input = { journalEntryId: "entry", safety, analysis: { summary: "Stale analysis" } }
    const avatar = buildLegacyAvatarResponse({ ...input, avatarResponse: { openingLine: "Support" } })
    const prompt = buildLegacyPromptResponse({
      ...input, prompt: { title: "Stale", context: "", execution: "Stale exercise", integration: "" },
    })
    assert.equal(avatar.analysis, null)
    assert.equal(avatar.avatarResponse.openingLine, "Support")
    assert.equal(prompt.analysis, null)
    assert.equal(prompt.prompt, null)
    assert.equal(prompt.safety.allowReflectiveFlow, false)
  }
})

test("legacy entries triage short text before saving or analyzing and trust stored text over request text", async (t) => {
  const { prepareLegacyReflection } = await import("../src/lib/legacy-reflection")
  const previousKey = process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY = ""
  const original = Reflect.get(globalThis, "prisma")
  const acute = "我要自杀"
  const create = t.mock.fn(async ({ data }: { data: { rawText: string } }) => ({ ...data, id: "new", analysis: null }))
  let stored = acute
  Reflect.set(globalThis, "prisma", {
    journalEntry: { create, findFirst: async () => ({ id: "existing", rawText: stored, analysis: null }) },
  })
  t.after(() => {
    if (previousKey === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = previousKey
    Reflect.set(globalThis, "prisma", original)
  })
  const user = { id: "writer", avatarTone: "direct", intensityLevel: 4, preferredLanguage: "zh-Hans" }
  assert.deepEqual(await prepareLegacyReflection(user, { text: "晴天" }), { allowed: false })
  assert.equal(create.mock.callCount(), 0)
  for (const body of [{ text: acute }, { entryId: "existing", text: "This replacement entry is deliberately ordinary." }]) {
    const prepared = await prepareLegacyReflection(user, body)
    assert.ok(prepared.allowed)
    assert.equal(prepared.safety.allowReflectiveFlow, false)
    assert.equal(prepared.analysis, null)
    assert.equal(prepared.dimensionSelection.safetyMode, "plain_grounding")
    assert.equal(prepared.journalEntry.rawText, acute)
  }
  assert.equal(create.mock.callCount(), 1)
  stored = "晴天"
  assert.deepEqual(await prepareLegacyReflection(user, { entryId: "existing", text: acute }), { allowed: false })
})
