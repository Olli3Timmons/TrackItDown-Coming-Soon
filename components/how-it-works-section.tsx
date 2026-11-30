import Image from "next/image"
import { BellRing, Camera, MapPinned } from "lucide-react"

// Pinned chapter (Hallmark scroll-choreography § 4, Apple's pinned scene): each step's text scrolls on the left while
// its stage (the app screen and the card that moment produces) sticks in the middle of the screen on the right; the
// next stage slides up over it. The text brightens while it crosses the middle (CSS scroll timeline, no script).
// Phones, reduced motion and browsers without scroll timelines get the three steps in order, fully drawn.
// The screens are public/images/app/step-N.webp, placeholders until the real screenshots land at the same paths.
const steps = [
  {
    key: "report",
    tab: "Report",
    Icon: Camera,
    title: "Report your vehicle",
    text: "Add photos and the last known location in under a minute, and offer a reward if you choose.",
    image: "/images/app/step-1.webp",
  },
  {
    key: "alert",
    tab: "Alert",
    Icon: BellRing,
    title: "Alert nearby members to your vehicle",
    text: "Members near you get an alert and can report a sighting, anonymously if they choose.",
    image: "/images/app/step-2.webp",
  },
  {
    key: "track",
    tab: "Track",
    Icon: MapPinned,
    title: "Track the sightings",
    text: "Sightings appear on a live map that you can share with the police.",
    image: "/images/app/step-3.webp",
  },
]

function StepCard({ step }: { step: string }) {
  if (step === "report")
    return (
      <div className="entry">
        <div className="entry__head"><span>New report</span></div>
        <dl className="entry__cells entry__cells--stack">
          <div><dt>Photos</dt><dd>3 added</dd></div>
          <div><dt>Last known location</dt><dd>Pinned on the map</dd></div>
          <div><dt>Reward</dt><dd>Offered</dd></div>
        </dl>
      </div>
    )
  if (step === "alert")
    return (
      <div className="entry entry--note">
        <p className="entry__app">TrackItDown</p>
        <p className="entry__title">Stolen vehicle reported near you</p>
        <p>Grey estate, last seen at <span className="num">21:40</span>. Seen it? Report a sighting.</p>
      </div>
    )
  return (
    <div className="entry">
      <div className="entry__head"><span>Sightings</span><span className="num">3</span></div>
      <ul className="entry__rows">
        <li><span className="num">22:15</span> Parked up</li>
        <li><span className="num">22:48</span> Heading east</li>
        <li><span className="num">23:05</span> By the river</li>
      </ul>
      <p className="entry__foot">Share this map with the police</p>
    </div>
  )
}

export function HowItWorksSection() {
  return (
    <section className="section" id="how-it-works" aria-labelledby="steps-h">
      <div className="container">
        <div className="head">
          <h2 id="steps-h">From report to sighting</h2>
          <p className="lead">Anywhere in the UK, including Scotland and Northern Ireland.</p>
        </div>

        <ol className="chapter">
          {steps.map((s, i) => (
            <li key={s.key} className="chapter__step" style={{ "--row": i + 1 } as React.CSSProperties}>
              <div className="chapter__text">
                <s.Icon className="chapter__icon" size={24} strokeWidth={1.75} aria-hidden="true" />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className="chapter__stage">
                <div className="screen" data-slot={`step-${i + 1}`} data-kind="product" data-alt={`The app's ${s.tab.toLowerCase()} screen`}>
                  <Image src={s.image} alt={`Step ${i + 1} in the TrackItDown app: ${s.title.toLowerCase()}`} width={600} height={1172} />
                </div>
                <div className="moment__card" aria-hidden="true"><StepCard step={s.key} /></div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
