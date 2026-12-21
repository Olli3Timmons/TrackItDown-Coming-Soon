import { LAUNCHED, MAIN_ACTION } from "@/lib/store"
import { SightingsMap } from "@/components/sightings-map"
import { StoreButtons } from "@/components/store-buttons"

// hero: Stage. On wide screens the sightings map, the signature, fills the whole hero, with the words on the left. On
// narrow screens the words stack over the map.
export function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-h">Stolen vehicle?<br /> Let your area <span className="nowrap">look out.</span></h1>
          <p className="lead">Report it in under a minute. People nearby send sightings to your map.</p>
          <div className="hero__actions">
            <StoreButtons />
            {/* At launch the main action is "Get the app", which the store buttons already are */}
            {!LAUNCHED && <a className="link" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</a>}
          </div>
        </div>
        <SightingsMap />
      </div>
    </section>
  )
}
