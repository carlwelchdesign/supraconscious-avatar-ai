import Link from "next/link"

const policies = [
  ["privacy", "/privacy"],
  ["terms", "/terms"],
  ["safety", "/safety"],
] as const

export function PublicPolicyLinks({
  labels,
  className,
  currentPath,
}: {
  labels: { navigation: string; privacy: string; terms: string; safety: string }
  className?: string
  currentPath?: (typeof policies)[number][1]
}) {
  return (
    <nav aria-label={labels.navigation} className={className}>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {policies.map(([name, href]) => (
          <li key={href}>
            <Link
              href={href}
              hrefLang="en"
              aria-current={currentPath === href ? "page" : undefined}
              className="inline-flex min-h-8 items-center rounded-sm underline decoration-current/60 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {labels[name]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
