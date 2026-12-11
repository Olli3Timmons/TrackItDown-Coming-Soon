import type { Metadata } from "next"
import Link from "next/link"
import { SafetyLine } from "@/components/safety-line"
import { LAUNCHED, platformsFor } from "@/lib/store"

export const metadata: Metadata = {
  title: "About us: why we started",
  description: "Why TrackItDown started: too many cars get stolen and never come back. How a community looking out can help owners get their cars home.",
  alternates: { canonical: "/about" },
}

const prose =
  "mx-auto max-w-2xl px-4 py-16 text-muted-foreground [&_a]:text-link [&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_p]:mt-3 [&_p]:leading-relaxed"

export default function AboutPage() {
  return (
    <main id="top">
      <section className="legal-page">
        <article className={prose}>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Why I started TrackItDown</h1>
          <p>
            I started TrackItDown because I&rsquo;ve seen too many cars get stolen and never come back. I believe
            communities can change that. The more people looking out, the better the chance of getting a stolen car home.
          </p>
        </article>
      </section>
      <section className="legal-page legal-page--body">
        <article className={prose}>
          <h2>How TrackItDown helps</h2>
          <p>
            TrackItDown {LAUNCHED ? "is an app on" : "is an app coming to"} {platformsFor()}. You report a stolen vehicle,
            people nearby get an alert, and their sightings appear on a map you can share with the police.{" "}
            <Link href="/#how-it-works">See how it works</Link>.
          </p>
          <p>
            <SafetyLine />
          </p>

          <h2>Who we are</h2>
          <p>
            Trackitdown Ltd, registered in England &amp; Wales, company no. 17532660. We&rsquo;re independent, not
            connected to any police force. To get in touch, use the form on our <Link href="/support">support page</Link>.
          </p>
        </article>
      </section>
    </main>
  )
}
