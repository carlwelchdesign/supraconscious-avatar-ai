import { PILOT_CONSENT_VERSION, REQUIRED_PILOT_CONSENTS } from "@inner-avatar/auth/consent"
import { z } from "zod"

export const MobileConsentSchema = z.object({
  consentVersion: z.literal(PILOT_CONSENT_VERSION),
  requiredConsents: z.array(z.enum(REQUIRED_PILOT_CONSENTS))
    .length(REQUIRED_PILOT_CONSENTS.length)
    .refine((items) => REQUIRED_PILOT_CONSENTS.every((type) => items.includes(type)), {
      message: "Review and accept all required items before continuing.",
    }),
  patternMemoryGranted: z.boolean().default(false),
})
