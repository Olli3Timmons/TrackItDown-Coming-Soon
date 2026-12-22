import Image from "next/image"
import { Lock } from "lucide-react"
import { StoreButtons } from "@/components/store-buttons"
import { Pin, Town } from "@/components/town-map"

// hero: the alert (owner's pick, 2026-12-22). A phone lock screen shows what a person nearby gets. On wide screens it
// stands inside the alert area on the town map; on phones it rises from the bottom of the first screen and the map waits
// for the last step of the walkthrough. Example data only. The alert's words are
// the app's own, as it sends them when there is no make or town to name (app repo: match_alert_zones). Change them together.
export function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero__town">
        <Town id="hero">
          <circle className="town__area" cx="610" cy="330" r="330" />
          <Pin x={610} y={330} w={62}>21:40</Pin>
        </Town>
      </div>
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-h">Stolen vehicle?<br /> Let your area <span className="nowrap">look out.</span></h1>
          <p className="lead">Report a stolen vehicle in under a minute. People nearby get an alert and send sightings to your map.</p>
          <div className="hero__actions"><StoreButtons /></div>
        </div>
      </div>
      <div className="phone" role="img" aria-label="Example: a phone lock screen at 22:06 with a TrackItDown alert. Car stolen in your area. It’s blue. Don’t approach it.">
        <div aria-hidden="true">
          <Lock className="phone__lock" size={18} />
          <p className="phone__time">22:06</p>
          <div className="phone__note">
            <p className="phone__app">
              <span className="wordmark__tile"><Image src="/images/logo-mark.svg" alt="" width={12} height={12} /></span>
              TrackItDown<span className="phone__when">now</span>
            </p>
            <p className="phone__title">Car stolen in your area</p>
            <p>It’s blue. Don’t approach it.</p>
          </div>
          <p className="phone__example">Example alert</p>
        </div>
      </div>
    </section>
  )
}
