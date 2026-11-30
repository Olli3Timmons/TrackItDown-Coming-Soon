"use client"

import { useEffect, useId, useRef, useState } from "react"

// The hero's signature: the owner's sightings map, drawn like a real night map rather than a diagram. Two street grids
// at different angles meet along an avenue, with building footprints, a park, a river and two bridges; all of it is
// generated once from a fixed seed, so it is the same town on every visit and loads nothing from another server.
// When the map first comes into view it plays one calm sequence: the town settles, the alert radius opens around the
// last known location, the route draws itself in time order and each sighting lands as the line reaches it, then the
// owner's report card arrives. A pin and its row in the card stay linked on hover and click. Sample values only: no
// plates, no real streets, no people. Replace with a real screenshot later by dropping an <img> into the data-slot.

const W = 640
const H = 560

// Positions in map units (the 640 x 560 viewBox); every point sits clear of the card in the lower left
const lastKnown = { time: "21:40", x: 236, y: 150 }
const sightings = [
  { time: "22:15", note: "Parked up", where: "Seen from across the road", x: 368, y: 96 },
  { time: "22:48", note: "Heading east", where: "Seen from a bus stop", x: 492, y: 290 },
  { time: "23:05", note: "By the river", where: "Seen from the footbridge", x: 563, y: 431 },
]
// When each sighting lands: in step with the route drawing past it
const landAt = [1250, 1750, 2250]

const pct = (p: { x: number; y: number }) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` })

// A small seeded random source, so the generated town never changes
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// One district: a street grid and its building footprints, in the district's own rotated frame
function district(seed: number, sx: number, sy: number) {
  const r = rng(seed)
  let streets = ""
  let blocks = ""
  for (let x = -160; x <= 800; x += sx) streets += `M${x} -160V720`
  for (let y = -160; y <= 720; y += sy) streets += `M-160 ${y}H800`
  for (let x = -160; x < 800; x += sx)
    for (let y = -160; y < 720; y += sy) {
      if (r() < 0.07) continue // an open lot now and then
      const w = sx - 12, h = sy - 12
      if (r() < 0.45) {
        // A block split into two buildings
        const cut = Math.round(w * (0.35 + r() * 0.3))
        blocks += `M${x + 6} ${y + 6}h${cut - 2}v${h}h${-(cut - 2)}z`
        blocks += `M${x + 6 + cut + 2} ${y + 6}h${w - cut - 2}v${h - Math.round(r() * 8)}h${-(w - cut - 2)}z`
      } else {
        const ww = w - Math.round(r() * 8), hh = h - Math.round(r() * 8)
        blocks += `M${x + 6} ${y + 6}h${ww}v${hh}h${-ww}z`
      }
    }
  return { streets, blocks }
}

// A smooth line through points (Catmull-Rom as cubic Béziers)
function smooth(points: { x: number; y: number }[]) {
  let d = `M${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x} ${p2.y}`
  }
  return d
}

const AVENUE = "M262 -50C238 160 300 330 296 610"
const HIGH_STREET = "M-50 318C120 300 230 334 330 314S540 266 690 282"
const RIVER = "M-50 488C110 446 230 512 340 478S540 410 690 446"
const WEST = { ...district(11, 44, 40), angle: -9 }
const EAST = { ...district(29, 52, 46), angle: 7 }
const ROUTE = smooth([lastKnown, ...sightings])

export function SightingsMap() {
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const id = useId().replace(/:/g, "")

  // The one entrance: plays when the map is first in view, then stays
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
        <svg className="map__land" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sample map of a town at night: streets, a park and a river, with the vehicle's last known location and three sightings joined in time order">
          <defs>
            <clipPath id={`${id}-w`}><path d="M-50 -50H262C238 160 300 330 296 610H-50Z" /></clipPath>
            <clipPath id={`${id}-e`}><path d="M262 -50H690V610H296C300 330 238 160 262 -50Z" /></clipPath>
            <path id={`${id}-hs`} d={HIGH_STREET} />
            <path id={`${id}-rv`} d={RIVER} />
            <mask id={`${id}-draw`}>
              <path className="route__mask" d={ROUTE} pathLength={1} />
            </mask>
          </defs>
          <rect width={W} height={H} className="land" />
          {[[WEST, `${id}-w`, "180 280"], [EAST, `${id}-e`, "470 280"]].map(([d, clip, pivot]) => {
            const dist = d as typeof WEST
            return (
              <g key={clip as string} clipPath={`url(#${clip})`}>
                <g transform={`rotate(${dist.angle} ${pivot})`}>
                  <path className="blocks" d={dist.blocks} />
                  <path className="streets" d={dist.streets} />
                </g>
              </g>
            )
          })}
          <g transform="rotate(7 505 150)">
            <rect className="park" x="420" y="95" width="170" height="112" rx="14" />
            <path className="footpath" d="M428 190C470 150 520 175 584 108M470 99C478 140 520 160 540 205" />
          </g>
          <path className="water" d={RIVER} />
          <path className="road road--casing" d={HIGH_STREET} />
          <path className="road road--casing" d={AVENUE} />
          <path className="road road--casing bridge" d="M562 411L566 457" />
          <path className="road" d={HIGH_STREET} />
          <path className="road" d={AVENUE} />
          <path className="road bridge" d="M562 411L566 457" />
          <text className="label"><textPath href={`#${id}-hs`} startOffset="54%">High Street</textPath></text>
          <text className="label label--water"><textPath href={`#${id}-rv`} startOffset="58%">River</textPath></text>
          <text className="label" x="482" y="146" transform="rotate(7 505 150)">Park</text>
          <path className="route" d={ROUTE} mask={`url(#${id}-draw)`} />
        </svg>
        <div className="map__shade" aria-hidden="true" />

        <div className="map__ring" style={pct(lastKnown)} aria-hidden="true" />

        <span className="pin pin--owner" style={{ ...pct(lastKnown), "--d": "300ms" } as React.CSSProperties}>
          <span className="visually-hidden">Last known location, </span>
          <span className="num">{lastKnown.time}</span>
        </span>

        {sightings.map((s, i) => (
          <button
            key={s.time}
            type="button"
            className={`pin${lit === i ? " is-open" : ""}`}
            style={{ ...pct(s), "--d": `${landAt[i]}ms` } as React.CSSProperties}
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
