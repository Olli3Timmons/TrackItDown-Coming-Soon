import type { Metadata } from "next"
import { SafetyLine } from "@/components/safety-line"

// The app's support page: the App Store "Support URL", and the account-deletion link Google Play asks for (#delete-account)
const SUPPORT_EMAIL = "support@trackitdown.co.uk"

export const metadata: Metadata = {
  title: "Support",
  description: "Help with the TrackItDown app, and how to delete your account.",
  alternates: { canonical: "/support" },
}

export default function SupportPage() {
  return (
    <main id="top">
      <section className="legal-page">
      <article className="mx-auto max-w-2xl px-4 py-16 text-muted-foreground [&_a]:text-link [&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:mt-2 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Support</h1>

        <h2>Contact us</h2>
        <p>
          In the app, go to You → Contact us. Or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>

        <h2 id="delete-account">Delete your account</h2>
        <p>In the app, go to You → Danger zone → Delete account.</p>
        <p>
          Can&apos;t use the app? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>{" "}from the address you
          signed up with, and we&apos;ll delete it. What is deleted, and what we must keep, is in the{" "}
          <a href="/app/privacy">privacy policy</a>.
        </p>

        <h2>Safety</h2>
        <p>
          <SafetyLine />
        </p>

        <h2>Legal</h2>
        <ul>
          <li><a href="/app/privacy">Privacy policy</a></li>
          <li><a href="/app/terms">Terms of use</a></li>
          <li><a href="/app/safety">Safety rules</a></li>
        </ul>
      </article>
      </section>
    </main>
  )
}
