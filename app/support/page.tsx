import type { Metadata } from "next"
import Link from "next/link"
import { faqs } from "@/components/faq-section"
import { SupportForm } from "@/components/support-form"
import { share } from "@/lib/share"

// The app's support page: the App Store "Support URL", and the account-deletion link Google Play asks for
// (#delete-account: keep that id). Emergencies first, then the ways to get help, then a few of the home page's
// questions (same source, so they can't drift; the FAQPage JSON-LD stays on the home page only).
// No address on the page: messages go through the form, which emails them on from the server.
const TITLE = "Help, support and account deletion"
const DESCRIPTION = "Help with the TrackItDown app: how to delete your account, answers to common questions, and a form to contact us."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/support" },
  ...share(TITLE, DESCRIPTION),
}

const common = [0, 4, 6, 7].map((i) => faqs[i])

export default function SupportPage() {
  return (
    <main id="top">
      <div className="page container support">
        <div className="page__top">
          <h1>Support</h1>
          <p className="lead">Questions about the TrackItDown app, this website or your data? Send us a message.</p>
        </div>

        <aside className="support__urgent" aria-labelledby="urgent-h">
          <h2 id="urgent-h">Is a vehicle being stolen right now?</h2>
          <p>
            <strong>Call 999.</strong>{" "}If it has already been stolen, report it to the police on 101 or on your
            force&rsquo;s website first. Never approach a stolen vehicle, or confront anyone. TrackItDown is independent of
            the police and can&rsquo;t respond to emergencies.
          </p>
        </aside>

        <section className="page__row" aria-labelledby="contact-h">
          <div className="page__side">
            <h2 id="contact-h">Contact us</h2>
            <p>In the app, go to You &rarr; Contact us. Or send us a message here and we&rsquo;ll reply by email.</p>
          </div>
          <SupportForm />
        </section>

        <section className="page__row" id="delete-account" aria-labelledby="delete-h">
          <h2 id="delete-h">Delete your account</h2>
          <div className="page__body">
            <p>In the app, go to You &rarr; Danger zone &rarr; Delete account.</p>
            <p>
              Can&rsquo;t use the app? Send us a message with the form above, using the email address you signed up
              with, and we&rsquo;ll delete your account. What is deleted, and what we must keep, is in the{" "}
              <a href="/app/privacy">privacy policy</a>.
            </p>
          </div>
        </section>

        <section className="page__row" aria-labelledby="rules-h">
          <h2 id="rules-h">Privacy, terms and safety</h2>
          {/* Plain links to /app/…: those pages are static files, so Next.js can't preload them and would log a 404 */}
          <div className="page__body">
            <p><a href="/app/privacy">Privacy policy</a>: what the app collects and how it&rsquo;s used.</p>
            <p><a href="/app/terms">Terms of use</a>: the terms for using TrackItDown.</p>
            <p><a href="/app/safety">Safety rules</a>: how to use it safely.</p>
          </div>
        </section>

        <section className="page__row" aria-labelledby="common-h">
          <div className="page__side">
            <h2 id="common-h">Common questions</h2>
            <p><Link href="/#faq">See all questions</Link></p>
          </div>
          <div className="page__body support__answers">
            {common.map(({ q, a }) => (
              <div key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
