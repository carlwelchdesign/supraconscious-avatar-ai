import { zodTextFormat } from "openai/helpers/zod"
import { buildGuideHandling, GUIDE_VOICE_SYSTEM_PROMPT, isBoundedGuideText, isBriefGuideQuestion } from "./guide-voice-contract.js"
import { selectDimensions, type DimensionSelection } from "./dimension-selection.js"
import { getOpenAIClient, isOpenAIConfigured, reflectiveModel } from "./openai.js"
import { languageInstruction, type ResponseLanguage } from "@inner-avatar/ai/response-language"
import { buildCrisisGroundingContent, shouldShortCircuitReflection } from "./safety-policy.js"
import {
  GeneratedPromptSchema,
  type EntryAnalysis,
  type GeneratedPrompt,
  type SafetyCheck,
} from "./schemas.js"

export async function generateSymbolicPrompt(
  analysis: EntryAnalysis,
  safety: SafetyCheck,
  language: ResponseLanguage = "en",
  context?: { journalEntry: string; dimensionSelection: DimensionSelection },
): Promise<GeneratedPrompt> {
  if (shouldShortCircuitReflection(safety)) {
    return buildGroundingSymbolicPrompt(safety, language)
  }

  const handling = buildGuideHandling(context?.dimensionSelection ?? selectDimensions({ text: "", safety }))
  const gentle = handling.payload.handlingPreference === "gentler"
  const level = gentle ? 1 : analysis.suggestedLevel
  const fallback = () => buildLocalSymbolicPrompt(language, level, gentle)
  if (!isOpenAIConfigured() || !context?.journalEntry.trim()) return fallback()

  const response = await getOpenAIClient().responses.parse({
    model: reflectiveModel,
    input: [
      {
        role: "system",
        content: `${GUIDE_VOICE_SYSTEM_PROMPT}

${handling.instruction}
Offer one optional, concise follow-up question in execution with a short title. Stay with the entry. Do not invent an exercise, prescribe actions, request materials or claim to know a pattern.
Leave materialsAndPreparation and targetPattern empty. Set level to ${level}.
${gentle ? "Leave context and integration empty. Invite a pause or an optional question about a word in the entry. Use 160 characters or fewer for the question." : "Keep context and integration brief or empty."}
${languageInstruction(language)}`,
      },
      {
        role: "user",
        content: JSON.stringify({
          journalEntry: context.journalEntry,
          ...handling.payload,
          language,
        }),
      },
    ],
    text: {
      format: zodTextFormat(GeneratedPromptSchema, "generated_prompt"),
    },
  })

  if (!response.output_parsed) {
    throw new Error("Prompt generator returned no structured output.")
  }

  const output = { ...response.output_parsed, level }
  if (output.materialsAndPreparation || output.targetPattern || !output.title.trim() || !output.execution.trim()) return fallback()
  if (gentle && (output.context || output.integration || !isBriefGuideQuestion(output.execution))) return fallback()
  const fields = [output.title, output.context, output.execution, output.integration]
  return isBoundedGuideText(context.journalEntry, fields, gentle ? 220 : 800) ? output : fallback()
}

function buildGroundingSymbolicPrompt(safety: SafetyCheck, language: ResponseLanguage): GeneratedPrompt {
  const grounding = buildCrisisGroundingContent(safety, language)
  return {
    title: grounding.openingLine,
    context: grounding.userMessage,
    materialsAndPreparation: grounding.immediateAction,
    execution: grounding.connectionAction,
    integration: grounding.closingLine,
    level: 1,
    targetPattern: grounding.patternName,
  }
}

// Source-only invitations avoid assigning a pattern or prescribing an activity.
const invitations: Record<ResponseLanguage, { title: string; ordinary: string; gentle: string }> = {
  en: {
    title: "Your words",
    ordinary: "What, if anything, would you like to carry forward from what you wrote?",
    gentle: "You can leave this here and come back whenever you like.",
  },
  es: {
    title: "Tus palabras",
    ordinary: "¿Hay algo de lo que escribiste que te gustaría llevar contigo?",
    gentle: "Puedes dejarlo aquí y volver cuando te apetezca.",
  },
  el: {
    title: "Τα λόγια σου",
    ordinary: "Υπάρχει κάτι από όσα έγραψες που θα ήθελες να κρατήσεις;",
    gentle: "Μπορείς να σταματήσεις εδώ και να επιστρέψεις όποτε θέλεις.",
  },
  fr: {
    title: "Tes mots",
    ordinary: "Y a-t-il quelque chose que tu aimerais retenir de ce que tu as écrit ?",
    gentle: "Tu peux t’arrêter ici et revenir quand tu veux.",
  },
  de: {
    title: "Deine Worte",
    ordinary: "Gibt es etwas, das du aus deinen Worten mitnehmen möchtest?",
    gentle: "Du kannst es für jetzt dabei belassen und wiederkommen, wann du möchtest.",
  },
  "zh-Hans": {
    title: "你写下的话",
    ordinary: "你写下的这些话里，有什么是你想记住的吗？",
    gentle: "你可以先停在这里，想回来时再继续。",
  },
}

function buildLocalSymbolicPrompt(language: ResponseLanguage, level: number, gentle: boolean): GeneratedPrompt {
  const copy = invitations[language]
  return {
    title: copy.title,
    context: "",
    materialsAndPreparation: "",
    execution: gentle ? copy.gentle : copy.ordinary,
    integration: "",
    level,
    targetPattern: "",
  }
}
