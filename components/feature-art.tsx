import type { CSSProperties, ReactNode } from "react"

// The six drawings in "More in the app", in ink: bold outlines, white shapes, one orange touch on a grey card. Each is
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

// ---------- The two sides, in "Whichever side you're on" ----------
// These play with scrolling (components/scroll-scene.tsx): each part starts at --s and takes --len of the way through.
export const step = (s: number, len: number) => ({ "--s": s, "--len": len }) as CSSProperties

function ScrubLine({ d, s, len = 0.18, className = "" }: { d: string; s: number; len?: number; className?: string }) {
  return <path className={`ln s-draw ${className}`} pathLength={1} style={step(s, len)} d={d} />
}

function ScrubCar({ s }: { s: number }) {
  return (
    <g>
      <ScrubLine className="ln--white" s={s} len={0.2} d={BODY} />
      <ScrubLine s={s + 0.1} d={GLASS} />
      <ScrubLine s={s + 0.13} d={DETAILS} />
      <ScrubLine className="ln--white" s={s + 0.11} len={0.14} d={wheel(45)} />
      <ScrubLine className="ln--white" s={s + 0.13} len={0.14} d={wheel(155)} />
    </g>
  )
}

// A label that lands with a small orange mark on its corner
function Arrived({ s, x, w, children }: { s: number; x: number; w: number; children: string }) {
  return (
    <g className="s-pop" style={step(s, 0.18)}>
      <Chip x={x} y={26} w={w}>{children}</Chip>
      <circle className="scene__ping" cx={x + w - 4} cy="28" r="8" />
    </g>
  )
}

// The owner: the car, then the space it left, the report, and the first sighting coming in
export function OwnerArt() {
  return (
    <Scene>
      <ScrubLine s={0} len={0.14} d="M-80 208 H440" />
      <g className="s-leave" style={step(0.36, 0.14)}>
        <g transform="translate(18 128)"><ScrubCar s={0.04} /></g>
      </g>
      <g className="s-in" style={step(0.4, 0.14)}>
        <path className="ln ln--ghost" transform="translate(18 128)" d={`${BODY} ${circle(45, 62, 16)} ${circle(155, 62, 16)}`} />
      </g>
      <ScrubLine className="ln--white" s={0.46} d={box(236, 24, 106, 174, 18)} />
      <g className="s-pop" style={step(0.6, 0.16)}>
        <text className="scene__text scene__text--dark" x="289" y="56" textAnchor="middle">Your report</text>
        <rect className="scene__photo" x="250" y="68" width="78" height="56" rx="8" />
        <g transform="translate(289 96)">
          <path className="ln ln--white" d={box(-27, -14, 54, 28, 10)} />
          <path className="ln ln--thin" d="M7 -10 L16 -8 Q18 0 16 8 L7 10 Z M-15 -10 L-20 -8 Q-21 0 -20 8 L-15 10 Z" />
        </g>
        <rect className="scene__chip" x="250" y="140" width="78" height="30" rx="15" />
        <text className="scene__text" x="289" y="160" textAnchor="middle">Listed</text>
      </g>
      <Arrived s={0.78} x={20} w={188}>New sighting, 22:15</Arrived>
    </Scene>
  )
}

// The spotter: sees it from well away, takes a picture of the vehicle only, and sends it
export function SpotterArt() {
  return (
    <Scene>
      <ScrubLine s={0} len={0.14} d="M-80 197 H440" />
      <g transform="translate(184 133) scale(0.82)">
        <ScrubCar s={0.04} />
        <ScrubLine className="ln--accent-fill" s={0.34} len={0.12} d={REAR_WINDOW} />
      </g>
      <ScrubLine className="ln--white" s={0.28} d={box(18, 76, 74, 120, 14)} />
      <g className="s-in" style={step(0.46, 0.12)}>
        <path className="ln ln--ghost" d="M104 176 H178" />
        <path className="ln" d="M104 166 v20 M178 166 v20" />
      </g>
      <g className="s-pop" style={step(0.54, 0.16)}><Chip x={108} y={96} w={184}>From a safe distance</Chip></g>
      {/* The picture on the phone: the vehicle in a frame */}
      <g className="s-pop" style={step(0.66, 0.16)}>
        <path className="ln ln--thin" d="M31 112 v-9 h9 M70 103 h9 v9 M79 142 v9 h-9 M40 151 h-9 v-9" />
        <path className="ln ln--thin ln--white" d={box(37, 118, 36, 18, 6)} />
        <path className="scene__dot" d={circle(55, 174, 9)} />
      </g>
      <Arrived s={0.8} x={20} w={150}>Sighting sent</Arrived>
    </Scene>
  )
}

// ---------- The walkthrough's first three moments; its last is the town map ----------

// The police first, then the report. The car has gone from its space
export function ReportArt() {
  return (
    <Scene>
      <ScrubLine s={0} len={0.14} d="M-20 206 H380" />
      <path className="ln ln--ghost" transform="translate(8 134) scale(0.9)" d={`${BODY} ${circle(45, 62, 16)} ${circle(155, 62, 16)}`} />
      <ScrubLine className="ln--white" s={0.1} d={box(20, 22, 150, 80, 10)} />
      <g className="s-pop" style={step(0.24, 0.14)}><text className="scene__text scene__text--dark" x="34" y="50">Crime reference</text><path className="ln ln--thin" d="M34 68 h118 M34 84 h76" /></g>
      <ScrubLine className="ln--white" s={0.34} d={box(212, 12, 132, 194, 20)} />
      <g className="s-pop" style={step(0.5, 0.14)}>
        <rect className="scene__photo" x="226" y="28" width="104" height="66" rx="8" />
        <g transform="translate(236 46) scale(0.42)"><path className="ln ln--white ln--fat" d={BODY} /><path className="ln ln--white ln--fat" d={`${wheel(45)} ${wheel(155)}`} /></g>
      </g>
      <g className="s-pop" style={step(0.62, 0.14)}><text className="scene__text scene__text--dark" x="278" y="120" textAnchor="middle">Last seen 21:40</text><path className="ln ln--thin" d="M228 136 h100" /></g>
      <g className="s-pop" style={step(0.78, 0.18)}><Chip x={222} y={154} w={112}>Report theft</Chip></g>
    </Scene>
  )
}

// Phones inside the area get the alert; the one outside it doesn't
const phonesInArea = [{ x: 96, y: 92, s: 0.4 }, { x: 214, y: 34, s: 0.54 }, { x: 206, y: 136, s: 0.68 }]
export function AlertArt() {
  const phone = (x: number, y: number) => `${box(x, y, 34, 60, 8)} M${x + 12} ${y + 8} h10`
  return (
    <Scene>
      <path className="scene__road" d="M-20 128 H380 M150 -10 V230 M290 -10 L250 230" />
      <ScrubLine s={0.06} len={0.3} d={circle(166, 112, 100)} />
      <g className="s-pop" style={step(0.24, 0.12)}><circle className="scene__dot" cx="166" cy="112" r="7" /></g>
      <ScrubLine className="ln--white" s={0.1} d={phone(316, 118)} />
      {phonesInArea.map(({ x, y, s }) => (
        <g key={x}>
          <ScrubLine className="ln--white" s={s - 0.26} d={phone(x, y)} />
          <g className="s-pop" style={step(s, 0.14)}><rect className="scene__chip" x={x + 5} y={y + 20} width="24" height="13" rx="4" /><circle className="scene__ping" cx={x + 33} cy={y + 2} r="8" /></g>
        </g>
      ))}
      <g className="s-pop" style={step(0.8, 0.18)}><Chip x={6} y={8} w={168}>Vehicle in your area</Chip></g>
    </Scene>
  )
}

// Seen from across the road, and sent from there
export function SeenArt() {
  return (
    <Scene>
      <ScrubLine s={0} len={0.14} d="M-20 98 H380 M-20 206 H380" />
      <ScrubLine className="ln--thin" s={0.06} len={0.14} d="M176 152 h34 M236 152 h34 M296 152 h34" />
      <g transform="translate(184 44) scale(0.7)"><ScrubCar s={0.06} /></g>
      <ScrubLine className="ln--white" s={0.24} d={box(22, 14, 128, 192, 20)} />
      <g className="s-pop" style={step(0.42, 0.14)}><text className="scene__text scene__text--dark" x="86" y="44" textAnchor="middle">Sighting</text><text className="scene__text scene__text--dark scene__text--big" x="86" y="92" textAnchor="middle">22:15</text></g>
      <g className="s-pop" style={step(0.56, 0.14)}><path className="ln ln--thin" d="M40 112 h92 M40 130 h60" /></g>
      <g className="s-pop" style={step(0.66, 0.16)}><Chip x={42} y={150} w={88}>Send</Chip></g>
      <g className="s-pop" style={step(0.8, 0.18)}><Chip x={172} y={166} w={176}>From across the road</Chip></g>
    </Scene>
  )
}

// ---------- One for each group of questions in the FAQ, also played by scrolling ----------

// Safety: the police first, 999 if it is happening now, and the crime reference
export function SafetyArt() {
  return (
    <Scene>
      <ScrubLine s={0} len={0.14} d="M-80 208 H440" />
      <ScrubLine className="ln--white" s={0.06} len={0.22} d={box(44, 34, 104, 166, 18)} />
      <g className="s-pop" style={step(0.3, 0.18)}>
        <text className="scene__text scene__text--dark scene__text--big" x="96" y="100" textAnchor="middle">999</text>
        <path className="scene__ping" d={circle(96, 148, 22)} />
        <path className="scene__arrow" d="M87 139 q1 18 19 19 l4 -6 -8 -5 -4 3 q-6 -3 -7 -8 l4 -3 -3 -8 z" />
      </g>
      <ScrubLine className="ln--white" s={0.36} d={box(180, 80, 152, 110, 12)} />
      <g className="s-in" style={step(0.54, 0.14)}>
        <text className="scene__text scene__text--dark" x="196" y="108">Crime reference</text>
        <path className="ln ln--thin" d="M196 128 h118 M196 148 h118 M196 168 h76" />
      </g>
      <g className="s-pop" style={step(0.72, 0.18)}><Chip x={198} y={30} w={116}>Police first</Chip></g>
    </Scene>
  )
}

// Rewards and sightings: sightings come in, the owner credits one; until then the reward is held
export function RewardArt() {
  return (
    <Scene>
      <ScrubLine className="ln--white" s={0} len={0.2} d={box(20, 56, 200, 144, 14)} />
      {["22:15", "22:48", "23:05"].map((time, i) => (
        <g key={time} className="s-pop" style={step(0.2 + i * 0.13, 0.16)}>
          <rect className="scene__chip" x="36" y={72 + i * 42} width="56" height="26" rx="13" />
          <text className="scene__text scene__text--time" x="64" y={89 + i * 42} textAnchor="middle">{time}</text>
          <path className="ln ln--thin" d={`M106 ${85 + i * 42} h92`} />
        </g>
      ))}
      <g className="s-in" style={step(0.62, 0.12)}>
        <path className="ln ln--accent" d={box(28, 108, 184, 38, 12)} />
        <circle className="scene__ping" cx="212" cy="108" r="8" />
      </g>
      <g className="s-pop" style={step(0.72, 0.16)}>
        <path className="ln scene__button" d={box(236, 109, 108, 36, 18)} />
        <text className="scene__text scene__text--dark" x="290" y="132" textAnchor="middle">Credit it</text>
      </g>
      <g className="s-pop" style={step(0.82, 0.18)}><Chip x={196} y={16} w={140}>Reward held</Chip></g>
    </Scene>
  )
}

// The app: an iPhone and an Android phone, not out yet
export function AppArt() {
  return (
    <Scene>
      <ScrubLine s={0} len={0.14} d="M-80 208 H440" />
      <ScrubLine className="ln--white" s={0.08} len={0.22} d={box(74, 26, 96, 174, 20)} />
      <ScrubLine className="ln--white" s={0.2} len={0.22} d={box(190, 26, 96, 174, 12)} />
      <g className="s-in" style={step(0.42, 0.16)}>
        <path className="ln ln--thin" d={`${box(106, 35, 32, 9, 4.5)} ${circle(238, 39, 4)}`} />
        <path className="ln ln--thin" d="M86 112 H158 M118 62 V178 M86 158 L158 100" />
        <path className="ln ln--thin" d="M202 124 H274 M248 62 V178 M202 88 L274 146" />
      </g>
      <g className="s-pop" style={step(0.56, 0.16)}>
        <path className="scene__ping" d={circle(118, 112, 9)} />
        <path className="scene__ping" d={circle(248, 124, 9)} />
      </g>
      <g className="s-pop" style={step(0.74, 0.2)}><Chip x={120} y={150} w={120}>Coming soon</Chip></g>
    </Scene>
  )
}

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
