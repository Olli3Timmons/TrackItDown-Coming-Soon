import type { ReactNode } from "react"
import Link from "next/link"
import { preload } from "react-dom"
import { StoreButtons } from "@/components/store-buttons"
import { TownStage } from "@/components/town-stage"

// The top of the home page (owner's pick, 2026-12-23): one made-up theft, told by a 3D town that stands up out of a phone.
// The words hold still while each scene plays. They are all plain HTML, so they read the same without the 3D. The alert's
// words are the app's own, as it sends them when there is no make or town to name (app repo: match_alert_zones). They are
// drawn in town-scene.js and are in the opening's pictures (public/images/town), so change all of them together.
function Part({ id, children }: { id?: string; children: ReactNode }) {
  return <section className="story__part" id={id}><div className="story__hold"><div className="story__block">{children}</div></div></section>
}

// The opening's picture is a background in app/globals.css, which a browser finds late, so this asks for it straight away.
// Each shape of window gets the picture it will show: the same tests as in the styles. Dark mode is only ever a visitor's
// own choice, so its pictures are already in their browser.
const PICTURES = {
  wide: "(min-width: 60rem) and (min-aspect-ratio: 6/5) and (not (max-aspect-ratio: 3/2)), (min-width: 35rem) and (max-height: 34rem) and (min-aspect-ratio: 3/2)",
  square: "(min-width: 60rem) and (min-aspect-ratio: 6/5) and (max-aspect-ratio: 3/2)",
  tall: "(not (min-width: 60rem)) and (not ((min-width: 35rem) and (max-height: 34rem) and (min-aspect-ratio: 3/2))), (min-width: 60rem) and (not (min-aspect-ratio: 6/5))",
}

export function TownStory() {
  for (const [name, media] of Object.entries(PICTURES)) preload(`/images/town/${name}-light.webp`, { as: "image", fetchPriority: "high", media })
  return (
    <div className="story">
      <TownStage />
      <div className="story__words">
        <Part>
          <h1>Stolen vehicle?<br /> Let your area <span className="nowrap">look out.</span></h1>
          <p className="lead">Report a stolen car, van or motorbike in under a minute. People nearby get an alert and send sightings to your map.</p>
          <div className="story__get"><StoreButtons first /></div>
        </Part>
        <Part id="how-it-works">
          <h2>You report it</h2>
          <p className="lead">Tell the police first. Then add photos and where it was last seen. You can offer a reward for sightings.</p>
        </Part>
        <Part>
          <h2>People nearby get an alert</h2>
          <p className="lead">They see your vehicle, its number plate and any reward.</p>
        </Part>
        <Part>
          <h2>Sightings reach your map</h2>
          <p className="lead">People send sightings from where they’re safe, and can hide their name. You can share the map with the police. Don’t go to the vehicle yourself.</p>
        </Part>
        <Part>
          <figure className="story__note">
            <blockquote><p>&ldquo;I started TrackItDown after my own car was stolen. I know how helpless it feels, and I wanted people nearby to be able to help.&rdquo;</p></blockquote>
            <figcaption><strong>Oliver</strong><span>Founder of TrackItDown</span></figcaption>
          </figure>
          <p className="story__more"><Link className="link" href="/about">Why I started TrackItDown</Link></p>
          <p className="story__uk">Works anywhere in the UK, including Scotland and Northern Ireland.</p>
        </Part>
      </div>
    </div>
  )
}
