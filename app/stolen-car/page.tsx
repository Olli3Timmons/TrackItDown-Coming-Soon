import type { Metadata } from "next"
import Link from "next/link"
import { StolenArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"
import { LAUNCHED, platformsFor } from "@/lib/store"
import { share } from "@/lib/share"

// The official steps come from GOV.UK, "What to do if your vehicle has been stolen" (linked at the foot of the page,
// checked 10 December 2026). If that guidance changes, change this page and the date with it.
const GOVUK = "https://www.gov.uk/what-to-do-if-your-vehicle-has-been-stolen"

const HEADLINE = "What to do if your car is stolen"
const DESCRIPTION = "Your car has been stolen: report it to the police, get a crime reference number, tell your insurer, then DVLA. The steps in order, for UK drivers."

export const metadata: Metadata = {
  title: `${HEADLINE} (UK)`,
  description: DESCRIPTION,
  alternates: { canonical: "/stolen-car" },
  ...share(`${HEADLINE} (UK)`, DESCRIPTION, "article"),
}

const SITE = "https://www.trackitdown.co.uk"
const publisher = { "@type": "Organization", name: "Trackitdown", url: SITE }
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: HEADLINE,
  description: DESCRIPTION,
  image: `${SITE}/opengraph-image`,
  datePublished: "2026-12-10", // the day the page first went into the repo (git history)
  dateModified: "2026-12-10", // the "We checked this page" date at the foot of the page
  mainEntityOfPage: `${SITE}/stolen-car`,
  author: publisher,
  publisher,
}

export default function StolenCarPage() {
  return (
    <main id="top">
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can't close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article className="page container">
        <div className="page__top page__top--art">
          <div className="page__intro">
            <h1>{HEADLINE}</h1>
            <p>
              <strong>If your car is being stolen right now, call 999.</strong>{" "}Don&rsquo;t try to stop the thieves yourself.
            </p>
            <p>
              If your car has been stolen, report it to the police on 101 and get a crime reference number. Then call your
              insurer, and tell DVLA if they pay out. Here are the steps in order, for cars and vans in the UK.
            </p>
          </div>
          <div className="ink page__art" aria-hidden="true"><StolenArt /></div>
        </div>
        <section className="page__row">
          <h2><span className="page__num">1.</span> Report it to the police</h2>
          <div className="page__body">
            <p>Dial 101 and ask for your local police. Have these ready:</p>
            <ul>
              <li>registration number</li>
              <li>make and model</li>
              <li>colour</li>
            </ul>
            <p>
              You&rsquo;ll get a crime reference number. Keep it, because your insurer will need it. The police tell DVLA
              about the theft, and tell DVLA if the vehicle is found.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2><span className="page__num">2.</span> Tell your insurance company</h2>
          <div className="page__body">
            <p>Call them straight away with your crime reference number. They&rsquo;ll tell you how to make a claim.</p>
          </div>
        </section>
        <section className="page__row">
          <h2><span className="page__num">3.</span> Ask people to look out for it</h2>
          <div className="page__body">
            <p>
              Ask neighbours and nearby businesses whether their cameras caught anything, and pass what you find to the
              police. If you or anyone else spots your car, don&rsquo;t approach it. Note where and when, and tell the police.
            </p>
            <p>
              TrackItDown, our app, {LAUNCHED ? "is on" : "is coming to"} {platformsFor()}. It lets you report a stolen
              vehicle so people nearby get an alert, and their sightings appear on a map you can share with the police.{" "}
              <Link href="/#how-it-works">See how it works</Link>.
            </p>
            <p>
              <SafetyLine />
            </p>
            <StoreButtons />
          </div>
        </section>
        <section className="page__row">
          <h2><span className="page__num">4.</span> If your insurer pays out, tell DVLA</h2>
          <div className="page__body">
            <p>
              You must tell DVLA that the vehicle has been sold to the insurance company. DVLA then cancels your vehicle tax
              and sends a refund for any full months left.
            </p>
            <p>If you want to keep a private number plate, do that before you tell DVLA (see below).</p>
          </div>
        </section>
        <section className="page__row">
          <h2>If you have a private number plate</h2>
          <div className="page__body">
            <p>
              You can apply to keep it, as long as you told the police about the theft and the car was taxed and had a valid
              MOT when it was stolen.
            </p>
            <ul>
              <li>Apply by post with form V317. It costs £80.</li>
              <li>You have 2 years and 6 months from when DVLA was told about the theft.</li>
              <li>
                Your tax refund isn&rsquo;t automatic in this case. Ask DVLA for form V33 and include your crime reference
                number.
              </li>
            </ul>
          </div>
        </section>
        <section className="page__row">
          <h2>Where this advice comes from</h2>
          <div className="page__body">
            <p>
              Check the full rules in the <a href={GOVUK}>GOV.UK guide to stolen vehicles</a>. We checked this page against
              it on 10 December 2026.
            </p>
            <p>
              To protect your next car, read <Link href="/prevent-car-theft">how to stop your car being stolen</Link>.
            </p>
          </div>
        </section>
      </article>
    </main>
  )
}
