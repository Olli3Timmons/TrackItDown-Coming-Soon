import type { Metadata } from "next"
import Link from "next/link"
import { faqs } from "@/components/faq-section"
import { SupportForm } from "@/components/support-form"

// The support URL for the App Store and Google Play. Emergencies first, then the ways to reach us, then a few of the
// home page's questions (same source, so they can't drift; the FAQPage JSON-LD stays on the home page only).
// TODO(founder): if the app has accounts, Google Play needs an account-deletion route; add it here before submitting.
export const metadata: Metadata = {
  title: "Support",
  description: "Get help with TrackItDown: contact us, your data, and common questions.",
  alternates: { canonical: "/support" },
}

const common = [0, 4, 6, 7].map((i) => faqs[i])

export default function SupportPage() {
  return (
    <main id="top">
      <section className="legal-page support">
        <div className="support__inner">
          <div className="head">
            <h1>Support</h1>
            <p className="lead">Questions about TrackItDown, this website or your data? Send us a message.</p>
          </div>

          <aside className="support__urgent" aria-labelledby="urgent-h">
            <h2 id="urgent-h">Is a vehicle being stolen right now?</h2>
            <p>
              <strong>Call 999.</strong>{" "}If it has already been stolen, report it to the police on 101 or on your
              force&rsquo;s website first. TrackItDown is independent of the police and can&rsquo;t respond to emergencies.
            </p>
          </aside>

          <ul className="support__ways">
            <li className="faq__card">
              <h2>Email us</h2>
              <p>Send us a message about the app, this website or your data, and we&rsquo;ll reply by email.</p>
              <SupportForm />
            </li>
            <li className="faq__card">
              <h2>Privacy and your data</h2>
              <p>What we collect, and how to ask us to see or delete it.</p>
              <Link className="link" href="/privacy">Read the privacy notice</Link>
            </li>
            <li className="faq__card">
              <h2>Terms of use</h2>
              <p>The terms for using this website, and the app once it launches.</p>
              <Link className="link" href="/terms">Read the terms</Link>
            </li>
          </ul>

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
