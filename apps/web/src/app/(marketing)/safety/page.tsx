import type { Metadata } from "next"
import { PolicySection, PublicPolicyPage, policyLinkClass } from "@/components/layout/public-policy-page"

export const metadata: Metadata = {
  title: "Safety and urgent support | Supraconscious",
  description: "Find urgent support and learn how Supraconscious handles signs of distress in its journal.",
}

export default function SafetyPage() {
  return (
    <PublicPolicyPage
      path="/safety"
      title="Safety and urgent support"
      description="Get help from a person when you need it. You can use the resources on this page without signing in."
    >
      <PolicySection title="Get help now" id="immediate-help">
        <p><strong>If you or someone else is in immediate danger, call your local emergency number now.</strong> If you can, ask someone you trust to stay with you or help you reach emergency care.</p>
        <p>In the United States and its territories, the 988 Suicide &amp; Crisis Lifeline offers crisis support.</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          <li><a className={policyLinkClass} href="tel:988?oai_link_source=model_response_hotline">Call 988</a></li>
          <li><a className={policyLinkClass} href="sms:988?oai_link_source=model_response_hotline">Text 988</a></li>
          <li><a className={policyLinkClass} href="https://988lifeline.org/chat/?oai_link_source=model_response_hotline">Chat with the 988 Lifeline</a></li>
        </ul>
        <p>Outside the United States and its territories, use the emergency or crisis service where you are.</p>
      </PolicySection>

      <PolicySection title="What the journal checks">
        <p>The journal screens submitted entries for signs of acute distress. When it detects a high-risk entry, it pauses the usual reflection and shows support-focused guidance instead of the ordinary exercise. The journal has built-in checks that can still flag some entries when the AI provider is unavailable.</p>
        <p>Automated checks can miss or misunderstand signs of risk, including indirect or mixed-language wording. Seek help based on what you are experiencing, even if the Guide returns an ordinary reflection.</p>
      </PolicySection>

      <PolicySection title="The Guide’s limits">
        <p>The Guide is an AI tool for personal reflection. It cannot diagnose a condition, provide treatment, monitor you in real time, or contact emergency services for you. Do not wait for a journal response or feedback review when you need urgent help.</p>
        <p>If a response feels inaccurate or too intense, you can stop the reflection and use the correction or feedback controls where available. For ongoing or worsening distress, consider reaching out to a qualified health professional.</p>
      </PolicySection>
    </PublicPolicyPage>
  )
}
