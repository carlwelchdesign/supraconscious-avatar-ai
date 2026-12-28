import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { getCurrentUser } from "@inner-avatar/auth/session"
import { isStripeConfigured } from "@inner-avatar/billing"
import { getPricingPageContent, prisma, type PricingPageContent } from "@inner-avatar/db"
import { PublicPolicyLinks } from "@/components/layout/public-policy-links"
import { resolveWebLanguage } from "@/lib/language"
import { getWebMessages } from "@/lib/web-messages"
import { startCheckoutAction } from "./actions"

export const dynamic = "force-dynamic"

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>
}) {
  const user = await getCurrentUser()
  const language = await resolveWebLanguage(user?.preferredLanguage)
  const messages = getWebMessages(language)
  const pricing = await getPricingPageContent(prisma, messages.pricing)
  const billingEnabled = isStripeConfigured()

  return (
    <main className="member-app public-observatory min-h-screen overflow-x-hidden bg-[var(--cream)] px-5 py-10 text-[var(--primary)] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[13px] font-light text-[var(--plum-soft)] transition-colors hover:text-[var(--primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {pricing.back}
        </Link>

        <section className="mt-14 grid min-w-0 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--clay)]">
              {pricing.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-[clamp(44px,6vw,72px)] font-light leading-[1.08] text-[var(--primary)]">
              {pricing.titleA}
              <br />
              <em className="font-normal italic text-[var(--clay)]">{pricing.titleB}</em>
            </h1>
          </div>
          <p className="min-w-0 max-w-xl text-[16px] font-light leading-[1.75] text-[var(--plum-soft)]">
            {pricing.body}
          </p>
        </section>

        <PricingStatus searchParams={searchParams} pricing={pricing} />
        {!billingEnabled ? (
          <div className="mt-8 rounded-2xl border px-5 py-4 text-[13px] font-light leading-relaxed text-[var(--plum-soft)]" style={{ background: "rgba(184,137,90,0.08)", borderColor: "rgba(184,137,90,0.18)" }}>
            {pricing.billingDisabledNotice}
          </div>
        ) : null}

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {pricing.plans.map((plan) => {
            const cadence = plan.key === "free" ? pricing.cadenceAlways : pricing.cadenceMonth
            return (
            <section
              key={plan.key}
              className="relative flex min-h-[420px] flex-col rounded-3xl border p-7"
              style={{
                background: plan.featured ? "var(--surface)" : "var(--pearl)",
                borderColor: plan.featured ? "var(--action-primary)" : "var(--border-subtle)",
                boxShadow: plan.featured ? "0 18px 60px rgba(43,27,53,0.2)" : "0 8px 38px rgba(43,27,53,0.06)",
              }}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--clay-light)]">
                    {plan.name}
                  </p>
                  {plan.featured && (
                    <span className="rounded-full bg-[var(--clay)]/15 px-3 py-1 text-xs font-medium text-[var(--clay-light)]">
                      {pricing.recommended}
                    </span>
                  )}
                </div>
                <div className="mt-5 flex flex-wrap items-end gap-2">
                  <span className="font-display text-[56px] font-light leading-none text-[var(--text-primary)]">
                    {plan.price}
                  </span>
                  <span className="pb-1 text-[13px] font-light text-[var(--text-secondary)]">
                    / {cadence}
                  </span>
                </div>
                <p className="mt-5 text-[14px] font-light leading-relaxed text-[var(--text-secondary)]">
                  {plan.description}
                </p>
              </div>

              <ul className="mt-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span
                      className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                      style={{ background: plan.featured ? "var(--clay-light)" : "var(--clay)" }}
                    />
                    <span className="text-[13px] font-light leading-relaxed text-[var(--text-secondary)]">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                {plan.billingPlan ? (
                  <form action={startCheckoutAction}>
                    <input type="hidden" name="plan" value={plan.billingPlan} />
                    <button
                      type="submit"
                      disabled={!billingEnabled}
                      className={plan.featured
                        ? "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--clay)] px-5 py-3 text-[13px] font-medium text-[var(--action-on-primary)] transition-all hover:-translate-y-px hover:bg-[var(--clay-light)] disabled:cursor-not-allowed disabled:bg-[var(--surface-raised)] disabled:text-[var(--text-secondary)] disabled:translate-y-0"
                        : "inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-[13px] font-medium text-[var(--primary)] transition-all hover:-translate-y-px disabled:cursor-not-allowed disabled:bg-[var(--surface-raised)] disabled:text-[var(--text-secondary)] disabled:translate-y-0"
                      }
                      style={plan.featured ? undefined : { borderColor: "var(--border-subtle)" }}
                    >
                      {user ? plan.cta : pricing.signInFor.replace("{plan}", plan.name)}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    {!billingEnabled ? (
                      <p className="mt-3 text-center text-xs font-light text-[var(--text-secondary)]">
                        {pricing.checkoutDisabled}
                      </p>
                    ) : null}
                  </form>
                ) : (
                  <Link
                    href={user ? "/journal" : "/register"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-[13px] font-medium text-[var(--primary)] transition-all hover:-translate-y-px"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    {user ? pricing.continueFree : plan.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </section>
          )})}
        </div>
        <footer className="mt-10 border-t border-[var(--border-subtle)] pt-5">
          <PublicPolicyLinks labels={messages.common.policyLinks} className="text-[var(--text-secondary)]" />
        </footer>
      </div>
    </main>
  )
}

async function PricingStatus({
  searchParams,
  pricing,
}: {
  searchParams: Promise<{ checkout?: string }>
  pricing: PricingPageContent
}) {
  const params = await searchParams
  if (params.checkout !== "unavailable" && params.checkout !== "invalid-plan" && params.checkout !== "cancelled") {
    return null
  }

  const message = params.checkout === "invalid-plan"
    ? pricing.status.invalidPlan
    : params.checkout === "cancelled"
      ? pricing.status.cancelled
      : pricing.status.unavailable

  return (
    <div className="mt-8 rounded-2xl border px-5 py-4 text-[13px] font-light leading-relaxed text-[var(--plum-soft)]" style={{ background: "rgba(184,137,90,0.08)", borderColor: "rgba(184,137,90,0.18)" }}>
      {message}
    </div>
  )
}
