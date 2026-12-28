import { AuthForm } from "@/components/auth/auth-form"
import { loginAction } from "@inner-avatar/auth/actions"
import { configuredWebProviders } from "@inner-avatar/auth/oauth"
import { readPostLoginRedirect } from "@inner-avatar/auth/redirects"
import { choosePostAuthRedirect, readSafeNextPath } from "@inner-avatar/auth/safe-redirect"
import { getCurrentUser } from "@inner-avatar/auth/session"
import { redirect } from "next/navigation"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; next?: string }>
}) {
  const params = await searchParams
  const user = await getCurrentUser()
  if (user) redirect(choosePostAuthRedirect(await readPostLoginRedirect(user), params.next))
  const defaultEmail = readDefaultEmail(params.email)
  const nextPath = readSafeNextPath(params.next)

  return (
    <main className="member-app public-observatory flex min-h-screen items-center justify-center px-4 relative overflow-hidden" style={{ background: "var(--canvas)" }}>
      {/* ambient */}
      <span aria-hidden="true" className="member-app-ambient absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[100px] opacity-25 pointer-events-none" style={{ background: "radial-gradient(circle, #E8D5D5, transparent)" }} />
      <AuthForm providers={configuredWebProviders()} mode="login" action={loginAction} defaultEmail={defaultEmail} nextPath={nextPath} />
    </main>
  )
}

function readDefaultEmail(value: string | undefined) {
  if (!value || value.length > 160 || !value.includes("@")) return ""
  return value.trim().toLowerCase()
}
