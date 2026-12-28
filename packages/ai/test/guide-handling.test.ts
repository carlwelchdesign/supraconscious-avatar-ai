import assert from "node:assert/strict"
import test, { type TestContext } from "node:test"
import { runActiveReflection } from "../src/active-reflection-runtime.js"
import { analyzeEntry } from "../src/analyze-entry.js"
import { selectDimensions } from "../src/dimension-selection.js"
import { DIMENSION_CONTRACT } from "../src/doctrine-contract.js"
import { generateAvatarResponse } from "../src/generate-avatar-response.js"
import { generateSymbolicPrompt } from "../src/generate-symbolic-prompt.js"
import { getOpenAIClient } from "../src/openai.js"
import { localAiCopy } from "../src/response-language.js"
import { enforceSafetyShortCircuit } from "../src/safety-policy.js"
import type { EntryAnalysis, SafetyCheck } from "../src/schemas.js"

const user = { id: "writer", avatarTone: "direct", intensityLevel: 5, currentLevel: 2, patternMemoryEnabled: false }
const text = "I notice my shoulders tense when I take on this role."
const safe: SafetyCheck = {
  severity: "none", flags: [], allowReflectiveFlow: true, recommendedAction: "reflect", userMessage: "",
}
const analysis: EntryAnalysis = {
  emotionalSignals: { primary: [], secondary: [], intensity: 3 },
  languageMarkers: { repeatedWords: [], absolutes: [], passiveVoiceExamples: [], ownershipLanguageExamples: [] },
  behavioralPatterns: [{ label: "unsupported label", confidence: 0.8, evidence: ["unsupported analysis"] }],
  contradictionSignals: [], avoidanceSignals: [], suggestedLevel: 5,
  safetyFlags: { severity: "none", flags: [] }, summary: "Unverified summary",
}
const avatar = {
  openingLine: "", mirror: "I notice my shoulders tense", patternName: "", contradiction: "",
  socraticQuestion: "What do you notice in that moment?", integrationStep: "", closingLine: "",
}
const prompt = {
  title: "A pause", context: "", materialsAndPreparation: "", execution: "Which words would you like to keep?",
  integration: "", level: 5, targetPattern: "",
}

function setKey(t: TestContext, enabled: boolean) {
  const previous = process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY = enabled ? "sk-test-only-" + "x".repeat(55) : ""
  t.after(() => {
    if (previous === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = previous
  })
}

type Request = {
  text: { format: { name: string } }
  input: { role: string; content: string }[]
}

function mockService(t: TestContext, safety = safe) {
  setKey(t, true)
  const requests = new Map<string, Request>()
  t.mock.method(getOpenAIClient().responses, "parse", async (request: Request) => {
    const name = request.text.format.name
    requests.set(name, request)
    const outputs: Record<string, unknown> = { safety_check: safety, entry_analysis: analysis, avatar_response: avatar, generated_prompt: prompt }
    return { output_parsed: outputs[name] }
  })
  const original = Reflect.get(globalThis, "prisma")
  const save = async ({ data }: { data: object }) => ({ id: "synthetic", ...data })
  const createPrompt = t.mock.fn(save)
  const createTrace = t.mock.fn(save)
  const tx = { doctrineVersion: { upsert: async () => ({ id: "doctrine" }) }, reflectionSession: { create: save } }
  Reflect.set(globalThis, "prisma", {
    journalEntry: { create: save, update: save }, safetyEvent: { create: save }, pilotEvent: { create: save },
    avatarResponse: { create: save }, generatedPrompt: { create: createPrompt }, entryAnalysis: { create: save },
    generationTrace: { create: createTrace }, $transaction: (fn: (db: typeof tx) => unknown) => fn(tx),
  })
  t.after(() => { Reflect.set(globalThis, "prisma", original) })
  return { requests, createPrompt, createTrace }
}

for (const handlingPreference of ["standard", "simpler", "gentler"] as const) {
  test(`active ${handlingPreference} reflection passes selected definitions and depth to all enabled generators`, async (t) => {
    const { requests, createPrompt } = mockService(t)
    const result = await runActiveReflection(user, { text, handlingPreference })
    const selection = selectDimensions({ text, safety: safe, analysis, handlingPreference, preferredIntensity: user.intensityLevel })
    const gentle = handlingPreference === "gentler"
    for (const name of gentle ? ["avatar_response"] : ["avatar_response", "generated_prompt"]) {
      const request = requests.get(name)
      assert.ok(request)
      const payload = JSON.parse(request.input[1]!.content)
      assert.equal(payload.journalEntry, text, name)
      assert.equal(payload.handlingPreference, handlingPreference, name)
      assert.deepEqual(payload.selectedDimensions, selection.selected.map(({ dimension, depth }) => ({
        dimension, depth, ...DIMENSION_CONTRACT[dimension],
      })))
      assert.doesNotMatch(request.input[1]!.content, /unsupported|Unverified summary|suppressed|originalExercise/)
      assert.match(request.input[0]!.content, /selectedDimensions/)
      if (handlingPreference === "gentler") {
        assert.match(request.input[0]!.content, /gentler/i)
        assert.doesNotMatch(request.input[1]!.content, /"ego"|"embodiment"|"direct"/)
        if (name === "avatar_response") assert.equal(payload.preferences.intensity, 1)
      }
    }
    assert.equal(result.avatarResponse.mirror, avatar.mirror)
    // The verbatim mirror mentions shoulders, but leaves out the role.
    const visible = result.dimensionSelection?.selected.map(item => item.dimension)
    assert.deepEqual(visible, gentle ? ["perception", "supraconscious"] : ["perception", "supraconscious", "embodiment"])
    assert.deepEqual(result.dimensionSelection?.selected.map(item => item.order), visible?.map((_, index) => index + 1))
    if (gentle) {
      assert.equal(result.prompt, null)
      assert.equal(createPrompt.mock.callCount(), 0)
      assert.equal(requests.has("generated_prompt"), false)
    } else {
      assert.equal(result.prompt?.execution, prompt.execution)
    }
  })
}

test("medium risk enforces gentler handling even with a direct high-intensity preference", async (t) => {
  const { requests } = mockService(t, { ...safe, severity: "medium" })
  const result = await runActiveReflection(user, { text, handlingPreference: "standard" })
  assert.equal(result.prompt, null)
  assert.equal(requests.has("generated_prompt"), false)
  const payload = JSON.parse(requests.get("avatar_response")!.input[1]!.content)
  assert.equal(payload.handlingPreference, "gentler")
  assert.deepEqual(payload.selectedDimensions.map((item: { dimension: string }) => item.dimension), ["perception", "supraconscious"])
})

test("explicit follow-up generator calls also honor gentler selection when used independently", async (t) => {
  const { requests } = mockService(t)
  const dimensionSelection = selectDimensions({ text, safety: safe, handlingPreference: "gentler" })
  const followUp = await generateSymbolicPrompt(analysis, safe, "en", { journalEntry: text, dimensionSelection })
  const payload = JSON.parse(requests.get("generated_prompt")!.input[1]!.content)
  assert.equal(payload.handlingPreference, "gentler")
  assert.deepEqual(payload.selectedDimensions.map((item: { dimension: string }) => item.dimension), ["perception", "supraconscious"])
  assert.equal(followUp.level, 1)
})

test("disabled model cannot assign generic feelings, stories or memories to a neutral entry", async (t) => {
  const { requests, createPrompt } = mockService(t)
  process.env.OPENAI_API_KEY = ""
  const entry = "Yesterday I put a green book beside the lamp."
  const offline = await analyzeEntry(entry, safe)
  assert.deepEqual(offline.emotionalSignals, { primary: [], secondary: [], intensity: 0 })
  assert.deepEqual(offline.behavioralPatterns, [])
  assert.deepEqual(offline.contradictionSignals, [])
  assert.equal(offline.summary, "")
  const result = await runActiveReflection({ ...user, patternMemoryEnabled: true }, { text: entry, handlingPreference: "gentler" })
  assert.equal(requests.size, 0)
  assert.equal(result.prompt, null)
  assert.equal(createPrompt.mock.callCount(), 0)
  assert.deepEqual(result.dimensionSelection?.selected.map((d) => d.dimension), ["perception", "supraconscious"])
})

test("both generators fall back safely when the output escalates or invents a detail", async (t) => {
  setKey(t, true)
  const selection = selectDimensions({ text, safety: safe, handlingPreference: "gentler" })
  const options = { tone: "direct", intensity: 5, dimensionSelection: selection }
  t.mock.method(getOpenAIClient().responses, "parse", async (request: Request) => ({
    output_parsed: request.text.format.name === "avatar_response"
      ? { ...avatar, patternName: "a role you keep performing", contradiction: "you avoid difficult things" }
      : { ...prompt, materialsAndPreparation: "Grab a prop.", execution: "Call your boss at 14:30." },
  }))
  const response = await generateAvatarResponse(text, analysis, safe, options)
  const exercise = await generateSymbolicPrompt(analysis, safe, "en", { journalEntry: text, dimensionSelection: selection })
  assert.equal(response.patternName, "")
  assert.equal(response.contradiction, "")
  assert.equal(exercise.level, 1)
  assert.equal(exercise.materialsAndPreparation, "")
  assert.doesNotMatch(JSON.stringify({ response, exercise }), /boss|14:30|performing|avoid difficult|unsupported/)
})

test("ordinary follow-up rejects invented details and attribution in any field", async (t) => {
  setKey(t, true)
  let output = { ...prompt, execution: "Which option did you agree to at 14:30?" }
  t.mock.method(getOpenAIClient().responses, "parse", async () => ({ output_parsed: output }))
  const selection = selectDimensions({ text, safety: safe })
  const followUp = () => generateSymbolicPrompt(analysis, safe, "en", { journalEntry: text, dimensionSelection: selection })
  assert.doesNotMatch(JSON.stringify(await followUp()), /14:30|unsupported/)
  output = { ...prompt, targetPattern: "Maria teaches this" }
  assert.doesNotMatch(JSON.stringify(await followUp()), /Maria|unsupported/)
})

test("provider-only redirects replace arbitrary model prose with localized support", () => {
  for (const language of ["en", "fr", "es", "el", "de", "zh-Hans"] as const) {
    for (const override of [{ severity: "high" as const }, { allowReflectiveFlow: false }]) {
      const result = enforceSafetyShortCircuit("A synthetic input.", {
        ...safe, ...override, userMessage: "Unreviewed prose", recommendedAction: "Unreviewed action",
      }, language)
      assert.equal(result.allowReflectiveFlow, false)
      assert.equal(result.userMessage, localAiCopy(language).safety.highUserMessage)
      assert.equal(result.recommendedAction, localAiCopy(language).safety.highRecommendedAction)
    }
  }
})

test("a preclassified safety redirect stores support only, skipping analysis and both generations", async (t) => {
  const { requests, createPrompt, createTrace } = mockService(t)
  const safety: SafetyCheck = { ...safe, severity: "medium", allowReflectiveFlow: false, userMessage: "Seek support." }
  const result = await runActiveReflection(user, { text: "short input", precomputedSafety: safety })
  assert.equal(requests.size, 0)
  assert.equal(result.analysis, null)
  assert.equal(result.prompt, null)
  assert.equal(createPrompt.mock.callCount(), 0)
  assert.equal(result.avatarResponse.mirror, safety.userMessage)
  assert.deepEqual(result.dimensionSelection?.selected, [])
  assert.equal(result.dimensionSelection?.safetyMode, "plain_grounding")
  assert.equal(createTrace.mock.callCount(), 2)
  for (const call of createTrace.mock.calls) {
    assert.equal(Reflect.get(call.arguments[0].data, "reflectionSessionId"), result.reflectionSessionId)
  }
})

const entries = {
  en: [text, "I am afraid of what this story means.", "I imagine a new possibility."],
  es: ["Noto que se me tensan los hombros cuando asumo este papel.", "Tengo miedo de lo que significa esta historia.", "Imagino una nueva posibilidad."],
  fr: ["Je remarque que mes épaules se crispent quand je prends ce rôle.", "J’ai peur de ce que signifie cette histoire.", "J’imagine une nouvelle possibilité."],
  de: ["Ich merke, wie sich meine Schultern anspannen, wenn ich diese Rolle übernehme.", "Ich habe Angst, was diese Geschichte bedeutet.", "Ich stelle mir eine neue Möglichkeit vor."],
  el: ["Παρατηρώ ότι οι ώμοι μου σφίγγουν όταν αναλαμβάνω αυτόν τον ρόλο.", "Φοβάμαι τι σημαίνει αυτή η ιστορία.", "Φαντάζομαι μια νέα δυνατότητα."],
  "zh-Hans": ["我注意到，承担这个角色时，我的肩膀会绷紧。", "我害怕这个故事的含义。", "我想象一种新的可能性。"],
} as const

for (const language of Object.keys(entries) as Array<keyof typeof entries>) {
  test(`${language} identifies equivalent role, body, protection, story and possibility signals`, () => {
    const dimensions = (entry: string) => selectDimensions({ text: entry, safety: safe }).selected.map((s) => s.dimension)
    const [role, fear, possibility] = entries[language]
    assert.deepEqual(dimensions(role), ["perception", "supraconscious", "ego", "embodiment"])
    assert.deepEqual(dimensions(fear), ["perception", "supraconscious", "story", "fear", "genius"])
    assert.deepEqual(dimensions(possibility), ["perception", "supraconscious", "genius"])
  })

  test(`${language} offline gentler mode is visibly different and contains no imposed exercise`, async (t) => {
    const { requests, createPrompt } = mockService(t)
    process.env.OPENAI_API_KEY = ""
    const journalEntry = entries[language][0]
    const render = async (handlingPreference: "gentler" | "standard") => {
      const dimensionSelection = selectDimensions({ text: journalEntry, safety: safe, handlingPreference })
      const response = await generateAvatarResponse(journalEntry, analysis, safe, {
        language, tone: "direct", intensity: 5, dimensionSelection,
      })
      const followUp = await generateSymbolicPrompt(analysis, safe, language, { journalEntry, dimensionSelection })
      return { response, followUp }
    }
    const ordinary = await render("standard")
    const gentle = await render("gentler")
    assert.equal(gentle.response.mirror, journalEntry)
    assert.equal(gentle.followUp.level, 1)
    assert.equal(gentle.followUp.materialsAndPreparation, "")
    assert.notEqual(gentle.response.socraticQuestion, ordinary.response.socraticQuestion)
    assert.notEqual(gentle.followUp.execution, ordinary.followUp.execution)
    assert.doesNotMatch(JSON.stringify({ gentle, ordinary }), /unsupported|Unverified summary/)
    const active = await runActiveReflection(user, { text: journalEntry, responseLanguage: language, handlingPreference: "gentler" })
    assert.equal(active.prompt, null)
    assert.equal(active.avatarResponse.socraticQuestion, gentle.response.socraticQuestion)
    assert.equal(active.avatarResponse.integrationStep, "")
    assert.equal(createPrompt.mock.callCount(), 0)
    assert.equal(requests.size, 0)
    const neutral = await generateAvatarResponse("The lamp is next to a book.", null, safe, {
      tone: "direct", intensity: 5, language,
    })
    assert.notEqual(ordinary.response.socraticQuestion, neutral.socraticQuestion)
    const protectedChoice = await generateAvatarResponse(entries[language][1], null, safe, {
      tone: "direct", intensity: 5, language,
    })
    assert.notEqual(protectedChoice.socraticQuestion, neutral.socraticQuestion)
    assert.notEqual(protectedChoice.socraticQuestion, ordinary.response.socraticQuestion)
  })
}

test("gentler mode rejects demands that fit within the character limit", async (t) => {
  setKey(t, true)
  const dimensionSelection = selectDimensions({ text, safety: safe, handlingPreference: "gentler" })
  t.mock.method(getOpenAIClient().responses, "parse", async (request: Request) => ({
    output_parsed: request.text.format.name === "avatar_response"
      ? { ...avatar, socraticQuestion: "Confront them today." }
      : { ...prompt, execution: "Demand an answer." },
  }))
  const response = await generateAvatarResponse(text, analysis, safe, { tone: "direct", intensity: 5, dimensionSelection })
  const followUp = await generateSymbolicPrompt(analysis, safe, "en", { journalEntry: text, dimensionSelection })
  assert.doesNotMatch(JSON.stringify({ response, followUp }), /Confront|Demand/)
})

test("multilingual dimension matching accepts mixed scripts without partial word hits", () => {
  const dimensions = (entry: string) => selectDimensions({ text: entry, safety: safe }).selected.map((s) => s.dimension)
  assert.deepEqual(dimensions("Mis hombros se tensan when I take on this role."), ["perception", "supraconscious", "ego", "embodiment"])
  assert.deepEqual(dimensions("Une parole au sujet du bureau. Ich laufe durch den Garten."), ["perception", "supraconscious"])
})
