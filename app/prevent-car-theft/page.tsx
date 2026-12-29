import type { Metadata } from "next"
import Link from "next/link"
import { PouchArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"
import { LAUNCHED, platformsFor } from "@/lib/store"
import { share } from "@/lib/share"

// Every tip comes from the pages in SOURCES (read 29 December 2026). If you add one, it needs a source there.
const SOURCES = {
  scotland: "https://www.scotland.police.uk/what-s-happening/news/2024/march/advice-to-motorists-following-vehicle-thefts-in-ayrshire",
  scotlandAdvice: "https://www.scotland.police.uk/advice/car-and-van-theft/",
  gloucestershire: "https://www.gloucestershire.police.uk/cp/crime-prevention/keeping-vehicles-safe/preventing-car-vehicle-theft/",
  avon: "https://www.avonandsomerset.police.uk/crime-prevention-advice/keep-your-vehicles-safe/prevent-vehicle-theft/",
  greenwich: "https://www.royalgreenwich.gov.uk/news/2024/tips-how-prevent-car-theft",
}

const HEADLINE = "How to stop your car being stolen"
const DESCRIPTION = "How to protect your car from theft: keep keys away from doors, block keyless signals, use a steering lock and park safely. Advice for UK drivers."

export const metadata: Metadata = {
  title: `${HEADLINE} (UK)`,
  description: DESCRIPTION,
  alternates: { canonical: "/prevent-car-theft" },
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
  datePublished: "2026-12-11", // the day the page first went into the repo (git history)
  dateModified: "2026-12-29", // the "We checked this page" date at the foot of the page
  mainEntityOfPage: `${SITE}/prevent-car-theft`,
  author: publisher,
  publisher,
}

export default function PreventCarTheftPage() {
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
              Lock it every time, keep your keys away from doors and windows, and use a steering wheel lock. If your car
              has keyless entry, keep the key in a signal-blocking pouch. Here&rsquo;s how to make your car harder to steal.
            </p>
          </div>
          <div className="ink page__art" aria-hidden="true"><PouchArt /></div>
        </div>
        <section className="page__row">
          <h2>How do I stop keyless car theft?</h2>
          <div className="page__body">
            <p>
              Thieves can pick up the signal from your key, even when it&rsquo;s inside your home, and use it to open your
              car.
            </p>
            <ul>
              <li>Keep your key, and any spare, away from your car, doors and windows.</li>
              <li>Put it in a signal-blocking pouch, also called a Faraday pouch.</li>
              <li>If you can turn off your key&rsquo;s wireless signal, do that when you&rsquo;re not using it.</li>
              <li>Check the pouch still works every few months.</li>
              <li>If you buy a second-hand car, have its keys reprogrammed.</li>
            </ul>
          </div>
        </section>
        <section className="page__row">
          <h2>What security should I add to my car?</h2>
          <div className="page__body">
            <ul>
              <li>A steering wheel lock, which helps put thieves off. Pedal and gear stick locks are other options.</li>
              <li>Look for locks with a Sold Secure rating, which shows how much of an attack they can resist.</li>
              <li>
                An alarm and an immobiliser, which stops the car starting without the right key. If your car has neither,
                think about getting them fitted. Look for a Thatcham rating.
              </li>
              <li>
                A cover or lock for the diagnostic port, the socket garages plug into. Thieves can use it to start some cars.
              </li>
              <li>A tracker, which can help the police find your car quickly if it&rsquo;s taken.</li>
            </ul>
          </div>
        </section>
        <section className="page__row">
          <h2>Where should I park?</h2>
          <div className="page__body">
            <ul>
              <li>In your garage if you have one, or on your drive.</li>
              <li>On the street, choose a well-lit, busy spot, even if it means a slightly longer walk.</li>
              <li>In car parks, look for staffed ones, or ones with the Park Mark safer parking award.</li>
              <li>At home, think about a camera, video doorbell or motion-sensor light that covers your car.</li>
            </ul>
          </div>
        </section>
        <section className="page__row">
          <h2>What shouldn&rsquo;t I leave in my car?</h2>
          <div className="page__body">
            <ul>
              <li>
                Your keys, even for a minute. Turn the engine off and take them with you, even if you&rsquo;re defrosting the
                car.
              </li>
              <li>Your logbook and service history. Keep them at home, because they make a stolen car easier to sell.</li>
              <li>Bags, wallets, sat-navs and other valuables.</li>
            </ul>
            <p>Before you walk away, check the doors are locked and the windows and sunroof are shut.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if my car is stolen anyway?</h2>
          <div className="page__body">
            <p>
              Report it to the police, then tell your insurer. Our guide takes you through{" "}
              <Link href="/stolen-car">what to do if your car is stolen</Link>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Look out for your area</h2>
          <div className="page__body">
            <p>
              TrackItDown, our app, {LAUNCHED ? "is on" : "is coming to"} {platformsFor()}. When a vehicle is stolen near
              you, you get an alert. If you see it, send the owner a sighting from where you&rsquo;re safe. If yours is ever
              stolen, you can report it there too. <Link href="/#how-it-works">See how it works</Link>.
            </p>
            <p>
              <SafetyLine />
            </p>
            <StoreButtons />
          </div>
        </section>
        <section className="page__row">
          <h2>Where this advice comes from</h2>
          <div className="page__body">
            <ul>
              <li><a href={SOURCES.scotland}>Police Scotland</a></li>
              <li><a href={SOURCES.scotlandAdvice}>Police Scotland: car and van theft</a></li>
              <li><a href={SOURCES.avon}>Avon and Somerset Police</a></li>
              <li><a href={SOURCES.gloucestershire}>Gloucestershire Constabulary</a></li>
              <li><a href={SOURCES.greenwich}>Royal Borough of Greenwich</a></li>
            </ul>
            <p>We checked this page against them on 29 December 2026.</p>
          </div>
        </section>
      </article>
    </main>
  )
}
