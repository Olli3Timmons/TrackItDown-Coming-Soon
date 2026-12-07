import type { CSSProperties, ReactNode } from "react"

// The six drawings in "More in the app". Each is drawn finished; app/feature-art.css replays how it got there when its
// card is hovered. The vehicle is a generic grey estate: no badge, no plate, no people. Nothing here may show a feature
// the app doesn't have (no car followed along a route, no location dot that moves with someone).

// A delay for one part of a replay
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties

function Scene({ children }: { children: ReactNode }) {
  return <svg className="scene" viewBox="0 0 360 220">{children}</svg>
}

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 62)`}>
      <circle className="car__tyre" r="16" />
      <g className="car__spin">
        <circle className="car__rim" r="10" />
        {[0, 72, 144, 216, 288].map((a) => <path key={a} className="car__spoke" d="M0 -2 L0 -9" transform={`rotate(${a})`} />)}
        <circle className="car__hub" r="2.6" />
      </g>
    </g>
  )
}

// Side view, facing right, 200 x 80
function Car() {
  return (
    <g>
      <ellipse className="car__shadow" cx="100" cy="79" rx="94" ry="4" />
      <path className="car__rail" d="M42 5.5 L104 5 M48 6 L46 10 M98 5.5 L101 9.5" />
      <path className="car__body" d="M10 62 L8 45 Q8 40 12 37 L26 15 Q29 10 36 10 L108 9 Q118 9 125 15 L148 33 L180 39 Q194 42 195 52 L195 58 Q195 62 190 62 L175 62 A20 20 0 0 0 135 62 L65 62 A20 20 0 0 0 25 62 Z" />
      <path className="car__glass" d="M29 33 L39 18 Q41 15 45 15 L58 15 L58 33 Z M63 15 L90 14.5 L90 33 L63 33 Z M95 14.5 L110 14.5 Q116 15 121 19 L139 33 L95 33 Z" />
      <path className="car__line" d="M60 36 L60 57 M92 36 L92 60 M143 36 Q146 48 138 58 M66 57 L134 57" />
      <path className="car__handle" d="M68 41 h10 M101 41 h10" />
      <path className="car__body" d="M138 30 q9 -2 10 5 l-9 1 z" />
      <path className="car__lamp" d="M183 43 q10 2 11 9 l-9 0 z" />
      <path className="car__tail" d="M9 43 h7 v9 h-6 z" />
      <Wheel x={45} />
      <Wheel x={155} />
    </g>
  )
}

// Seen from above, facing right, centred on 0 0
function CarAbove() {
  return (
    <g>
      <rect className="car__shadow" x="-27" y="-12" width="58" height="30" rx="11" />
      <path className="car__body" d="M12 -14 l4 -4 3 4 M12 14 l4 4 3 -4" />
      <rect className="car__body" x="-29" y="-15" width="58" height="30" rx="11" />
      <path className="car__glass" d="M8 -11 L17 -9 Q19 0 17 9 L8 11 Z M-17 -11 L-22 -9 Q-23 0 -22 9 L-17 11 Z" />
      <rect className="car__roof" x="-15" y="-11" width="21" height="22" rx="4" />
      <path className="car__lamp" d="M25 -11 l3 2 v4 l-3 -1 z M25 11 l3 -2 v-4 l-3 1 z" />
      <path className="car__tail" d="M-29 -10 h3 v5 h-3 z M-29 5 h3 v5 h-3 z" />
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
      <path className="scene__ground" d="M-80 208 H440" />
      <g transform="translate(80 128)">
        <g className="a-roll" style={d(0)}>
          <Car />
          {/* The window being asked about */}
          <path className="scene__mark a-pop" style={d(1300)} d="M26 35 L37 15 Q40 12 45 12 L61 12 L61 36 Z" />
        </g>
      </g>
      <g className="a-pop" style={d(600)}>
        <rect className="scene__chip" x="18" y="16" width="222" height="36" rx="18" />
        <text className="scene__text" x="129" y="39" textAnchor="middle">Was the back window broken?</text>
      </g>
      <g className="a-during" style={d(1300)}>
        <rect className="scene__reply" x="268" y="62" width="74" height="36" rx="18" />
        {[290, 305, 320].map((x, i) => <circle key={x} className="scene__dot a-dot" style={d(1300 + i * 150)} cx={x} cy="80" r="4" />)}
      </g>
      <g className="a-pop" style={d(2200)}>
        <rect className="scene__reply" x="184" y="62" width="158" height="36" rx="18" />
        <text className="scene__text" x="263" y="85" textAnchor="middle">No, it looked fine.</text>
      </g>
    </Scene>
  )
}

export function AreaArt() {
  return (
    <Scene>
      <path className="scene__road" d="M-80 160 H440 M82 -20 V240 M-20 20 L190 240" />
      <g transform="translate(220 112)">
        <circle className="scene__area a-grow" style={d(0)} r="92" />
        <circle className="scene__ring a-grow" style={d(150)} r="56" />
        <circle className="scene__ripple a-ripple" style={d(1500)} r="92" />
        <circle className="scene__you" r="8" />
      </g>
      <g transform="translate(240 160)">
        <g className="a-drive" style={d(500)}><CarAbove /></g>
      </g>
      <g className="a-drop" style={d(1700)}><Chip x={12} y={12} w={196}>Vehicle in your area</Chip></g>
    </Scene>
  )
}

export function RoughArt() {
  return (
    <Scene>
      <path className="scene__road" d="M-80 190 H440 M60 -20 V190 M292 -20 V190" />
      <g transform="translate(80 108)">
        <g className="a-sharp" style={d(900)}>
          <g className="a-roll" style={d(0)}><Car /></g>
        </g>
      </g>
      {/* The exact spot, which others don't get */}
      <g transform="translate(180 78)">
        <g className="a-pin" style={d(900)}>
          <path className="scene__pin" d="M0 22 C-14 4 -14 -2 -14 -6 a14 14 0 1 1 28 0 c0 4 0 10 -14 28 z" />
          <circle className="scene__pinhole" cy="-6" r="5" />
        </g>
      </g>
      <g transform="translate(180 116)">
        <circle className="scene__veil a-grow" style={d(1200)} r="101" />
      </g>
      <g className="a-pop" style={d(1700)}><Chip x={120} y={30} w={120}>About 1 km</Chip></g>
    </Scene>
  )
}

export function LocationArt() {
  return (
    <Scene>
      <path className="scene__ground" d="M-80 196 H440" />
      <g transform="translate(14 118) scale(0.98)">
        <g className="a-roll" style={d(0)}><Car /></g>
      </g>
      <g transform="translate(236 26)">
        <rect className="scene__phone" width="100" height="170" rx="18" />
        <rect className="scene__notch" x="32" y="8" width="36" height="9" rx="4.5" />
        {/* While the app is open, then closed (how it rests) */}
        <g className="a-open" style={d(0)}>
          <circle className="scene__on" cx="50" cy="80" r="28" />
          <path className="scene__arrow" d="M64 66 L38 78 L48 82 L52 92 Z" />
          <text className="scene__text" x="50" y="134" textAnchor="middle">App open</text>
          <text className="scene__text scene__text--quiet" x="50" y="152" textAnchor="middle">Location on</text>
        </g>
        <g className="a-shut" style={d(0)}>
          <circle className="scene__off" cx="50" cy="80" r="28" />
          <path className="scene__arrow scene__arrow--off" d="M64 66 L38 78 L48 82 L52 92 Z" />
          <path className="scene__slash" d="M32 62 L68 98" />
          <text className="scene__text" x="50" y="134" textAnchor="middle">App closed</text>
          <text className="scene__text scene__text--quiet" x="50" y="152" textAnchor="middle">Location off</text>
        </g>
      </g>
      <Chip x={20} y={26} w={196}>Only while you use it</Chip>
    </Scene>
  )
}

export function AnonArt() {
  return (
    <Scene>
      <path className="scene__ground" d="M-80 152 H440" />
      <g transform="translate(80 72)">
        <g className="a-roll" style={d(0)}><Car /></g>
      </g>
      {/* The spotter's photo: of the vehicle, never of people */}
      <g transform="translate(180 108)">
        <path className="scene__finder a-focus" style={d(900)} d="M-118 -34 v-22 h22 M96 -56 h22 v22 M118 36 v22 h-22 M-96 58 h-22 v-22" />
      </g>
      <g transform="translate(84 170)">
        <rect className="scene__chip" width="192" height="36" rx="18" />
        <text className="scene__text scene__text--quiet" x="22" y="23">From:</text>
        {/* A name, drawn as a bar, slides away and "anonymous" takes its place */}
        <g className="a-name" style={d(1600)}><rect className="scene__name" x="72" y="13" width="82" height="10" rx="5" /></g>
        <g className="a-pop" style={d(2000)}><text className="scene__text" x="72" y="23">anonymous</text></g>
      </g>
    </Scene>
  )
}

const stops = [
  { x: 62, y: 164, time: "22:15", at: 0 },
  { x: 178, y: 98, time: "22:48", at: 700 },
  { x: 294, y: 56, time: "23:05", at: 1400 },
]

export function ShareArt() {
  return (
    <Scene>
      <path className="scene__road" d="M-80 164 H440 M178 -20 V240 M-20 56 H440" />
      <path className="scene__route a-draw" style={d(300)} pathLength={1} d="M62 164 C110 164 130 98 178 98" />
      <path className="scene__route a-draw" style={d(1000)} pathLength={1} d="M178 98 C226 98 240 56 294 56" />
      {/* Three sightings in time order: the same vehicle where it was seen, older ones fainter */}
      {stops.map((s, i) => (
        <g key={s.time} transform={`translate(${s.x} ${s.y})`}>
          <g className="a-pop" style={d(s.at)}>
            <g opacity={0.55 + i * 0.225}><CarAbove /></g>
            <rect className="scene__chip" x="-28" y="22" width="56" height="24" rx="12" />
            <text className="scene__text scene__text--time" y="39" textAnchor="middle">{s.time}</text>
          </g>
        </g>
      ))}
      <g className="a-pop" style={d(2100)}>
        <rect className="scene__button" x="232" y="170" width="112" height="36" rx="18" />
        <text className="scene__text scene__text--dark" x="288" y="193" textAnchor="middle">Share map</text>
      </g>
    </Scene>
  )
}
