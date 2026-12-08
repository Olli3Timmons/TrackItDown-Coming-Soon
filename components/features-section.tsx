"use client"

import { useEffect, useRef } from "react"
import { AnonArt, AreaArt, ChatArt, LocationArt, RoughArt, ShareArt } from "@/components/feature-art"

// What else the app does, in two groups. Each fact comes from the app's terms and privacy pages (public/app/*.html) or
// the FAQ: change them together. A card's drawing replays when it is hovered; touch screens have no hover, so there it
// plays once as the card scrolls into view. `wide` cards take two columns of the lined grid.
const groups = [
  {
    id: "do",
    title: "Things you do",
    features: [
      {
        key: "chat",
        title: "Message each other",
        text: "Owners and spotters can send messages in the app, and you can block anyone who messages you.",
        Art: ChatArt,
        wide: true,
      },
      {
        key: "area",
        title: "Choose your alert area",
        text: "Pick where you want to hear about stolen vehicles. Its centre is rounded to about a kilometre before it’s stored.",
        Art: AreaArt,
      },
      {
        key: "share",
        title: "One map to share",
        text: "Sightings sit together on your map, which you can share with the police.",
        Art: ShareArt,
      },
    ],
  },
  {
    id: "private",
    title: "What stays private",
    features: [
      {
        key: "rough",
        title: "Others see a rough location",
        text: "Where a vehicle was last seen is shown to about a kilometre, unless you say it was taken from a street or car park.",
        Art: RoughArt,
      },
      {
        key: "location",
        title: "No background tracking",
        text: "The app asks for your location only while you’re using it.",
        Art: LocationArt,
      },
      {
        key: "anon",
        title: "Stay anonymous",
        text: "Turn on anonymous mode and the owner sees your sighting, not who sent it.",
        Art: AnonArt,
        wide: true,
      },
    ],
  },
]
const count = groups.reduce((n, g) => n + g.features.length, 0)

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

  useEffect(() => {
    if (!row.current || !window.matchMedia("(hover: none)").matches) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-on")
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.6 },
    )
    for (const card of row.current.querySelectorAll(".feature")) observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="section" id="features" aria-labelledby="features-h">
      <div className="container">
        <div className="head">
          <h2 id="features-h">More in the app</h2>
          <p className="lead">Built so people can help without giving much away.</p>
        </div>
        <div className="features" ref={row} role="group" aria-labelledby="features-h">
          {groups.map((g) => (
            <div className="features__group" key={g.id}>
              <h3 className="features__title" id={`features-${g.id}`}>{g.title}</h3>
              {/* role="list": Safari drops list semantics when the bullets are removed */}
              <ul className="features__list" role="list" aria-labelledby={`features-${g.id}`}>
                {g.features.map((f) => (
                  <li key={f.key} className={f.wide ? "feature feature--wide" : "feature"}>
                    <div className="art" aria-hidden="true"><f.Art /></div>
                    <div className="feature__text">
                      {/* On phones the groups share one swipe row, so each card names its own; the h3 says it to screen readers */}
                      <p className="feature__group" aria-hidden="true">{g.title}</p>
                      <h4>{f.title}</h4>
                      <p>{f.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="features__hint" aria-hidden="true">Swipe to see all {count}.</p>
      </div>
    </section>
  )
}
