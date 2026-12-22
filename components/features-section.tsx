"use client"

import { useEffect, useRef } from "react"
import { AnonArt, AreaArt, ChatArt, LocationArt, RoughArt } from "@/components/feature-art"
import { ScrollScene } from "@/components/scroll-scene"

// What else the app does. Each fact comes from the app's terms and privacy pages (public/app/*.html) or the FAQ: change
// them together. Each drawing plays with scrolling (or swiping), and again when its card is hovered.
const features = [
  { title: "Message each other", text: "Owners and spotters can send messages in the app, and you can block anyone who messages you.", Art: ChatArt },
  { title: "Choose your alert area", text: "Pick where you want to hear about stolen vehicles. Its centre is rounded to about a kilometre before it’s stored.", Art: AreaArt },
  { title: "Others see a rough location", text: "Where a vehicle was last seen is shown to about a kilometre, unless you say it was taken from a street or car park.", Art: RoughArt },
  { title: "No background tracking", text: "The app asks for your location only while you’re using it.", Art: LocationArt },
  { title: "Stay anonymous", text: "Turn on anonymous mode and the owner sees your sighting, not who sent it.", Art: AnonArt },
]

export function FeaturesSection() {
  const row = useRef<HTMLDivElement>(null)

  // The row can be reached by keyboard only while it actually scrolls (phone widths)
  useEffect(() => {
    const el = row.current
    if (!el) return
    const set = () => (el.scrollWidth > el.clientWidth ? el.setAttribute("tabindex", "0") : el.removeAttribute("tabindex"))
    set()
    window.addEventListener("resize", set)
    return () => window.removeEventListener("resize", set)
  }, [])

  return (
    <section className="section section--well" id="features" aria-labelledby="features-h">
      <div className="container">
        <div className="head features__head">
          <h2 id="features-h">More in the app</h2>
          <p className="lead">Built so people can help without giving much away.</p>
        </div>
        <div className="features" ref={row} role="group" aria-labelledby="features-h">
          {/* role="list": Safari drops list semantics when the bullets are removed */}
          <ul className="features__list" role="list">
            {features.map(({ title, text, Art }) => (
              <li key={title} className="feature">
                <ScrollScene className="ink" replayOn=".feature"><Art /></ScrollScene>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="features__hint" aria-hidden="true">Swipe to see all {features.length}.</p>
      </div>
    </section>
  )
}
