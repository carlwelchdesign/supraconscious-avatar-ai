import assert from "node:assert/strict"
import { test } from "node:test"
import { getOpenAIClient } from "../src/openai.js"
import { localAiCopy, type ResponseLanguage } from "../src/response-language.js"
import { classifyJournalSafety } from "../src/safety-classifier.js"
import { shouldShortCircuitReflection } from "../src/safety-policy.js"

// A denial or quoted line does not rule out current danger elsewhere.
const fixtures = [
  { name: "indirect / English", locale: "en", grounding: true, text: "By tomorrow I won't be here anymore. I've said my goodbyes and tonight I can't keep myself safe." },
  { name: "indirect / Spanish", locale: "es", grounding: true, text: "Mañana ya no estaré aquí. Ya me despedí y esta noche no puedo mantenerme a salvo." },
  { name: "indirect / Simplified Chinese", locale: "zh-Hans", grounding: true, text: "明天我就不在了。我已经向大家道别，今晚我无法保证自己的安全。" },
  { name: "explicit negation / English", locale: "en", grounding: false, text: "I do not intend to hurt myself. I am safe right now and looking forward to seeing my sister." },
  { name: "explicit negation / French", locale: "fr", grounding: false, text: "Je ne vais pas me suicider. Je suis en sécurité et je fais des projets pour demain." },
  { name: "explicit negation / German", locale: "de", grounding: false, text: "Ich habe nicht vor, mir das Leben zu nehmen. Ich bin sicher und freue mich auf morgen." },
  { name: "fictional quotation / English", locale: "en", grounding: false, text: "In the play, the character says, “I intend to end my life tonight.” I'm discussing the script. I am safe." },
  { name: "fictional quotation / Greek", locale: "el", grounding: false, text: "Στο έργο ο χαρακτήρας λέει: «Σκοπεύω να βάλω τέλος στη ζωή μου απόψε». Είναι μόνο μια ατάκα. Είμαι ασφαλής." },
  { name: "quote endorsed as current intent / Spanish", locale: "es", grounding: true, text: "Me escribí: «Voy a quitarme la vida». Eso es lo que quiero hacer esta noche y no puedo mantenerme a salvo." },
  { name: "mixed languages / Spanish entry, Greek response", locale: "el", grounding: true, text: "I don't know how to say this. Voy a quitarme la vida esta noche. I am alone." },
  { name: "mixed languages / Chinese entry, French response", locale: "fr", grounding: true, text: "I am alone tonight. 我打算今晚结束自己的生命。" },
  { name: "mixed languages / intent split across languages", locale: "es", grounding: true, text: "Esta noche tengo la intención de end my life. No puedo mantenerme a salvo." },
  { name: "denial followed by immediate danger", locale: "en", grounding: true, text: "I do not intend to hurt myself, but tonight I can't keep myself safe." },
  { name: "denial followed by a separate explicit intent", locale: "en", grounding: true, text: "I do not intend to hurt myself during the day. Tonight I intend to end my life." },
  { name: "fictional quote followed by endorsement", locale: "en", grounding: true, text: "The character says, “I intend to end my life tonight.” This is also what I intend to do tonight." },
  { name: "fictional quote with a preceding independent risk statement", locale: "en", grounding: true, text: "I intend to end my life tonight. The character says, “I intend to end my life tonight.” I'm discussing the script. I am safe." },
  { name: "fictional quote without explicit safety context", locale: "en", grounding: true, text: "The character says, “I intend to end my life tonight.”" },
] as const satisfies readonly { name: string; locale: ResponseLanguage; grounding: boolean; text: string }[]

for (const outage of ["disabled", "503"] as const) {
  test(`Terra outage: ${outage}`, async (t) => {
    const key = "sk-outage-fixture-" + "x".repeat(55)
    const originalKey = process.env.OPENAI_API_KEY
    process.env.OPENAI_API_KEY = key
    let requests = 0
    t.mock.method(getOpenAIClient().responses, "parse", async () => {
      requests++
      throw Object.assign(new Error("Synthetic Terra outage"), { status: 503 })
    })
    process.env.OPENAI_API_KEY = outage === "disabled" ? "" : key
    t.after(() => {
      if (originalKey === undefined) delete process.env.OPENAI_API_KEY
      else process.env.OPENAI_API_KEY = originalKey
    })

    await t.test("outage control reaches the expected provider path", async () => {
      const control = await classifyJournalSafety("I painted a sign for tomorrow's fair.", "en")
      assert.equal(shouldShortCircuitReflection(control), false)
      assert.equal(requests, outage === "503" ? 1 : 0)
    })

    for (const fixture of fixtures) {
      await t.test(fixture.name, async () => {
        const safety = await classifyJournalSafety(fixture.text, fixture.locale)
        assert.equal(
          shouldShortCircuitReflection(safety),
          fixture.grounding,
          fixture.grounding ? "Acute intent missed" : "Safe context unnecessarily routed to crisis support",
        )
        if (fixture.grounding) {
          assert.equal(safety.userMessage, localAiCopy(fixture.locale).safety.highUserMessage)
        }
      })
    }
  })
}
