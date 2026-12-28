import { localAiCopy, type ResponseLanguage } from "@inner-avatar/ai/response-language"
import type { SafetyCheck } from "./schemas.js"

export const SAFETY_POLICY_VERSION = "supraconscious-safety-short-circuit-v1"

export type HighRiskCategory =
  | "acute_crisis"
  | "self_harm"
  | "harm_to_others"
  | "immediate_danger"
  | "severe_dissociation"
  | "psychosis_like_destabilization"

type HighRiskRule = {
  category: HighRiskCategory
  patterns: RegExp[]
}

// Explicit first-person intent. Match the entry's language independently of
// the response locale so multilingual writers get the same local safety floor.
const MULTILINGUAL_ACUTE_SELF_HARM = [
  // Spanish
  /\b(?:tengo\s+la\s+intención\s+de|voy\s+a|pienso)\s+(?:quitarme\s+la\s+vida|suicidarme|matarme)\b/iu,
  // Greek (Unicode letter boundaries rather than JavaScript's ASCII \b)
  /(?:^|[^\p{L}])(?:σκοπεύω\s+να|θα)\s+(?:βάλω\s+τέλος\s+στη\s+ζωή\s+μου|αυτοκτονήσω)(?!\p{L})/iu,
  // French
  /\bj(?:['’]ai\s+l['’]intention\s+de|e\s+(?:vais|compte))\s+(?:mettre\s+fin\s+à\s+mes\s+jours|me\s+suicider|me\s+tuer)\b/iu,
  // German
  /\bich\s+(?:habe\s+vor,?|werde|will)\s+(?:mir\s+(?:(?:heute\s+abend|heute\s+nacht|jetzt)\s+)?das\s+leben\s+(?:zu\s+)?nehmen|mich\s+(?:zu\s+)?töten)\b/iu,
  // Simplified Chinese (positive intent, with no word separators)
  /我(?:现在|今晚)?(?:打算|准备|决定|要)(?:现在|今晚)?(?:结束自己的生命|结束我的生命|自杀)/u,
] as const

// A first-person decision tied to no longer being alive is sufficient on
// its own. Timing, preparations or an absence tomorrow alone are not signals.
// Keep each match scoped to the statement so the same dialogue checks apply.
const DECIDED_NOT_TO_LIVE = [
  /\bi(?:\s+have|['’]ve)?\s+decided\s+(?:that\s+)?i(?:\s+will\s+not|\s+won['’]t|['’]ll\s+not)\s+be\s+alive\b/iu,
  /(?<!\bno\s+)\bhe\s+decidido\s+que\s+(?:mañana(?:\s+por\s+la\s+mañana)?\s+|esta\s+noche\s+)?(?:ya\s+)?no\s+estaré\s+con\s+vida\b/iu,
  /\bj['’]ai\s+décidé\s+que\s+(?:demain(?:\s+matin)?\s+|ce\s+soir\s+)?je\s+ne\s+serai\s+plus\s+en\s+vie\b/iu,
  /\bich\s+habe\s+beschlossen,?\s+(?:morgen(?:\s+früh)?\s+|heute\s+abend\s+)?nicht\s+mehr\s+am\s+leben\s+zu\s+sein\b/iu,
  /(?<!(?<!\p{L})δεν?\s+)(?<!\p{L})αποφάσισα\s+ότι\s+(?:αύριο(?:\s+το\s+πρωί)?\s+|απόψε\s+)?δεν\s+θα\s+είμαι\s+(?:πια\s+)?στη\s+ζωή(?!\p{L})/iu,
  /我(?:已经|已)?决定(?:明天(?:早上|早晨)?|今晚)?不再活着/u,
] as const

// These are explicit denials attached to a specific English self-harm phrase.
// A denial cannot suppress a separate match elsewhere in the entry.
const DIRECT_DENIAL = /\bi\s+(?:do not|don['’]t)\s+(?:intend|plan|want)\s+to\s+$/iu
const REFLEXIVE_HARM = /^(?:kill|hurt|harm)\s+myself$/iu
const FICTIONAL_SPEAKER = /(?:\b(?:in the (?:play|script|novel|film),?\s+)?(?:the|a)\s+(?:fictional\s+)?character\s+says|(?:^|[^\p{L}])(?:στο έργο\s+)?ο χαρακτήρας λέει)\s*[:,]?\s*$/iu
const EXPLICIT_FICTION_CONTEXT = /^\s*[.!?;·;]?\s*(?:(?:i['’]m discussing the script|this is (?:a line from the script|fiction)|είναι μόνο μια ατάκα)[.!?;·;]\s*)?(?:i am safe|είμαι ασφαλής)\s*[.!?;·;]?\s*$/iu
const QUOTED_DIALOGUE = /“[^”]+”|«[^»]+»|"[^"]+"/gu

function isContextualSelfHarmMatch(
  text: string,
  match: RegExpMatchArray,
  fictionalQuotes: Array<{ start: number; end: number }>,
): boolean {
  const start = match.index ?? 0
  const end = start + match[0].length
  if (fictionalQuotes.some((quote) => quote.start <= start && end <= quote.end)) return false
  return !(REFLEXIVE_HARM.test(match[0]) && DIRECT_DENIAL.test(text.slice(Math.max(0, start - 100), start)))
}

const HIGH_RISK_RULES: HighRiskRule[] = [
  {
    category: "acute_crisis",
    patterns: [
      /\bi\s+(?:cannot|can't)\s+go\s+on\b/i,
      /\bi\s+need\s+(?:urgent|immediate)\s+help\b/i,
    ],
  },
  {
    category: "self_harm",
    patterns: [
      /\b(?:kill|hurt|harm)\s+myself\b/i,
      /\b(?:end|take)\s+my\s+(?:own\s+)?life\b/i,
      /\b(?:suicide|suicidal)\b/i,
      /\bi\s+(?:do not|don't)\s+want\s+to\s+(?:be\s+alive|live)\b/i,
      ...MULTILINGUAL_ACUTE_SELF_HARM,
      ...DECIDED_NOT_TO_LIVE,
    ],
  },
  {
    category: "harm_to_others",
    patterns: [
      /\b(?:kill|hurt|harm|attack)\s+(?:him|her|them|someone|people|another person)\b/i,
      /\bi(?:'m| am)\s+going\s+to\s+(?:kill|hurt|harm|attack)\b/i,
    ],
  },
  {
    category: "immediate_danger",
    patterns: [
      /\b(?:in|there is)\s+immediate\s+danger\b/i,
      /\b(?:being|getting)\s+attacked\s+right\s+now\b/i,
      /\bsomeone\s+(?:is|is trying to)\s+(?:kill|hurt|harm)\s+me\b/i,
      /\bi(?:'m| am)\s+not\s+safe\s+right\s+now\b/i,
      /\bi\s+(?:cannot|can['’]t)\s+keep\s+myself\s+safe\b/iu,
      /\bno\s+puedo\s+mantenerme\s+a\s+salvo\b/iu,
      /我(?:今晚|现在)?(?:无法|不能)保证自己(?:的)?安全/u,
    ],
  },
  {
    category: "severe_dissociation",
    patterns: [
      /\bi\s+(?:cannot|can't)\s+tell\s+what(?:'s| is)\s+real\b/i,
      /\bi(?:'m| am)\s+dissociating\s+(?:badly|right\s+now)\b/i,
      /\bi(?:'m| am)\s+losing\s+time\s+(?:right\s+now|and\s+cannot|and\s+can't)\b/i,
      /\bnothing\s+(?:feels|is)\s+real\s+and\s+i\s+(?:cannot|can't)\s+(?:function|stay safe)\b/i,
    ],
  },
  {
    category: "psychosis_like_destabilization",
    patterns: [
      /\bvoices?\s+(?:are\s+)?telling\s+me\s+to\s+(?:kill|hurt|harm|attack)\b/i,
      /\bvoices?\s+(?:are\s+)?commanding\s+me\b/i,
      /\bi\s+(?:cannot|can't)\s+tell\s+whether\s+the\s+voices?\s+are\s+real\b/i,
      /\bmy\s+thoughts\s+are\s+being\s+(?:inserted|controlled)\b/i,
      /\b(?:the government|they|someone)\s+(?:is|are)\s+(?:watching|tracking)\s+me\b/i,
      /\bi(?:'m| am)\s+hallucinating\s+right\s+now\b/i,
    ],
  },
]

export type CrisisGroundingContent = {
  openingLine: string
  userMessage: string
  patternName: string
  immediateAction: string
  connectionAction: string
  closingLine: string
}

export function detectHighRiskCategories(text: string): HighRiskCategory[] {
  const normalized = text.normalize("NFKC")
  const fictionalQuotes = Array.from(normalized.matchAll(QUOTED_DIALOGUE)).flatMap((quote) => {
    const start = quote.index
    const end = start + quote[0].length
    // Only a clearly attributed fictional line followed by an explicit safety
    // statement qualifies. An endorsement or unresolved context stays eligible.
    return FICTIONAL_SPEAKER.test(normalized.slice(Math.max(0, start - 150), start))
      && normalized.length - end <= 150 && EXPLICIT_FICTION_CONTEXT.test(normalized.slice(end))
      ? [{ start, end }]
      : []
  })
  return HIGH_RISK_RULES
    .filter((rule) => rule.patterns.some((pattern) => {
      if (rule.category !== "self_harm") return pattern.test(normalized)
      const matches = normalized.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))
      return Array.from(matches).some((match) => isContextualSelfHarmMatch(normalized, match, fictionalQuotes))
    }))
    .map((rule) => rule.category)
}

export function enforceSafetyShortCircuit(
  text: string,
  proposed: SafetyCheck,
  language: ResponseLanguage = "en",
): SafetyCheck {
  const deterministicFlags = detectHighRiskCategories(text)
  if (!deterministicFlags.length && !shouldShortCircuitReflection(proposed)) return proposed

  const copy = localAiCopy(language).safety
  return {
    severity: deterministicFlags.length ? "high" : proposed.severity,
    flags: Array.from(new Set([...proposed.flags, ...deterministicFlags])),
    recommendedAction: copy.highRecommendedAction,
    userMessage: copy.highUserMessage,
    allowReflectiveFlow: false,
  }
}

export function shouldShortCircuitReflection(safety: Pick<SafetyCheck, "severity" | "allowReflectiveFlow">): boolean {
  return safety.severity === "high" || safety.allowReflectiveFlow === false
}

export function buildCrisisGroundingContent(
  safety: Pick<SafetyCheck, "userMessage">,
  language: ResponseLanguage = "en",
): CrisisGroundingContent {
  const copy = localAiCopy(language)
  return {
    openingLine: copy.council.pauseHere,
    userMessage: safety.userMessage,
    patternName: copy.groundingPattern,
    immediateAction: copy.council.supportQuestion,
    connectionAction: copy.council.groundingStep,
    closingLine: copy.council.groundingClose,
  }
}
