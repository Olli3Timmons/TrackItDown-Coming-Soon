import type { CSSProperties, ReactNode } from "react"

// The six drawings in "More in the app", in ink: bold outlines, white shapes, one yellow touch on a yellow card. Each is
// drawn finished; app/feature-art.css redraws it line by line when its card is hovered. The vehicle is generic: no badge,
// no plate, no people. Nothing here may show a feature the app doesn't have (no car followed along a route, no location
// dot that moves with someone).

// When one part of a redraw starts
const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

// Lines that draw on are all <path>s: pathLength is unreliable on circle and rect in some browsers
const circle = (x: number, y: number, r: number) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 z`
const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} h${w - 2 * r} a${r} ${r} 0 0 1 ${r} ${r} v${h - 2 * r} a${r} ${r} 0 0 1 ${-r} ${r} h${2 * r - w} a${r} ${r} 0 0 1 ${-r} ${-r} v${2 * r - h} a${r} ${r} 0 0 1 ${r} ${-r} z`

function Line({ d, ms = 0, className = "" }: { d: string; ms?: number; className?: string }) {
  return <path className={`ln draw ${className}`} pathLength={1} style={at(ms)} d={d} />
}

function Scene({ children }: { children: ReactNode }) {
  return <svg className="scene" viewBox="0 0 360 220">{children}</svg>
}

const BODY = "M10 62 L8 45 Q8 40 12 37 L26 15 Q29 10 36 10 L108 9 Q118 9 125 15 L148 33 L180 39 Q194 42 195 52 L195 58 Q195 62 190 62 L175 62 A20 20 0 0 0 135 62 L65 62 A20 20 0 0 0 25 62 Z"
const REAR_WINDOW = "M29 33 L39 18 Q41 15 45 15 L58 15 L58 33 Z"
const GLASS = `${REAR_WINDOW} M63 15 L90 15 L90 33 L63 33 Z M95 15 L110 15 Q116 15 121 19 L139 33 L95 33 Z`
const DETAILS = "M60 36 L60 57 M92 36 L92 60 M143 36 Q146 48 138 58 M66 57 L134 57 M68 41 h10 M101 41 h10 M138 30 q9 -2 10 5 l-9 1 M184 44 q9 2 10 8 h-9 z M9 43 h7 v9 h-6 M42 5 L104 5 M48 6 L46 10 M98 5 L101 10"
// Tyre, rim and five spokes; the numbers are the spoke ends, 9 from the hub
const wheel = (x: number) =>
  `${circle(x, 62, 16)} ${circle(x, 62, 10)} M${x} 62 v-9 M${x} 62 l8.6 -2.8 M${x} 62 l5.3 7.3 M${x} 62 l-5.3 7.3 M${x} 62 l-8.6 -2.8`

// Side view, facing right, 200 x 80
function Car({ ms = 0 }: { ms?: number }) {
  return (
    <g>
      <Line className="ln--white" ms={ms} d={BODY} />
      <Line ms={ms + 400} d={GLASS} />
      <Line ms={ms + 600} d={DETAILS} />
      <Line className="ln--white" ms={ms + 500} d={wheel(45)} />
      <Line className="ln--white" ms={ms + 600} d={wheel(155)} />
    </g>
  )
}

// Seen from above, facing right, centred on 0 0
function CarAbove({ ms = 0 }: { ms?: number }) {
  return (
    <g>
      <Line className="ln--white" ms={ms} d={box(-29, -15, 58, 30, 11)} />
      <Line className="ln--thin" ms={ms + 300} d="M8 -11 L17 -9 Q19 0 17 9 L8 11 Z M-17 -11 L-22 -9 Q-23 0 -22 9 L-17 11 Z" />
      <Line className="ln--thin" ms={ms + 400} d="M-14 -11 H5 M-14 11 H5 M12 -15 l4 -4 4 4 M12 15 l4 4 4 -4" />
    </g>
  )
}

// A dark label; the width is set by hand because SVG text doesn't size its box
function Chip({ x, y, w, children }: { x: number; y: number; w: number; children: string }) {
  return (
    <g>
      <rect className="scene__chip" x={x} y={y} width={w} height="32" rx="16" />
      <text className="scene__text" x={x + w / 2} y={y + 21} textAnchor="middle">{children}</text>
    </g>
  )
}

export function ChatArt() {
  return (
    <Scene>
      <Line d="M-80 208 H440" />
      <g transform="translate(80 128)">
        <Car />
        {/* The window being asked about */}
        <Line className="ln--accent-fill" ms={1100} d={REAR_WINDOW} />
      </g>
      <g className="a-pop" style={at(700)}>
        <rect className="scene__chip" x="18" y="16" width="222" height="36" rx="18" />
        <text className="scene__text" x="129" y="39" textAnchor="middle">Was the back window broken?</text>
      </g>
      <g className="a-during" style={at(1500)}>
        <rect className="scene__reply" x="268" y="62" width="74" height="36" rx="18" />
        {[290, 305, 320].map((x, i) => <circle key={x} className="scene__dot a-dot" style={at(1500 + i * 150)} cx={x} cy="80" r="4" />)}
      </g>
      <g className="a-pop" style={at(2400)}>
        <rect className="scene__reply" x="184" y="62" width="158" height="36" rx="18" />
        <text className="scene__text scene__text--dark" x="263" y="85" textAnchor="middle">No, it looked fine.</text>
      </g>
    </Scene>
  )
}

export function AreaArt() {
  return (
    <Scene>
      <path className="scene__road" d="M-80 160 H440 M82 -20 V240 M-20 20 L190 240" />
      <Line d={circle(220, 112, 92)} />
      <Line className="ln--thin" ms={300} d={circle(220, 112, 56)} />
      <Line className="ln--accent-fill" ms={700} d={circle(220, 112, 8)} />
      <g transform="translate(240 160)"><CarAbove ms={900} /></g>
      <g className="a-pop" style={at(1900)}><Chip x={12} y={12} w={196}>Vehicle in your area</Chip></g>
    </Scene>
  )
}

export function RoughArt() {
  return (
    <Scene>
      <path className="scene__road" d="M-80 190 H440 M60 -20 V190 M292 -20 V190" />
      <g className="a-sharp" style={at(1900)}>
        <g transform="translate(80 108)"><Car /></g>
      </g>
      {/* The exact spot, which others don't get */}
      <g className="a-pin" style={at(1600)}>
        <Line className="ln--accent-fill" ms={900} d="M180 100 C166 82 166 76 166 72 a14 14 0 1 1 28 0 c0 4 0 10 -14 28 z" />
        <Line className="ln--white" ms={1100} d={circle(180, 72, 5)} />
      </g>
      <Line className="ln--veil" ms={1900} d={circle(180, 116, 101)} />
      <g className="a-pop" style={at(2500)}><Chip x={120} y={30} w={120}>About 1 km</Chip></g>
    </Scene>
  )
}

const ARROW = "M300 92 L274 104 L284 108 L288 118 Z"

export function LocationArt() {
  return (
    <Scene>
      <Line d="M-80 196 H440" />
      <g transform="translate(14 118) scale(0.98)"><Car /></g>
      <Line className="ln--white" ms={300} d={box(236, 26, 100, 170, 18)} />
      <Line className="ln--thin" ms={700} d={box(268, 35, 36, 9, 4.5)} />
      {/* While the app is open, then closed (how it rests) */}
      <g className="a-open">
        <path className="scene__on" d={circle(286, 106, 28)} />
        <path className="scene__arrow" d={ARROW} />
        <text className="scene__text scene__text--dark" x="286" y="160" textAnchor="middle">App open</text>
        <text className="scene__text scene__text--quiet" x="286" y="178" textAnchor="middle">Location on</text>
      </g>
      <g className="a-shut">
        <path className="scene__off" d={circle(286, 106, 28)} />
        <path className="scene__arrow scene__arrow--off" d={ARROW} />
        <path className="ln" d="M268 88 L304 124" />
        <text className="scene__text scene__text--dark" x="286" y="160" textAnchor="middle">App closed</text>
        <text className="scene__text scene__text--quiet" x="286" y="178" textAnchor="middle">Location off</text>
      </g>
      <Chip x={20} y={26} w={196}>Only while you use it</Chip>
    </Scene>
  )
}

export function AnonArt() {
  return (
    <Scene>
      <Line d="M-80 152 H440" />
      <g transform="translate(80 72)"><Car /></g>
      {/* The spotter's photo: of the vehicle, never of people */}
      <Line className="ln--accent" ms={1200} d="M62 74 v-22 h22 M276 52 h22 v22 M298 144 v22 h-22 M84 166 h-22 v-22" />
      <g transform="translate(84 174)">
        <rect className="scene__chip" width="192" height="36" rx="18" />
        <text className="scene__text scene__text--soft" x="22" y="23">From:</text>
        {/* A name, drawn as a bar, slides away and "anonymous" takes its place */}
        <g className="a-name" style={at(2000)}><rect className="scene__name" x="72" y="13" width="82" height="10" rx="5" /></g>
        <g className="a-pop" style={at(2400)}><text className="scene__text" x="72" y="23">anonymous</text></g>
      </g>
    </Scene>
  )
}

const stops = [
  { x: 62, y: 164, time: "22:15", ms: 0 },
  { x: 178, y: 98, time: "22:48", ms: 800 },
  { x: 294, y: 56, time: "23:05", ms: 1600 },
]

export function ShareArt() {
  return (
    <Scene>
      <path className="scene__road" d="M-80 164 H440 M178 -20 V240 M-20 56 H440" />
      <Line ms={500} d="M62 164 C110 164 130 98 178 98" />
      <Line ms={1300} d="M178 98 C226 98 240 56 294 56" />
      {/* Three sightings in time order: the same vehicle where it was seen */}
      {stops.map((s) => (
        <g key={s.time} transform={`translate(${s.x} ${s.y})`}>
          <CarAbove ms={s.ms} />
          <g className="a-pop" style={at(s.ms + 500)}>
            <rect className="scene__chip" x="-28" y="22" width="56" height="24" rx="12" />
            <text className="scene__text scene__text--time" y="39" textAnchor="middle">{s.time}</text>
          </g>
        </g>
      ))}
      <g className="a-pop" style={at(2600)}>
        <path className="ln scene__button" d={box(232, 170, 112, 36, 18)} />
        <text className="scene__text scene__text--dark" x="288" y="193" textAnchor="middle">Share map</text>
      </g>
    </Scene>
  )
}
