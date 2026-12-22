import type { Metadata } from "next"
import Link from "next/link"
import { SafetyLine } from "@/components/safety-line"
import { LAUNCHED, platformsFor } from "@/lib/store"
import { share } from "@/lib/share"

const TITLE = "About us: why we started"
const DESCRIPTION = "Why TrackItDown started: my own car was stolen, and too many others never come back. How people nearby can help by looking out."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
  ...share(TITLE, DESCRIPTION),
}

export default function AboutPage() {
  return (
    <main id="top">
      <article className="page container">
        <div className="page__top">
          <h1>Why I started TrackItDown</h1>
          <p className="lead">
            My own car was stolen, and too many others never come back. I wanted people nearby to be able to help, by saying
            where and when they saw it.
          </p>
        </div>
        <section className="page__row">
          <h2>How TrackItDown helps</h2>
          <div className="page__body">
            <p>
              TrackItDown {LAUNCHED ? "is an app on" : "is an app coming to"} {platformsFor()}. You report a stolen vehicle,
              people nearby get an alert, and their sightings appear on a map you can share with the police.{" "}
              <Link href="/#how-it-works">See how it works</Link>.
            </p>
            <p>
              <SafetyLine />
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Who we are</h2>
          <div className="page__body">
            <p>
              Trackitdown Ltd, registered in England &amp; Wales, company no. 17532660. We&rsquo;re independent, not
              connected to any police force. To get in touch, use the form on our <Link href="/support">support page</Link>.
            </p>
          </div>
        </section>
      </article>
    </main>
  )
}
