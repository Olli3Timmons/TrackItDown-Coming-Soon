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
      <section className="legal-page support">
        <div className="support__inner">
          <div className="head">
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

          <ul className="support__ways">
            <li className="faq__card support__contact">
              <h2>Contact us</h2>
              <p>In the app, go to You &rarr; Contact us. Or send us a message here and we&rsquo;ll reply by email.</p>
              <SupportForm />
            </li>
            <li className="faq__card">
              <h2>Privacy and your data</h2>
              <p>What the app collects and how it&rsquo;s used.</p>
              {/* Plain links to /app/…: those pages are static files, so Next.js can't preload them and would log a 404 */}
              <a className="link" href="/app/privacy">Read the privacy policy</a>
            </li>
            <li className="faq__card">
              <h2>Terms and safety rules</h2>
              <p>The terms for using TrackItDown, and its safety rules.</p>
              <span className="support__links">
                <a className="link" href="/app/terms">Terms of use</a>
                <a className="link" href="/app/safety">Safety rules</a>
              </span>
            </li>
          </ul>

          <section className="support__delete" id="delete-account" aria-labelledby="delete-h">
            <h2 id="delete-h">Delete your account</h2>
            <p>In the app, go to You &rarr; Danger zone &rarr; Delete account.</p>
            <p>
              Can&rsquo;t use the app? Send us a message with the form above, using the email address you signed up
              with, and we&rsquo;ll delete your account. What is deleted, and what we must keep, is in the{" "}
              <a className="link" href="/app/privacy">privacy policy</a>.
            </p>
          </section>

          <section className="support__common" aria-labelledby="common-h">
            <div className="support__common-head">
              <h2 id="common-h">Common questions</h2>
              <Link className="link" href="/#faq">See all questions</Link>
            </div>
            <ul className="faq__cards support__cards">
              {common.map(({ q, a }) => (
                <li key={q} className="faq__card">
                  <h3>{q}</h3>
                  <p>{a}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </main>
  )
}
