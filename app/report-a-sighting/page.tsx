import type { Metadata } from "next"
import Link from "next/link"
import { AnonArt } from "@/components/feature-art"
import { StoreButtons } from "@/components/store-buttons"
import { share } from "@/lib/share"

// What the owner sees, and the photo rule, come from the app's report steps (NameStep and reportSightingFlow in the app
// repo, read 24 December 2026) and its privacy page: change them together. Never call this "anonymous": the app still
// knows who sent the sighting. When the iPhone app is out, reword the first paragraph.
const TITLE = "Report a stolen car sighting, name hidden"
const DESCRIPTION = "Seen a stolen car, van or motorbike in the UK? If it's listed on TrackItDown, you can send the owner a sighting and hide your name from them."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/report-a-sighting" },
  ...share(TITLE, DESCRIPTION),
}

export default function ReportASightingPage() {
  return (
    <main id="top">
      <article className="page container">
        <div className="page__top page__top--art">
          <div className="page__intro">
            <h1>Report a stolen car sighting and hide your name</h1>
            <p>
              If the vehicle is listed on TrackItDown, you can send its owner a sighting and hide your name. The owner sees
              &ldquo;A spotter&rdquo; instead. TrackItDown is an Android app for the UK.
            </p>
            <p><strong>If a crime is happening, call 999 first.</strong> Never approach a stolen vehicle.</p>
          </div>
          <div className="ink page__art" aria-hidden="true"><AnonArt /></div>
        </div>
        <section className="page__row">
          <h2>How do I send a sighting?</h2>
          <div className="page__body">
            <ol>
              <li>Stay where you&rsquo;re safe. Don&rsquo;t follow the vehicle or go onto private property.</li>
              <li>Open TrackItDown and find the vehicle. You need an account, and to be 18 or over.</li>
              <li>Take a photo of the vehicle from a safe distance. The app needs at least one.</li>
              <li>Answer a few short questions about what you saw.</li>
              <li>Choose &ldquo;Hide my name&rdquo;, then send it.</li>
            </ol>
            <p>If you can&rsquo;t take a photo safely, don&rsquo;t take one. Tell the police what you saw instead.</p>
            <p><a href="/app/safety">Read the safety rules</a> before you report a sighting.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>What does the owner see?</h2>
          <div className="page__body">
            <ul>
              <li>&ldquo;A spotter&rdquo;, not your name.</li>
              <li>Where and when you saw the vehicle, including the exact place.</li>
              <li>Your photos and anything you write.</li>
              <li>A rough count of your past sightings.</li>
            </ul>
            <p>
              They don&rsquo;t see your name, profile photo, email or bank details. Don&rsquo;t write anything in your notes that
              says who you are.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if the owner messages me?</h2>
          <div className="page__body">
            <p>Your name stays hidden in messages about that vehicle. You can block anyone who messages you.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>Am I completely anonymous?</h2>
          <div className="page__body">
            <p>
              No. Your name is hidden from the owner, but TrackItDown still knows which account sent the sighting. We may have to
              share information with the police, if the law requires it or to prevent harm.{" "}
              <a href="/app/privacy">Read the app&rsquo;s privacy policy</a>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Can I still be paid a reward?</h2>
          <div className="page__body">
            <p>
              Yes, if the owner offered one and credits your sighting. You&rsquo;ll need to pass identity checks with Stripe, our
              payment provider. Your name stays hidden from the owner.
            </p>
            <p>Rewards are for sightings. Never go after a vehicle to earn one.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>Do you tell the police?</h2>
          <div className="page__body">
            <p>
              TrackItDown doesn&rsquo;t send sightings to the police. The owner can share them. TrackItDown is independent, and
              isn&rsquo;t connected to any police force.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if the vehicle isn&rsquo;t listed?</h2>
          <div className="page__body">
            <p>You can&rsquo;t send a sighting for it on TrackItDown. If you think it&rsquo;s stolen, tell the police.</p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if I&rsquo;m not sure it&rsquo;s the one?</h2>
          <div className="page__body">
            <p>Say so. &ldquo;I think this might be it&rdquo; is useful.</p>
            <p>
              Want to hear about thefts nearby? See <Link href="/stolen-vehicle-alerts">how stolen vehicle alerts work</Link>.
            </p>
            <StoreButtons />
          </div>
        </section>
      </article>
    </main>
  )
}
