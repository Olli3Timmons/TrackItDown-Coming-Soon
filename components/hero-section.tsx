import Image from "next/image"
import { LAUNCHED, MAIN_ACTION } from "@/lib/store"
import { SightingsMap } from "@/components/sightings-map"
import { StoreButtons } from "@/components/store-buttons"

// hero: Stage. On wide screens the sightings map, the signature, fills the whole hero: words on the left, a real app
// screen on the right (80rem and up). On narrow screens the words stack over the map and the walkthrough shows the app.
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
        {/* The owner's side of the map's story. The same file and alt text as walkthrough step 4, so it is only downloaded once */}
        <figure className="hero__phone">
          <figcaption>Example data</figcaption>
          <div className="screen">
            <Image src="/images/app/step-4.webp" alt="The app's inbox, with notifications that someone spotted your vehicle" width={880} height={1912} loading="eager" />
          </div>
        </figure>
      </div>
    </section>
  )
}
