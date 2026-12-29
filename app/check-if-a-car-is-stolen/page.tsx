import type { Metadata } from "next"
import Link from "next/link"
import { LogBookArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"
import { share } from "@/lib/share"

// The buying advice comes from the pages in SOURCES (read 29 December 2026). If you add a tip, it needs a source there.
// The number plate search comes from the app's code (version 2.0.0): a whole plate, UK-wide, no account needed, listed
// vehicles only. Always keep "not listed doesn't mean not stolen" beside it. When the iPhone app is out, reword it.
const SOURCES = {
  checks: "https://www.gov.uk/checks-when-buying-a-used-car",
  dvla: "https://www.gov.uk/get-vehicle-information-from-dvla",
  ask: "https://www.askthe.police.uk/faq/?id=05d88f7a-e372-ec11-8943-002248070feb",
  essex: "https://www.essex.police.uk/police-forces/essex-police/areas/essex-police/au/about-us/buying-a-used-car/",
  gloucestershire: "https://www.gloucestershire.police.uk/cp/crime-prevention/keeping-vehicles-safe/preventing-car-vehicle-theft/",
}

const HEADLINE = "How to check if a car is stolen"
const DESCRIPTION = "A number plate alone can't tell you if a car is stolen. Get a vehicle history check, then check the log book and the numbers on the car."

export const metadata: Metadata = {
  title: `${HEADLINE} (UK)`,
  description: DESCRIPTION,
  alternates: { canonical: "/check-if-a-car-is-stolen" },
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
  datePublished: "2026-12-29", // the day the page first went into the repo (git history)
  dateModified: "2026-12-29", // the "We checked this page" date at the foot of the page
  mainEntityOfPage: `${SITE}/check-if-a-car-is-stolen`,
  author: publisher,
  publisher,
}

export default function CheckIfACarIsStolenPage() {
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
              A number plate can&rsquo;t settle it on its own, because a stolen car may be wearing another car&rsquo;s plates.
              Before you buy, get a vehicle history check. Then check the log book and the numbers on the car itself.
            </p>
            <p>
              <strong>If you think a car is stolen, don&rsquo;t approach it or confront anyone.</strong> Tell the police on
              101, or call 999 if a crime is happening.
            </p>
          </div>
          <div className="ink page__art" aria-hidden="true"><LogBookArt /></div>
        </div>
        <section className="page__row">
          <h2>What can the number plate tell me?</h2>
          <div className="page__body">
            <p>
              You can <a href={SOURCES.dvla}>look up a number plate on GOV.UK</a>. It shows details such as the car&rsquo;s tax,
              when its MOT runs out and the year it was made. Check they match what the seller told you.
            </p>
            <p>Whether the car is stolen isn&rsquo;t on GOV.UK&rsquo;s list of what it shows.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>How do I find out if it&rsquo;s recorded as stolen?</h2>
          <div className="page__body">
            <p>
              Get a vehicle history check. It can tell you whether a car is stolen, has been written off or has money owing on
              it. There&rsquo;s usually a charge.
            </p>
            <p>
              Do your own check, even if the seller shows you one. Use a reputable company that guarantees its results.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What should I check when I see the car?</h2>
          <div className="page__body">
            <ul>
              <li>The log book (V5C) has a &ldquo;DVL&rdquo; watermark.</li>
              <li>
                Its serial number isn&rsquo;t between BG8229501 and BG9999030, or BI2305501 and BI2800000. If it is, the log
                book might be stolen. Call the police as soon as it&rsquo;s safe.
              </li>
              <li>The vehicle identification number (VIN) and engine number match the log book.</li>
              <li>
                The VIN is the same everywhere it appears on the car, and the numbers aren&rsquo;t crooked or uneven.
              </li>
              <li>The name on the seller&rsquo;s photo ID matches the log book.</li>
              <li>There&rsquo;s more than one key. Be careful if there&rsquo;s only one.</li>
            </ul>
            <p>
              See the car at the seller&rsquo;s home or business, not in a street or car park. If something doesn&rsquo;t match,
              don&rsquo;t buy it.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Can I search a number plate on TrackItDown?</h2>
          <div className="page__body">
            <p>
              Yes, in our Android app. Type the whole number plate into the search box. The app looks across the UK for vehicles
              that people have listed on TrackItDown. You don&rsquo;t need an account.
            </p>
            <p>
              <strong>If it isn&rsquo;t listed, that doesn&rsquo;t mean it isn&rsquo;t stolen.</strong> We only show what people
              list with us. We don&rsquo;t have police records, and we don&rsquo;t check that a listed vehicle was stolen. Use it
              as well as a vehicle history check, never instead of one.
            </p>
            <p>
              <SafetyLine />
            </p>
            <StoreButtons />
          </div>
        </section>
        <section className="page__row">
          <h2>What if I see a car I think is stolen?</h2>
          <div className="page__body">
            <p>
              Stay where you&rsquo;re safe. Don&rsquo;t approach it, follow it or confront anyone. Tell the police on 101, or
              call 999 if a crime is happening.
            </p>
            <p>
              If it&rsquo;s listed on TrackItDown, you can also send its owner a sighting. See{" "}
              <Link href="/report-a-sighting">how to report a sighting</Link>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if I&rsquo;ve already bought it?</h2>
          <div className="page__body">
            <p>
              Tell the police on 101. The car may be returned to its owner or their insurance company. Keep the advert and your
              paperwork, because they may help the police trace the seller.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if it&rsquo;s my car that&rsquo;s been stolen?</h2>
          <div className="page__body">
            <p>
              Our guide covers <Link href="/stolen-car">what to do if your car is stolen</Link>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Where this advice comes from</h2>
          <div className="page__body">
            <ul>
              <li><a href={SOURCES.checks}>GOV.UK: check a used vehicle you&rsquo;re buying</a></li>
              <li><a href={SOURCES.dvla}>GOV.UK: get vehicle information from DVLA</a></li>
              <li><a href={SOURCES.ask}>Ask the Police</a></li>
              <li><a href={SOURCES.essex}>Essex Police</a></li>
              <li><a href={SOURCES.gloucestershire}>Gloucestershire Constabulary</a></li>
            </ul>
            <p>We checked this page against them on 29 December 2026.</p>
          </div>
        </section>
      </article>
    </main>
  )
}
