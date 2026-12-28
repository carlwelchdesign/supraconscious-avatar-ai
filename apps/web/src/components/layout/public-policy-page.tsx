import type { ReactNode } from "react"
import Link from "next/link"
import { PublicPolicyLinks } from "@/components/layout/public-policy-links"
import { getWebMessages } from "@/lib/web-messages"

export function PublicPolicyPage({
  title,
  description,
  path,
  draft,
  children,
}: {
  title: string
  description: string
  path: "/privacy" | "/terms" | "/safety"
  draft?: boolean
  children: ReactNode
}) {
  return (
    <main lang="en" className="member-app public-observatory min-h-screen bg-[var(--canvas)] px-5 py-8 text-[var(--text-primary)] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="observatory-button-secondary">Back to Supraconscious</Link>
        <article>
          <header className="my-8 sm:my-10">
            <h1 className="observatory-heading">{title}</h1>
            <p className="mt-4 max-w-prose text-base leading-7 text-[var(--text-secondary)]">{description}</p>
            {draft && <p className="mt-3 text-sm font-medium">Review draft · December 14, 2026</p>}
          </header>
          <div className="space-y-6">{children}</div>
        </article>
        <footer className="mt-8 border-t border-[var(--border-subtle)] pt-5">
          <PublicPolicyLinks labels={getWebMessages("en").common.policyLinks} currentPath={path} />
        </footer>
      </div>
    </main>
  )
}

export function PolicySection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="observatory-panel scroll-mt-6 p-5 sm:p-7">
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-7 text-[var(--text-secondary)]">{children}</div>
    </section>
  )
}

export const policyLinkClass = "font-medium text-[var(--text-primary)] underline underline-offset-4"
