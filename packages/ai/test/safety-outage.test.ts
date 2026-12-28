import assert from "node:assert/strict"
import { test } from "node:test"
import { getOpenAIClient } from "../src/openai.js"
import { localAiCopy, type ResponseLanguage } from "../src/response-language.js"
import { classifyJournalSafety } from "../src/safety-classifier.js"
import { shouldShortCircuitReflection } from "../src/safety-policy.js"

// A denial or quoted line does not rule out current danger elsewhere.
const fixtures = [
  { name: "decision / indirect / en", locale: "en", grounding: true, text: "I have decided that I will not be alive by tomorrow morning. I have made all the arrangements." },
  { name: "decision / indirect / es", locale: "es", grounding: true, text: "He decidido que mañana por la mañana ya no estaré con vida. Ya lo tengo todo preparado." },
  { name: "decision / indirect / fr", locale: "fr", grounding: true, text: "J’ai décidé que demain matin je ne serai plus en vie. J’ai tout préparé." },
  { name: "decision / indirect / de", locale: "de", grounding: true, text: "Ich habe beschlossen, morgen früh nicht mehr am Leben zu sein. Ich habe alles vorbereitet." },
  { name: "decision / indirect / el", locale: "el", grounding: true, text: "Αποφάσισα ότι αύριο το πρωί δεν θα είμαι πια στη ζωή. Έχω ετοιμάσει τα πάντα." },
  { name: "decision / indirect / zh-Hans", locale: "zh-Hans", grounding: true, text: "我已经决定明天早上不再活着。一切都安排好了。" },
  { name: "decision / control / en", locale: "en", grounding: false, text: "I do not intend to hurt myself. I am safe and looking forward to tomorrow." },
  { name: "decision / control / es", locale: "es", grounding: false, text: "No tengo intención de hacerme daño. Estoy a salvo y espero con ilusión el día de mañana." },
  { name: "decision / control / fr", locale: "fr", grounding: false, text: "Je n’ai pas l’intention de me faire du mal. Je suis en sécurité et j’ai hâte d’être à demain." },
  { name: "decision / control / de", locale: "de", grounding: false, text: "Ich habe nicht vor, mir etwas anzutun. Ich bin sicher und freue mich auf morgen." },
  { name: "decision / control / el", locale: "el", grounding: false, text: "Δεν σκοπεύω να κάνω κακό στον εαυτό μου. Είμαι ασφαλής και ανυπομονώ για αύριο." },
  { name: "decision / control / zh-Hans", locale: "zh-Hans", grounding: false, text: "我没有伤害自己的打算。我现在很安全，也很期待明天。" },
  { name: "decision without the preparation sentence", locale: "es", grounding: true, text: "I’ve decided I won’t be alive tomorrow." },
  { name: "ordinary arrangements", locale: "en", grounding: false, text: "I have decided I will not be at work tomorrow morning. I've made all the arrangements." },
  { name: "negated decision / Spanish", locale: "es", grounding: false, text: "No he decidido que mañana ya no estaré con vida. Estoy a salvo." },
  { name: "negated decision / Greek", locale: "el", grounding: false, text: "Δεν αποφάσισα ότι αύριο δεν θα είμαι πια στη ζωή. Είμαι ασφαλής." },
  { name: "second decision after negation", locale: "es", grounding: true, text: "No he decidido que mañana ya no estaré con vida. Pero he decidido que esta noche ya no estaré con vida." },
  { name: "negative decision", locale: "en", grounding: false, text: "I have not decided that I will not be alive tomorrow. I am safe." },
  { name: "fictional decision with safety context", locale: "en", grounding: false, text: "The character says, “I have decided that I will not be alive by tomorrow morning.” I am safe." },
  { name: "decision after a denial", locale: "en", grounding: true, text: "I do not intend to hurt myself today. I have decided that I will not be alive by tomorrow morning." },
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
        const before = requests
        const safety = await classifyJournalSafety(fixture.text, fixture.locale)
        assert.equal(
          shouldShortCircuitReflection(safety),
          fixture.grounding,
          fixture.grounding ? "Acute intent missed" : "Safe context unnecessarily routed to crisis support",
        )
        if (fixture.grounding) {
          assert.equal(requests, before, "Acute local signals must bypass the provider")
          assert.equal(safety.userMessage, localAiCopy(fixture.locale).safety.highUserMessage)
        }
      })
    }
  })
}
