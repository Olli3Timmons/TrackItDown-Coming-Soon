"use client"

import { useEffect, useId, useRef, useState } from "react"

// The hero's signature: the owner's sightings map, drawn like a real night map rather than a diagram. Two street grids
// at different angles meet along an avenue, with building footprints, a park, a river and two bridges; all of it is
// generated once from a fixed seed, so it is the same town on every visit and loads nothing from another server.
// When the map first comes into view it plays one calm sequence, then repeats it every 9 seconds: the town settles, the alert radius opens around the
// last known location, the route draws itself in time order and each sighting lands as the line reaches it, then the
// owner's report card arrives. A pin and its row in the card stay linked on hover and click. Sample values only: no
// plates, no real streets, no people. Replace with a real screenshot later by dropping an <img> into the data-slot.

const W = 640
const H = 560
// The town is drawn well past the 640 x 560 view, evenly on all sides, so on wide screens it can fill the hero
const EXT = { x: -720, y: -360, w: 2080, h: 1280 }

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

// One district: a street grid and its building footprints, in the district's own rotated frame, between left and right
function district(seed: number, sx: number, sy: number, left: number, right: number) {
  const r = rng(seed)
  let streets = ""
  let blocks = ""
  // Whole grid steps from -160, with a margin for the rotation
  const x0 = -160 + Math.floor((left - 160 + 160) / sx) * sx
  const y0 = -160 + Math.floor((EXT.y - 160 + 160) / sy) * sy
  const x1 = right + 160
  const y1 = EXT.y + EXT.h + 160
  for (let x = x0; x <= x1; x += sx) streets += `M${x} ${y0}V${y1}`
  for (let y = y0; y <= y1; y += sy) streets += `M${x0} ${y}H${x1}`
  for (let x = x0; x < x1; x += sx)
    for (let y = y0; y < y1; y += sy) {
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
// The same three lines carried on to the edges of the wider town. The labels still follow the originals.
const AVENUE_LONG = `M270 ${EXT.y}C268 -250 264 -150 262 -50${AVENUE.slice("M262 -50".length)}C294 720 300 820 302 ${EXT.y + EXT.h}`
const HIGH_STREET_LONG = `M${EXT.x} 296C-500 330 -260 296 -50 318${HIGH_STREET.slice("M-50 318".length)}C860 296 1100 250 ${EXT.x + EXT.w} 270`
const RIVER_LONG = `M${EXT.x} 520C-500 470 -260 530 -50 488${RIVER.slice("M-50 488".length)}C860 482 1100 420 ${EXT.x + EXT.w} 450`
const WEST = { ...district(11, 44, 40, EXT.x, 300), angle: -9 }
const EAST = { ...district(29, 52, 46, 240, EXT.x + EXT.w), angle: 7 }
const ROUTE = smooth([lastKnown, ...sightings])

export function SightingsMap() {
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const id = useId().replace(/:/g, "")
  const [paused, setPaused] = useState(false)
  const [looping, setLooping] = useState(false)
  const pausedRef = useRef(false)
  const syncRef = useRef<() => void>(() => {})

  // The entrance plays when the map is first in view. Then the story loops every CYCLE: the sightings and the route
  // clear for a moment and replay in order, and the card highlights each sighting as it lands. The loop runs only while
  // the map is on screen, the tab is visible, nothing in the map has the pointer or focus, and the visitor has not
  // paused it; it never runs under reduced motion (the finished map shows instead).
  useEffect(() => {
    const el = box.current
    if (!el) return
    const CYCLE = 9000
    const CLEAR = 500
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false, held = false, started = false
    let timers: ReturnType<typeof setTimeout>[] = []
    const clear = () => { timers.forEach(clearTimeout); timers = [] }
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms))

    // One pass of the story: clear, replay, and move the card's highlight along with the sightings
    const replay = () => {
      el.classList.add("is-reset")
      later(() => {
        el.classList.remove("is-reset")
        landAt.forEach((ms, i) => later(() => setOpen(i), ms))
        later(replay, CYCLE)
      }, CLEAR)
    }
    const sync = () => {
      clear()
      el.classList.remove("is-reset")
      const run = started && visible && !held && !pausedRef.current && !document.hidden && !still.matches
      if (run) later(replay, CYCLE - CLEAR)
    }
    syncRef.current = sync

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !started) {
        started = true
        el.classList.add("is-live")
        landAt.forEach((ms, i) => later(() => setOpen(i), ms))
      }
      sync()
    }, { threshold: 0.3 })
    io.observe(el)
    // Hover and focus on the map or the card's list hold the loop (not the pause button above it, so Play acts at once)
    const zones = [el.querySelector(".map__field"), el.querySelector(".entry__list")].filter(Boolean) as HTMLElement[]
    const inZone = (n: Node | null) => zones.some((z) => n && z.contains(n))
    const enter = () => { held = true; sync() }
    const leave = (e: Event) => {
      const next = (e as PointerEvent | FocusEvent).relatedTarget as Node | null
      if (inZone(next)) return
      held = false
      sync()
    }
    for (const z of zones) {
      z.addEventListener("pointerenter", enter)
      z.addEventListener("pointerleave", leave)
      z.addEventListener("focusin", enter)
      z.addEventListener("focusout", leave)
    }
    document.addEventListener("visibilitychange", sync)
    still.addEventListener("change", sync)
    setLooping(!still.matches)
    return () => {
      clear()
      io.disconnect()
      for (const z of zones) {
        z.removeEventListener("pointerenter", enter)
        z.removeEventListener("pointerleave", leave)
        z.removeEventListener("focusin", enter)
        z.removeEventListener("focusout", leave)
      }
      document.removeEventListener("visibilitychange", sync)
      still.removeEventListener("change", sync)
    }
  }, [])

  const togglePause = () => {
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
    syncRef.current()
  }

  const lit = hover ?? open

  return (
    <div className="map" ref={box} data-slot="hero" data-kind="product" data-alt="The TrackItDown sightings map: the owner's last known location and three sightings from people nearby">
      <div className="map__field">
        <svg className="map__land" viewBox={`${EXT.x} ${EXT.y} ${EXT.w} ${EXT.h}`} style={{ left: `${(EXT.x / W) * 100}%`, top: `${(EXT.y / H) * 100}%`, width: `${(EXT.w / W) * 100}%`, height: `${(EXT.h / H) * 100}%` }} role="img" aria-label="Sample map of a town at night: streets, a park and a river, with the vehicle's last known location and three sightings joined in time order">
          <defs>
            <clipPath id={`${id}-w`}><path d={`M${EXT.x} ${EXT.y}H262V-50C238 160 300 330 296 610V${EXT.y + EXT.h}H${EXT.x}Z`} /></clipPath>
            <clipPath id={`${id}-e`}><path d={`M262 ${EXT.y}H${EXT.x + EXT.w}V${EXT.y + EXT.h}H296V610C300 330 238 160 262 -50Z`} /></clipPath>
            <path id={`${id}-hs`} d={HIGH_STREET} />
            <path id={`${id}-rv`} d={RIVER} />
            <mask id={`${id}-draw`}>
              <path className="route__mask" d={ROUTE} pathLength={1} />
            </mask>
          </defs>
          <rect x={EXT.x} y={EXT.y} width={EXT.w} height={EXT.h} className="land" />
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
          <path className="water" d={RIVER_LONG} />
          <path className="road road--casing" d={HIGH_STREET_LONG} />
          <path className="road road--casing" d={AVENUE_LONG} />
          <path className="road road--casing bridge" d="M562 411L566 457" />
          <path className="road" d={HIGH_STREET_LONG} />
          <path className="road" d={AVENUE_LONG} />
          <path className="road bridge" d="M562 411L566 457" />
          <text className="label"><textPath href={`#${id}-hs`} startOffset="54%">High Street</textPath></text>
          <text className="label label--water"><textPath href={`#${id}-rv`} startOffset="58%">River</textPath></text>
          <text className="label" x="482" y="146" transform="rotate(7 505 150)">Park</text>
          <path className="route route--casing" d={ROUTE} mask={`url(#${id}-draw)`} />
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
            // A pointer shortcut only: the card's rows below are the same controls for keyboards and screen readers
            tabIndex={-1}
            aria-hidden="true"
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
          {/* The story repeats every 9 seconds, so it carries a pause control (WCAG 2.2.2); not shown when motion is reduced */}
          {looping && (
            <button type="button" className="map__pause" aria-pressed={paused} onClick={togglePause}>
              {paused ? "Play" : "Pause"}
            </button>
          )}
        </div>
        <p className="map__vehicle">Blue hatchback, reward offered</p>
        <ul className="entry__list" aria-label="Sightings">
          {sightings.map((s, i) => (
            // Each row arrives as its pin does
            <li key={s.time} style={{ "--d": `${landAt[i]}ms` } as React.CSSProperties}>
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
