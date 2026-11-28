import { LAUNCHED, MAIN_ACTION } from "@/lib/store"
import Image from "next/image"
import { Arrow, SafetyLine } from "@/components/arrow"

// hero--collage (taste-skill deal): the words on span-5; on span-6 start-7 a lit frame (the fluted-glass effect)
// holding the app on a phone, cut by the frame's foot, and one small card over its lower left that replays the
// report's three steps (layout.js, data-ly-steps; still on a phone and under reduced motion).
// The phone shows public/images/app/hero.webp: a placeholder until the real screenshots arrive (same path).
export function HeroSection() {
  return (
    <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-5">
            <p className="hero-notice">{LAUNCHED ? "Now on iPhone and Android" : "Coming soon to iPhone and Android"}</p>
            <h1 id="hero-h">The stolen vehicle app for UK communities</h1>
            <p className="hero__lead">
              Report your stolen vehicle in under a minute. People nearby get an alert, and their sightings appear on a map
              you can share with the police.
            </p>
            <div className="btn-row">
              <a className="btn btn--primary" href={MAIN_ACTION.href}>{MAIN_ACTION.label}<Arrow /></a>
            </div>
            <p className="hero__proof"><SafetyLine /></p>
          </div>
          <div
            className="hero__art span-6 start-7"
            data-fx="fluted-glass"
            role="img"
            aria-label="The TrackItDown app on a phone, and a report's progress: vehicle reported, people nearby alerted, a sighting on the map"
          >
            <div className="ly-piece ly-piece--main device" aria-hidden="true">
              <Image src="/images/app/hero.webp" alt="" width={600} height={1172} priority />
            </div>
            <div className="ly-piece ly-piece--note d-card" aria-hidden="true" data-ly-steps="700">
              <div className="d-card__row"><b>Your report</b><span className="d-chip" data-step data-step-at="3">Live</span></div>
              <div className="d-note__line" data-step><i>✓</i><span><b>Vehicle reported</b> with photos</span></div>
              <div className="d-note__line" data-step><i>✓</i><span><b>People nearby</b> alerted</span></div>
              <div className="d-note__line" data-step><i>✓</i><span><b>New sighting</b> on your map</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
