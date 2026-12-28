import { zodTextFormat } from "openai/helpers/zod"
import { buildGuideHandling, GUIDE_VOICE_SYSTEM_PROMPT, isBoundedGuideText, isBriefGuideQuestion } from "./guide-voice-contract.js"
import { selectDimensions, type DimensionSelection } from "./dimension-selection.js"
import { getOpenAIClient, isOpenAIConfigured, reflectiveModel } from "./openai.js"
import { languageInstruction, type ResponseLanguage } from "@inner-avatar/ai/response-language"
import { buildCrisisGroundingContent, shouldShortCircuitReflection } from "./safety-policy.js"
import {
  AvatarResponseSchema,
  type AvatarResponse,
  type EntryAnalysis,
  type SafetyCheck,
} from "./schemas.js"

type AvatarOptions = {
  tone: string
  intensity: number
  language?: ResponseLanguage
  dimensionSelection?: DimensionSelection
}

export async function generateAvatarResponse(
  text: string,
  analysis: EntryAnalysis | null,
  safety: SafetyCheck,
  options: AvatarOptions,
): Promise<AvatarResponse> {
  const language = options.language ?? "en"
  if (shouldShortCircuitReflection(safety)) {
    return buildGroundingAvatarResponse(safety, language)
  }
  const handling = buildGuideHandling(options.dimensionSelection ?? selectDimensions({
    text, safety, analysis, preferredIntensity: options.intensity,
  }))
  const gentle = handling.payload.handlingPreference === "gentler"
  const fallback = () => {
    const dimensions = handling.payload.selectedDimensions.map(({ dimension }) => dimension)
    const question = gentle ? gentleQuestion
      : dimensions.includes("fear") && dimensions.includes("genius") ? protectionQuestion
      : dimensions.includes("ego") ? roleQuestion
      : sourceOnlyQuestion
    return buildSourceOnlyAvatarResponse(text, question[language])
  }
  if (!isOpenAIConfigured()) return fallback()

  const response = await getOpenAIClient().responses.parse({
    model: reflectiveModel,
    input: [
      {
        role: "system",
        content: `${GUIDE_VOICE_SYSTEM_PROMPT}

${handling.instruction}
Return a short structured reflection.
Set mirror to one short, contiguous, verbatim excerpt of journalEntry (at most 280 characters). Keep its original language and punctuation. Do not add quotation marks or paraphrase.
Every other field must stay tentative. Keep questions open and invitations hypothetical. Never imply that the writer already said, chose, planned, felt, or did something unless it appears explicitly in journalEntry.
Do not introduce specific times, quantities, names, obligations, or options as facts. If unsure about a pattern or contradiction, leave the field empty.
If a field does not fit, return an empty string for that field.
Avoid advice, diagnosis, certainty, motivational slogans, and destabilizing language.
${gentle
    ? "Only fill mirror and socraticQuestion. Ask one optional question under 160 characters about the words the writer wants to stay with. Leave every other field empty."
    : "If it fits, offer one optional integration step. The writer may decline."}
${languageInstruction(language)}
The verbatim mirror is the sole exception to the response language instruction.`,
      },
      {
        role: "user",
        content: JSON.stringify({
          journalEntry: text,
          ...handling.payload,
          preferences: {
            tone: gentle ? "gentle" : options.tone,
            intensity: gentle ? 1 : options.intensity,
            language,
          },
        }),
      },
    ],
    text: {
      format: zodTextFormat(AvatarResponseSchema, "avatar_response"),
    },
  })

  if (!response.output_parsed) {
    throw new Error("Guide generator returned no structured output.")
  }

  const output = response.output_parsed
  const { mirror: rawMirror, ...guideText } = output
  const mirror = rawMirror.trim()
  if (gentle && (!isBriefGuideQuestion(output.socraticQuestion)
    || output.openingLine || output.patternName || output.contradiction || output.integrationStep || output.closingLine)) {
    return fallback()
  }
  const usable = mirror.length > 0 && mirror.length <= 280 && text.includes(mirror)
    && output.socraticQuestion.trim().length > 0
    && isBoundedGuideText(text, Object.values(guideText), gentle ? 160 : 1200)

  return usable ? { ...output, mirror } : fallback()
}

function buildGroundingAvatarResponse(safety: SafetyCheck, language: ResponseLanguage): AvatarResponse {
  const grounding = buildCrisisGroundingContent(safety, language)
  return {
    openingLine: grounding.openingLine,
    mirror: grounding.userMessage,
    patternName: grounding.patternName,
    contradiction: "",
    socraticQuestion: grounding.immediateAction,
    integrationStep: grounding.connectionAction,
    closingLine: grounding.closingLine,
  }
}

const sourceOnlyQuestion: Record<ResponseLanguage, string> = {
  en: "What feels most important in these words right now?",
  es: "¿Qué te parece más importante de estas palabras ahora?",
  el: "Τι σου φαίνεται πιο σημαντικό σε αυτά τα λόγια αυτή τη στιγμή;",
  fr: "Qu’est-ce qui te semble le plus important dans ces mots, maintenant ?",
  de: "Was erscheint dir an diesen Worten gerade am wichtigsten?",
  "zh-Hans": "此刻，这些话里什么对你最重要？",
}

const roleQuestion: Record<ResponseLanguage, string> = {
  en: "What feels like your own choice here, and what might be expected of you?",
  es: "¿Qué sientes que eliges tú y qué podrían esperar de ti?",
  el: "Τι νιώθεις ότι επιλέγεις εσύ και τι μπορεί να περιμένουν οι άλλοι από εσένα;",
  fr: "Qu’est-ce qui te semble être ton choix, et qu’attend-on peut-être de toi ?",
  de: "Was fühlt sich hier nach deiner eigenen Entscheidung an und was könnte von dir erwartet werden?",
  "zh-Hans": "在这件事里，哪些是你自己的选择，哪些可能是别人对你的期待？",
}

const protectionQuestion: Record<ResponseLanguage, string> = {
  en: "What might you want to protect while leaving room for another possibility?",
  es: "¿Qué te gustaría cuidar mientras dejas espacio para otra posibilidad?",
  el: "Τι θα ήθελες να προστατεύσεις αφήνοντας χώρο για μια άλλη δυνατότητα;",
  fr: "Qu’aimerais-tu préserver tout en laissant une place à une autre possibilité ?",
  de: "Was möchtest du vielleicht bewahren und dabei für eine andere Möglichkeit offenbleiben?",
  "zh-Hans": "在为另一种可能留出空间的同时，你想守护什么？",
}

const gentleQuestion: Record<ResponseLanguage, string> = {
  en: "If you feel like pausing here, which words would you like to stay with?",
  es: "Si te apetece hacer una pausa aquí, ¿con qué palabras te gustaría quedarte?",
  el: "Αν θέλεις να σταθείς λίγο εδώ, ποιες λέξεις θα ήθελες να κρατήσεις;",
  fr: "Si tu as envie de faire une pause ici, quels mots aimerais-tu garder ?",
  de: "Wenn du hier kurz innehalten möchtest, bei welchen Worten möchtest du bleiben?",
  "zh-Hans": "如果你愿意在这里停一停，想多留意自己写下的哪些话？",
}

function buildSourceOnlyAvatarResponse(text: string, question: string): AvatarResponse {
  const source = text.trim()
  const excerpt = source.slice(0, 280).replace(/[\uD800-\uDBFF]$/, "").trimEnd()
  return {
    openingLine: "",
    mirror: excerpt,
    patternName: "",
    contradiction: "",
    socraticQuestion: question,
    integrationStep: "",
    closingLine: "",
  }
}
