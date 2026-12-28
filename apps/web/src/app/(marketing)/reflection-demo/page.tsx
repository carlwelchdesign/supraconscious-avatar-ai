import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ChevronDown } from "lucide-react"
import { PublicPolicyLinks } from "@/components/layout/public-policy-links"
import { getWebMessages } from "@/lib/web-messages"

export const metadata: Metadata = {
  title: "Try a sample reflection | Supraconscious",
  description: "Walk through a fictional journal entry, a sample Guide reflection, and a next step chosen by the writer.",
  robots: { index: false, follow: true },
}

export default function ReflectionDemoPage() {
  return (
    <main lang="en" className="member-app public-observatory min-h-screen bg-[var(--canvas)] px-5 pb-20 pt-8 text-[var(--text-primary)] md:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="observatory-button-secondary gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Supraconscious
        </Link>

        <header className="mb-10 mt-10 md:mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--clay-light)]">Fictional example</p>
          <h1 className="observatory-heading mt-3">Try a sample reflection</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--text-secondary)]">
            Follow a fictional writer from journal entry to a next step they choose for themselves.
            This is a scripted walkthrough. There’s nothing to type, and you don’t need an account.
          </p>
        </header>

        <section aria-labelledby="sample-entry" className="observatory-panel p-5 sm:p-8">
          <h2 id="sample-entry" className="font-display text-3xl">What the writer brought</h2>
          <blockquote className="mt-4 border-l-2 border-[var(--clay-light)] pl-4 text-base leading-7 text-[var(--text-secondary)]">
            I volunteered to help with the neighborhood art fair. I’m excited about it, but now I’m being
            asked to run the whole thing. I’d rather help with one part. I also don’t want to let anyone down.
          </blockquote>
        </section>

        <details className="observatory-panel group mt-4">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 text-base font-medium sm:px-8 [&::-webkit-details-marker]:hidden">
            Read the sample Guide reflection
            <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="space-y-4 border-t border-[var(--border-subtle)] p-5 text-base leading-7 text-[var(--text-secondary)] sm:px-8">
            <p>
              You wanted to help with the fair. Running the whole thing asks something different of you.
              Maybe part of the tension is wanting to show up for your neighbors and be honest about the time you have.
            </p>
            <p className="text-[var(--text-primary)]">What part would you still be glad you said yes to?</p>
          </div>
        </details>

        <details className="observatory-panel group mt-4">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 text-base font-medium sm:px-8 [&::-webkit-details-marker]:hidden">
            See what the writer chose
            <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="space-y-4 border-t border-[var(--border-subtle)] p-5 text-base leading-7 text-[var(--text-secondary)] sm:px-8">
            <p>
              “The time part fits. I also realized I just like putting up the artwork more than organizing people.
              I’ll offer to set up the display on Saturday morning and ask who can coordinate the rest.”
            </p>
            <p>The Guide offered a possibility. The writer decided what fit, added what was missing, and chose their own next step.</p>
          </div>
        </details>
        <footer className="mt-8 border-t border-[var(--border-subtle)] pt-5">
          <PublicPolicyLinks labels={getWebMessages("en").common.policyLinks} className="text-[var(--text-secondary)]" />
        </footer>
      </div>
    </main>
  )
}
