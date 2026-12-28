import type { Metadata } from "next"
import Link from "next/link"
import { PolicySection, PublicPolicyPage, policyLinkClass } from "@/components/layout/public-policy-page"

export const metadata: Metadata = {
  title: "Privacy | Supraconscious",
  description: "How Supraconscious handles journal entries, AI reflections, and account information.",
  robots: { index: false, follow: true },
}

export default function PrivacyPage() {
  return (
    <PublicPolicyPage
      path="/privacy"
      title="Privacy"
      description="How Supraconscious handles your account, journal entries, and reflections."
      draft
    >
      <PolicySection title="Information the app handles">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Account and preferences.</strong> We use your name, email, sign-in information, consent choices, and settings to run your account. If you use a supported sign-in provider, we receive basic identity information from that provider.</li>
          <li><strong>Journal and reflections.</strong> Journal text can autosave to your account while you type, before you request a reflection. We store entries, generated reflections, feedback and corrections you submit, and safety events associated with your entries. If you turn on pattern memory, the app may save recurring signals and short excerpts from entries.</li>
          <li><strong>Voice.</strong> If you use in-app dictation, OpenAI processes the audio to turn it into text. The app does not save the uploaded recording to your journal. If you play a spoken reflection, OpenAI processes the text needed to generate the audio.</li>
          <li><strong>Sessions and diagnostics.</strong> The service uses cookies to keep you signed in and remember your language. It can record security and service events, such as sign-in attempts and error diagnostics, to protect and operate the app.</li>
          <li><strong>Billing.</strong> If you subscribe, Stripe handles checkout and payment details. The app stores identifiers, plan, billing period, and subscription status to manage access.</li>
        </ul>
      </PolicySection>

      <PolicySection title="AI processing and human access">
        <p>When you request a reflection, the service can send journal text and relevant context to OpenAI for safety classification and to generate a response. OpenAI describes its API data controls and default training practices in its <a className={policyLinkClass} href="https://openai.com/enterprise-privacy/">enterprise privacy documentation</a>.</p>
        <p>The app does not publish your journal entries. Authorized administrators may access journal text through audited support and safety review workflows. Staff may review feedback you submit. Vercel hosts the web app. The service uses database hosting and can use email delivery and diagnostic services when configured.</p>
      </PolicySection>

      <PolicySection title="Manage your information">
        <ul className="list-disc space-y-2 pl-5">
          <li>In <Link className={policyLinkClass} href="/settings">Settings</Link>, you can export account data, turn pattern memory off, clear stored patterns, and revoke sessions. The controls for turning memory off and clearing stored patterns are separate.</li>
          <li>Open a saved entry from your journal history to delete the entry and its attached reflection records.</li>
          <li>Use the account deletion control in Settings to remove your account and associated records from the app database. Certain audit or diagnostic records may remain. Billing records held by Stripe and copies held in backups or by providers have separate retention and deletion processes.</li>
        </ul>
      </PolicySection>
    </PublicPolicyPage>
  )
}
