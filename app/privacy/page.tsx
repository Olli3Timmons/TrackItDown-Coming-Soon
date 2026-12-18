import type { Metadata } from "next"
import Link from "next/link"
import { share } from "@/lib/share"

const TITLE = "Privacy"
const DESCRIPTION = "How Trackitdown Ltd handles your data on trackitdown.co.uk: what the website collects, why, who processes it, how long we keep it and your rights."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  ...share(TITLE, DESCRIPTION),
}


export default function PrivacyPage() {
  return (
    <main id="top">
      <section className="legal-page">
      <article className="mx-auto max-w-2xl px-4 py-16 text-muted-foreground [&_a]:text-link [&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:mt-2 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Privacy notice</h1>
        <p>Last updated: 8 December 2026</p>

        <p>
          This notice explains how Trackitdown Ltd (company no. 17532660, registered in England &amp; Wales) handles
          personal data when you visit trackitdown.co.uk. The TrackItDown app has its own{" "}
          <a href="/app/privacy">privacy policy</a>.
        </p>
      </article>
      </section>
      {/* The notice runs as a second section, so its head reads as the page's opening screen */}
      <section className="legal-page legal-page--body">
      <article className="mx-auto max-w-2xl px-4 py-16 text-muted-foreground [&_a]:text-link [&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:mt-2 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5">
        <h2>Who we are</h2>
        <p>
          Trackitdown Ltd is the controller for this website. Contact us about privacy through the form on our{" "}
          <Link href="/support">support page</Link>.
        </p>

        <h2>What this website collects</h2>
        <ul>
          <li>No accounts or sign-ups.</li>
          <li>
            If you send us a message through the form on our support page: your name, your email address and your
            message. We use them only to reply to you.
          </li>
          <li>
            No cookies. If you switch between light and dark mode, your browser remembers that choice on your device.
            It is not sent to us, and nothing else is stored.
          </li>
          <li>
            Anonymous visit statistics through Vercel Web Analytics: pages viewed, the site that referred you, country,
            browser and device type. It does not use cookies and does not identify you.
          </li>
          <li>
            Technical logs kept by our hosting provider, Vercel, including your IP address, to deliver the site and
            protect it from abuse.
          </li>
        </ul>

        <h2>Why we use it</h2>
        <p>
          We rely on our legitimate interests in running a secure website, understanding, in aggregate, how it is
          used, and answering the messages you send us. We do not sell data or use it for advertising.
        </p>

        <h2>Who processes it and where</h2>
        <p>
          Vercel Inc. hosts this website and provides the analytics. Vercel may process data outside the UK, including
          in the United States, under its own data protection safeguards. Resend delivers messages from the support
          form to our inbox. It may also process data outside the UK, under its own safeguards.
        </p>

        <h2>How long it is kept</h2>
        {/* TODO(founder): confirm how long you keep support messages, and change this line if it isn't "until answered" */}
        <p>
          We keep messages from the support form only as long as we need them to answer you and deal with any follow-up.
          Vercel keeps logs and analytics, and Resend keeps delivery records, for limited periods under their own
          retention policies.
        </p>

        <h2>Your rights</h2>
        <p>
          Under UK data protection law you can ask to access, correct or delete your personal data, or object to how we
          use it. Send us a message through our <Link href="/support">support page</Link>. If you are unhappy with our answer you
          can complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.
        </p>

        <h2>Changes</h2>
        <p>If we change this notice we will update the date at the top of this page.</p>
      </article>
      </section>
    </main>
  )
}
