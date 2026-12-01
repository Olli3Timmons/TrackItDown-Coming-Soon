import type { Metadata } from "next"
import Link from "next/link"

// TODO(founder): replace with real terms of use (from you or a solicitor), then drop noindex and add /terms to app/sitemap.ts
export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use for TrackItDown.",
  alternates: { canonical: "/terms" },
  robots: { index: false },
}

export default function TermsPage() {
  return (
    <main id="top">
      <section className="legal-page">
      <article className="mx-auto max-w-2xl px-4 py-16 text-muted-foreground [&_a]:text-link [&_a]:underline [&_p]:mt-3 [&_p]:leading-relaxed">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Terms of use</h1>
        <p>
          The TrackItDown app is not yet available. We will publish its terms of use here before it launches.
        </p>
        <p>
          This website has no accounts, payments or sign-ups. How we handle data on it is explained in our{" "}
          <Link href="/privacy">privacy notice</Link>.
        </p>
        <p>
          Questions? <Link href="/support">Contact us on our support page</Link>.
        </p>
      </article>
      </section>
    </main>
  )
}
