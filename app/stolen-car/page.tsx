import type { Metadata } from "next"
import Link from "next/link"
import { StolenArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"
import { LAUNCHED, platformsFor } from "@/lib/store"
import { share } from "@/lib/share"

// The official steps come from GOV.UK, "What to do if your vehicle has been stolen" (linked at the foot of the page,
// checked 29 December 2026). If that guidance changes, change this page and the date with it.
const GOVUK = "https://www.gov.uk/what-to-do-if-your-vehicle-has-been-stolen"
// Links to online reporting for all four UK nations. The guide above only mentions 101, so 101 stays first.
const REPORT = "https://www.gov.uk/report-crime"
// Towing and trackers. An English force, so the page says "In England" for towing: who tows cars in the other nations
// hasn't been checked.
const TOWED = "https://www.thamesvalley.police.uk/ro/report/lsv/report-lost-or-stolen-vehicle/"
// Insurance claims. Never say what an insurer will pay, accept or refuse. The ombudsman isn't one of the usual official
// sources (CLAUDE.md, section 7): Oliver approved it on 29 December 2026.
const CLAIMS = {
  police: "https://www.askthe.police.uk/faq/?id=8573fc5d-317d-ec11-8d21-6045bd0e67bf",
  ombudsman: "https://www.financial-ombudsman.org.uk/consumers/complaints-can-help/insurance/motor-insurance/vehicle-theft",
}
// Finding a car: number plate cameras (used by police across the UK), and devices left inside that can be tracked. Never
// suggest looking for the car, or going to where a device says it is.
const FINDING = {
  psni: "https://www.psni.police.uk/about-us/our-policies-and-procedures/automatic-number-plate-recognition",
  college: "https://www.college.police.uk/guidance/residential-burglary/initial-response",
}
// Stolen or copied number plates, and break-ins, checked the same day.
const PLATES = {
  stolen: "https://www.gov.uk/report-stolen-number-plate",
  supplier: "https://www.gov.uk/number-plate-supplier",
  cloned: "https://www.gov.uk/report-cloned-number-plate",
}
const BREAK_IN = {
  police: "https://www.askthe.police.uk/faq/?id=3cff62b1-1184-ec11-8d21-6045bd0f03e3",
  scotland: "https://www.scotland.police.uk/advice/car-and-van-theft/",
}
// Collecting a found car: GOV.UK doesn't cover it, so these are the police forces' own pages, checked the same day.
const FOUND = {
  met: "https://www.met.police.uk/advice/advice-and-information/vr/vehicle-recovery/lost-stolen/lost-or-stolen-vehicles/",
  scotland: "https://www.scotland.police.uk/contact-us/vehicle-recovery-scheme/",
  psni: "https://www.psni.police.uk/safety-and-support/roads-and-driving/recovering-stolen-vehicles",
}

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
  dateModified: "2026-12-29", // the "We checked this page" date at the foot of the page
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
              If your car has been stolen, report it to the police on 101 or online, and get a crime reference number. Then
              call your insurer, and tell DVLA if they pay out. Here are the steps in order, and what to do if the police
              find it, for cars and vans in the UK.
            </p>
          </div>
          <div className="ink page__art" aria-hidden="true"><StolenArt /></div>
        </div>
        <section className="page__row">
          <h2><span className="page__num">1.</span> Report your stolen car to the police</h2>
          <div className="page__body">
            <p>
              First, check where you parked and whether it&rsquo;s been towed away. In England, ask the local council.
            </p>
            <p>
              If it&rsquo;s been stolen, call 101 and ask for your local police, or{" "}
              <a href={REPORT}>report it online</a>. Have these ready:
            </p>
            <ul>
              <li>registration number</li>
              <li>make and model</li>
              <li>colour</li>
            </ul>
            <p>
              You&rsquo;ll get a crime reference number. Keep it, because your insurer will need it. The police tell DVLA
              about the theft, and tell DVLA if the vehicle is found.
            </p>
            <p>
              If your car has a tracker, call the tracking company straight away too. Don&rsquo;t go to where it says the car
              is. Tell the police instead.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2><span className="page__num">2.</span> Claim on your car insurance</h2>
          <div className="page__body">
            <p>
              Call your insurer straight away with your crime reference number. They&rsquo;ll tell you how to make a claim and
              what they need from you.
            </p>
            <ul>
              <li>
                Check what your policy says about theft, including any rules about keys or leaving the car unattended.
              </li>
              <li>Tell your insurer if anything changes, such as the police finding the car.</li>
            </ul>
            <p>
              If you&rsquo;re unhappy with how they handle your claim, complain to them first. You can go to the{" "}
              <a href={CLAIMS.ombudsman}>Financial Ombudsman Service</a> if you don&rsquo;t agree with their final response, or
              don&rsquo;t get one within eight weeks.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2><span className="page__num">3.</span> Help find your stolen car</h2>
          <div className="page__body">
            <p>
              Leave the searching to the police. They have cameras that read number plates, which can help them spot stolen
              vehicles. Here&rsquo;s how you can help:
            </p>
            <ul>
              <li>
                Ask neighbours and nearby businesses whether their cameras caught anything. Pass what you find to the police.
              </li>
              <li>
                If you left a phone, or anything else you can track, in the car, tell the police where it is. Don&rsquo;t go
                there yourself.
              </li>
              <li>
                If you or anyone else spots your car, don&rsquo;t approach it. Note where and when, and tell the police.
              </li>
            </ul>
            <p>
              TrackItDown, our app, {LAUNCHED ? "is on" : "is coming to"} {platformsFor()}. It lets you report a stolen
              vehicle so people nearby get an alert, and their sightings appear on a map you can share with the police. It
              doesn&rsquo;t report the theft to the police, so do step 1 first. <Link href="/#how-it-works">See how it works</Link>.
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
          <h2>Can I track my stolen car?</h2>
          <div className="page__body">
            <p>Only if the car, or something inside it, already had a tracking device.</p>
            <ul>
              <li>If your car has a tracker, call the tracking company straight away, and tell the police.</li>
              <li>Not sure if tracking was built in? Ask the company that made your car.</li>
              <li>
                If you left a phone or another device you can track in the car, tell the police where it&rsquo;s showing.
              </li>
            </ul>
            <p>
              Don&rsquo;t go there yourself. TrackItDown doesn&rsquo;t track your car. It alerts people nearby, and their
              sightings appear on a map you can share with the police.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>How to recover your car if the police find it</h2>
          <div className="page__body">
            <p>
              Don&rsquo;t go and get it yourself. If you know where your car is, leave it there and tell the police. If they
              find it, they&rsquo;ll usually have it moved somewhere safe. You&rsquo;ll then be told where it is and how to
              collect it, often by letter.
            </p>
            <ul>
              <li>
                If you&rsquo;ve made a claim, speak to your insurer before you arrange collection. They may want to collect
                the car themselves.
              </li>
              <li>
                Call before you travel. Ask which documents and keys to bring, and whether there&rsquo;s anything to pay.
              </li>
              <li>
                Don&rsquo;t leave it long. Some police forces charge for storage, and some dispose of cars that aren&rsquo;t
                collected within days.
              </li>
              <li>Have a garage check the car before you drive it. It may have been damaged.</li>
            </ul>
            <p>The rules vary between police forces, so follow the instructions you&rsquo;re given.</p>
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
          <h2>What if only my number plates were stolen?</h2>
          <div className="page__body">
            <p>
              Report it to the police and get a crime reference number. Then write to DVLA with that number and your
              registration number. <a href={PLATES.stolen}>GOV.UK has the address</a>.
            </p>
            <p>
              You&rsquo;ll need new plates before you can drive the car. Get them from
              a <a href={PLATES.supplier}>registered number plate supplier</a>. They&rsquo;ll need to see original documents,
              such as your passport and log book (V5C).
            </p>
            <p>
              If you&rsquo;re sent a fine for something you didn&rsquo;t do, someone may be using your registration number.
              Follow the <a href={PLATES.cloned}>GOV.UK steps for cloned number plates</a>.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>What if my car was broken into, but not taken?</h2>
          <div className="page__body">
            <p>
              If it&rsquo;s happening now, call 999. If not, <a href={REPORT}>report it to the police online</a> or on 101,
              even if you don&rsquo;t plan to claim on your insurance.
            </p>
            <p>
              If the thief may have touched something, ask the police about fingerprints. Until then, handle it as little as
              you can, and wear gloves.
            </p>
            <p>
              Then call your insurer. Check what you&rsquo;re covered for, and ask if you should replace the locks.
            </p>
          </div>
        </section>
        <section className="page__row">
          <h2>Where this advice comes from</h2>
          <div className="page__body">
            <p>
              Check the full rules in the <a href={GOVUK}>GOV.UK guide to stolen vehicles</a>. The advice on collecting a
              found car comes from the <a href={FOUND.met}>Metropolitan Police</a>,{" "}
              <a href={FOUND.scotland}>Police Scotland</a> and the{" "}
              <a href={FOUND.psni}>Police Service of Northern Ireland</a>. The advice on trackers, and on
              checking whether it&rsquo;s been towed, comes from <a href={TOWED}>Thames Valley Police</a>. The advice on
              insurance claims comes from <a href={CLAIMS.police}>Ask the Police</a> and the{" "}
              <a href={CLAIMS.ombudsman}>Financial Ombudsman Service</a>. The advice on finding a car comes from
              the <a href={FINDING.psni}>Police Service of Northern Ireland</a> and the{" "}
              <a href={FINDING.college}>College of Policing</a>.
            </p>
            <p>
              The advice on number plates comes from GOV.UK, linked in that section. The advice on break-ins comes
              from <a href={BREAK_IN.police}>Ask the Police</a>{" "}
              and <a href={BREAK_IN.scotland}>Police Scotland</a>. We checked this page against them all on 29 December 2026.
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
