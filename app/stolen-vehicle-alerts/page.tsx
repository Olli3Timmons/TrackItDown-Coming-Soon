import type { Metadata } from "next"
import Link from "next/link"
import { AreaArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"
import { share } from "@/lib/share"

// Every fact comes from the home page, the FAQ, or the app's terms and privacy pages (public/app/*.html): change them
// together. When the iPhone app is out, reword the title, the first paragraph and the last question.
const TITLE = "Stolen car alerts on Android, UK-wide"
const DESCRIPTION = "Get an alert on Android when a car, van or motorbike is reported stolen in the area you choose. Works across the UK, including Scotland and Northern Ireland."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/stolen-vehicle-alerts" },
  ...share(TITLE, DESCRIPTION),
}

export default function StolenVehicleAlertsPage() {
  return (
    <main id="top">
      <article className="page container">
        <div className="page__top page__top--art">
          <div className="page__intro">
            <h1>Get an alert when a car is stolen near you</h1>
            <p>
              TrackItDown is an Android app for the UK. Choose an area, and you get an alert when someone reports a vehicle
              stolen there. It covers cars, vans and motorbikes.
            </p>
          </div>
          <div className="ink page__art" aria-hidden="true"><AreaArt /></div>
        </div>
        <section className="page__row">
          <h2>How do I get alerts?</h2>
          <div className="page__body">
            <ol>
              <li>Get TrackItDown from Google Play.</li>
              <li>Create an account. You need to be 18 or over and live in the UK.</li>
              <li>Choose your alert area.</li>
              <li>Allow notifications on your phone.</li>
            </ol>
          </div>
        </section>
        <section className="page__row">
          <h2>What does an alert tell me?</h2>
          <div className="page__body">
            <p>
              The notification gives the vehicle&rsquo;s make, colour and district. Open the app to see its number plate, any
              photos and any reward.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Which thefts will I hear about?</h2>
          <div className="page__body">
            <p>
              Vehicles that people report on TrackItDown, in the area you chose. It won&rsquo;t show every theft near you. We
              don&rsquo;t check that a listed vehicle was stolen.
            </p>
            <p>
              If you&rsquo;re checking a car before you buy it, see{" "}
              <Link href="/check-if-a-car-is-stolen">how to check if a car is stolen</Link>.
            </p>
            <p>TrackItDown is independent. It isn&rsquo;t connected to any police force.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>Does it work in Scotland and Northern Ireland?</h2>
          <div className="page__body">
            <p>Yes. TrackItDown works anywhere in the UK, including Scotland and Northern Ireland.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if I see the vehicle?</h2>
          <div className="page__body">
            <ul>
              <li>Stay where you&rsquo;re safe. Never approach or follow the vehicle, or confront anyone.</li>
              <li>Send the owner a photo with where and when you saw it, but only if you can take one safely.</li>
              <li>Say if you&rsquo;re not sure it&rsquo;s the one.</li>
            </ul>
            <p>
              Choose &ldquo;Hide my name&rdquo; and the owner sees your sighting, not who sent it. See{" "}
              <Link href="/report-a-sighting">how to report a sighting</Link>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Do you store my exact location?</h2>
          <div className="page__body">
            <p>
              Not for your alert area. We round its centre to about a kilometre before we store it.{" "}
              <a href="/app/privacy">The app&rsquo;s privacy policy</a> explains how it uses your location.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if my own vehicle is stolen?</h2>
          <div className="page__body">
            <p>
              Report it to the police first and get a crime reference number. Then report it on TrackItDown, so people nearby
              can look out for it. Our guide covers <Link href="/stolen-car">what to do if your car is stolen</Link>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Can I get it on iPhone?</h2>
          <div className="page__body">
            <p>Not yet. It&rsquo;s coming to iPhone, but we don&rsquo;t have a date yet.</p>
            <p>
              <SafetyLine />
            </p>
            <StoreButtons />
          </div>
        </section>
      </article>
    </main>
  )
}
