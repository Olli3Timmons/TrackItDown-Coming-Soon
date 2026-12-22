import type { ReactNode } from "react"

// A made-up town, drawn like a real map: two street grids at different angles meet along an avenue, with building
// footprints, a park and a river. Generated once from a fixed seed, so it is the same town on every visit and loads
// nothing from another server. Whatever a section wants on the map goes in as children, in the map's own units.

// Drawn well past the middle 640 x 560, evenly on all sides, so it can fill a wide screen
const EXT = { x: -720, y: -360, w: 2080, h: 1280 }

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

const AVENUE = "M262 -50C238 160 300 330 296 610"
const HIGH_STREET = "M-50 318C120 300 230 334 330 314S540 266 690 282"
const RIVER = "M-50 488C110 446 230 512 340 478S540 410 690 446"
// The same three lines carried on to the edges of the wider town
const AVENUE_LONG = `M270 ${EXT.y}C268 -250 264 -150 262 -50${AVENUE.slice("M262 -50".length)}C294 720 300 820 302 ${EXT.y + EXT.h}`
const HIGH_STREET_LONG = `M${EXT.x} 296C-500 330 -260 296 -50 318${HIGH_STREET.slice("M-50 318".length)}C860 296 1100 250 ${EXT.x + EXT.w} 270`
const RIVER_LONG = `M${EXT.x} 520C-500 470 -260 530 -50 488${RIVER.slice("M-50 488".length)}C860 482 1100 420 ${EXT.x + EXT.w} 450`
const WEST = { ...district(11, 44, 40, EXT.x, 300), angle: -9 }
const EAST = { ...district(29, 52, 46, 240, EXT.x + EXT.w), angle: 7 }

// `id` keeps two maps on one page apart
export function Town({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <svg className="town" viewBox={`${EXT.x} ${EXT.y} ${EXT.w} ${EXT.h}`} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-w`}><path d={`M${EXT.x} ${EXT.y}H262V-50C238 160 300 330 296 610V${EXT.y + EXT.h}H${EXT.x}Z`} /></clipPath>
        <clipPath id={`${id}-e`}><path d={`M262 ${EXT.y}H${EXT.x + EXT.w}V${EXT.y + EXT.h}H296V610C300 330 238 160 262 -50Z`} /></clipPath>
      </defs>
      <rect x={EXT.x} y={EXT.y} width={EXT.w} height={EXT.h} className="land" />
      {([[WEST, "w", "180 280"], [EAST, "e", "470 280"]] as const).map(([d, side, pivot]) => (
        <g key={side} clipPath={`url(#${id}-${side})`}>
          <g transform={`rotate(${d.angle} ${pivot})`}>
            <path className="blocks" d={d.blocks} />
            <path className="streets" d={d.streets} />
          </g>
        </g>
      ))}
      <rect className="park" x="420" y="95" width="170" height="112" rx="14" transform="rotate(7 505 150)" />
      <path className="water" d={RIVER_LONG} />
      <path className="road road--casing" d={HIGH_STREET_LONG} />
      <path className="road road--casing" d={AVENUE_LONG} />
      <path className="road" d={HIGH_STREET_LONG} />
      <path className="road" d={AVENUE_LONG} />
      {children}
    </svg>
  )
}

// A pill standing over the exact spot
export function Pin({ x, y, w, seen, children }: { x: number; y: number; w: number; seen?: boolean; children: string }) {
  return (
    <g className={seen ? "town__pin town__pin--seen" : "town__pin"} transform={`translate(${x} ${y})`}>
      <circle r="7" />
      <rect x={-w / 2} y="-46" width={w} height="30" rx="15" />
      <text y="-26" textAnchor="middle">{children}</text>
    </g>
  )
}
