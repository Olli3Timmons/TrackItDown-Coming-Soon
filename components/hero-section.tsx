import { MAIN_ACTION } from "@/lib/store"
import { SafetyLine } from "@/components/safety-line"
import { SightingsMap } from "@/components/sightings-map"

// hero: Stage. The head and its one sentence on five columns; the sightings map, the signature, on seven.
export function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-h">Stolen vehicle?<br /> Let your area <span className="nowrap">look out.</span></h1>
          <p className="lead">Report it in under a minute. People nearby send sightings to your map.</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</a>
          </div>
          <p className="hero__safety"><SafetyLine /></p>
        </div>
        <SightingsMap />
      </div>
    </section>
  )
}
