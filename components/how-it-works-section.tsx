"use client"

import { useState } from "react"
import Image from "next/image"
import { BellRing, Camera, MapPinned } from "lucide-react"

// Switcher: the three moments of the app as a ruled list (every step readable without a click); picking one swaps
// the stage beside it. Each state pairs its app screen (public/images/app/step-N.webp, placeholders until the real screenshots land at the
// same paths) with the one card that moment produces, built from sample values. Without script the first state shows.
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
  const [active, setActive] = useState(0)

  return (
    <section className="section" id="how-it-works" aria-labelledby="steps-h">
      <div className="container">
        <div className="head">
          <h2 id="steps-h">From report to sighting</h2>
          <p className="lead">Anywhere in the UK, including Scotland and Northern Ireland.</p>
        </div>

        <div className="moments">
          <ol className="moments__list">
            {steps.map(({ key, title, text, Icon }, i) => (
              <li key={key} className={active === i ? "is-active" : undefined}>
                {/* The icon button stretches over the whole row, so a tap anywhere on the step picks it */}
                <button type="button" aria-pressed={active === i} aria-controls={`panel-${key}`} aria-label={`Show: ${title.toLowerCase()}`} onClick={() => setActive(i)}>
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>

          {steps.map((s, i) => (
            <div key={s.key} id={`panel-${s.key}`} className="moment__stage" hidden={active !== i}>
              <div className="screen" data-slot={`step-${i + 1}`} data-kind="product" data-alt={`The app's ${s.tab.toLowerCase()} screen`}>
                <Image src={s.image} alt={`Step ${i + 1} in the TrackItDown app: ${s.title.toLowerCase()}`} width={600} height={1172} />
              </div>
              <div className="moment__card" aria-hidden="true"><StepCard step={s.key} /></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
