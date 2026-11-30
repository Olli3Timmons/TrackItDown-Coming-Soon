"use client"

import { useEffect, useRef, useState } from "react"

// The hero's signature: the owner's sightings map, built in HTML and SVG because the app is not out to capture yet
// (replace with a real screenshot later: drop an <img> into the data-slot and this sample hides). Sample values only:
// no plates, no real streets, no people. Pins land once in time order when the map scrolls into view; a pin or a row
// in the card picks a sighting, and the two stay linked (Airbnb-style pin and listing hover).
// Positions are percentages of the 640 x 560 map; every point sits clear of the card in the lower left
const lastKnown = { time: "21:40", x: 40, y: 26 }
const sightings = [
  { time: "22:15", note: "Parked up", where: "Seen from across the road", x: 56, y: 14 },
  { time: "22:48", note: "Heading east", where: "Seen from a bus stop", x: 78, y: 50 },
  { time: "23:05", note: "By the river", where: "Seen from the footbridge", x: 88, y: 74 },
]
const toMap = ({ x, y }: { x: number; y: number }) => `${x * 6.4} ${y * 5.6}`
// The sightings in time order, as the dashed route Furrow draws for a movement
const route = `M${[lastKnown, ...sightings].map(toMap).join("L")}`
// Building blocks inside the street grid, clear of the park, the roads and the river
const blocks = [
  [72, 14, 74, 92], [172, 14, 18, 92], [262, 76, 56, 32], [342, 14, 40, 52], [72, 134, 74, 74], [262, 134, 56, 74],
  [342, 134, 30, 74], [14, 134, 34, 74], [14, 234, 34, 34], [72, 234, 74, 34], [262, 234, 56, 36], [342, 234, 96, 36],
  [462, 300, 86, 12], [572, 300, 56, 12], [462, 334, 86, 44], [72, 334, 74, 52], [262, 334, 56, 52], [342, 334, 96, 40],
  [578, 14, 48, 64],
]

export function SightingsMap() {
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(0)
  const [hover, setHover] = useState<number | null>(null)

  // The one entrance: pins land when the map is first in view, then stay
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.classList.add("is-live")
        io.disconnect()
      }
    }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const lit = hover ?? open

  return (
    <div className="map" ref={box} data-slot="hero" data-kind="product" data-alt="The TrackItDown sightings map: the owner's last known location and three sightings from people nearby">
      <div className="map__field">
      <svg className="map__land" viewBox="0 0 640 560" role="img" aria-label="Sample map of a town: streets, a park and a river, with the vehicle's last known location and three sightings">
        <rect width="640" height="560" className="land" />
        <g className="blocks">
          {blocks.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="3" />)}
        </g>
        <path className="park" d="M392 92h150q20 0 20 20v104q0 20-20 20H392q-20 0-20-20V112q0-20 20-20z" />
        <path className="water" d="M-20 470C90 430 170 500 280 470S470 380 660 430" />
        <g className="roads roads--minor">
          <path d="M60 0v560M160 0v420M250 60v400M330 0v560M450 250v230M560 250v220M0 120h330M0 220h640M120 320h520M0 400h300" />
        </g>
        <g className="roads roads--casing">
          <path d="M0 290C120 280 200 300 330 286S540 260 640 274M200 0C210 140 190 300 214 560" />
        </g>
        <g className="roads roads--main">
          <path d="M0 290C120 280 200 300 330 286S540 260 640 274M200 0C210 140 190 300 214 560" />
        </g>
        <path className="bridge" d="M563 388v74" />
        <path className="route" d={route} />
        <text x="398" y="226" className="label">Park</text>
        <text x="372" y="474" className="label" transform="rotate(-9 372 474)">River</text>
        <text x="420" y="304" className="label" transform="rotate(-3 420 304)">High street</text>
      </svg>

      <div className="map__ring" style={{ left: `${lastKnown.x}%`, top: `${lastKnown.y}%` }} aria-hidden="true" />

      <span className="pin pin--owner" style={{ left: `${lastKnown.x}%`, top: `${lastKnown.y}%`, "--i": 0 } as React.CSSProperties}>
        <span className="visually-hidden">Last known location, </span>
        <span className="num">{lastKnown.time}</span>
      </span>

      {sightings.map((s, i) => (
        <button
          key={s.time}
          type="button"
          className={`pin${lit === i ? " is-open" : ""}`}
          style={{ left: `${s.x}%`, top: `${s.y}%`, "--i": i + 1 } as React.CSSProperties}
          aria-pressed={open === i}
          aria-label={`Sighting at ${s.time}: ${s.note.toLowerCase()}`}
          onClick={() => setOpen(i)}
          onPointerEnter={() => setHover(i)}
          onPointerLeave={() => setHover(null)}
        >
          <span className="num" aria-hidden="true">{s.time}</span>
        </button>
      ))}
      </div>

      <div className="entry map__card">
        <div className="entry__head">
          <span>Your report</span>
          <span className="num">{lastKnown.time}</span>
        </div>
        <dl className="entry__cells">
          <div><dt>Vehicle</dt><dd>Grey estate</dd></div>
          <div><dt>Reward</dt><dd>Offered</dd></div>
        </dl>
        <ul className="entry__list" aria-label="Sightings">
          {sightings.map((s, i) => (
            <li key={s.time}>
              <button
                type="button"
                className={lit === i ? "is-open" : undefined}
                aria-pressed={open === i}
                onClick={() => setOpen(i)}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <span className="num">{s.time}</span>
                <span>{s.note}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="entry__foot">{sightings[lit].where}</p>
      </div>
    </div>
  )
}
