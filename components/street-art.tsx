import type { ReactNode } from "react"
import { BODY, Chip, ScrubCar, ScrubLine, Van, box, circle, step, wheel } from "@/components/feature-art"

// The walkthrough's first three moments, drawn wide; its last is the town map. The middle 376 units (412 to 788) hold every word, because phones crop to
// them. No people, plates, brands or real places.

function Wide({ children }: { children: ReactNode }) {
  return <svg className="scene street" viewBox="0 0 1200 520">{children}</svg>
}
const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from)

// Glazing bars: a sash upstairs, a bay down
const bars = (i: number, x: number, y: number, w: number, h: number) => (i < 2 ? `M${x} ${y + h / 2} h${w} M${x + w / 2} ${y} v${h}` : `M${x + 18} ${y} v${h} M${x + w - 18} ${y} v${h}`)
// A house's windows, [x, y, w, h]: upper left, upper right, bay
const WINDOWS = [[24, 214, 44, 64], [102, 214, 44, 64], [20, 344, 70, 46]]

// One terraced house, 170 wide, standing on y 430. Drawn once; the rest are copies (<use>), so the street stays light
function House() {
  return (
    <symbol id="house" overflow="visible">
      <path className="ln ln--white ln--fine" d={`${box(-15, 96, 30, 42, 2)} M-7 96 v-11 h6 v11 M3 96 v-11 h6 v11`} />
      <path className="ln ln--fine" d={`M0 190 V430 M8 328 L22 312 H88 L102 328 Z M12 328 V430 M98 328 V430 M12 398 H98 ${box(114, 330, 42, 100, 3)} M114 352 h42 M124 366 h22 v20 h-22 z M124 396 h22 v22 h-22 z M106 430 v-6 h58 v6 M18 282 h56 M96 282 h56 ${WINDOWS.map(([x, y, w, h], i) => `${box(x, y, w, h, 2)} ${bars(i, x, y, w, h)}`).join(" ")}`} />
    </symbol>
  )
}

// `lit`: when each window of a house comes on
type Lit = Record<number, (number | undefined)[]>
const at = (i: number) => i * 170 + 5
function Terrace({ lit }: { lit: Lit }) {
  return (
    <g>
      {/* Roof: ridge, eaves and a few slates */}
      <path className="ln" d="M-900 128 H2100 M-900 190 H2100" />
      <path className="ln ln--fine ln--slate" d="M-900 149 H2100 M-880 170 H2100" />
      {range(15, -4).map((i) => <use key={i} href="#house" x={at(i)} />)}
      {Object.entries(lit).flatMap(([house, times]) => times.map((s, i) => {
        if (s === undefined) return null
        const [x, y, w, h] = WINDOWS[i]
        return (
          <g key={house + i} className="s-in" style={step(s, 0.06)}>
            <rect className="scene__lit" x={at(+house) + x} y={y} width={w} height={h} rx="2" />
            <path className="ln ln--fine ln--bars" d={bars(i, at(+house) + x, y, w, h)} />
          </g>
        )
      }))}
    </g>
  )
}

function Lamp({ x, y = 430, h = 230 }: { x: number; y?: number; h?: number }) {
  return (
    <g>
      <path className="ln" d={`M${x} ${y} V${y - h} q0 -18 18 -18 h14`} />
      <path className="ln ln--white" d={`M${x + 26} ${y - h - 10} q2 -16 18 -16 h16 v16 z`} />
      <path className="ln ln--fine ln--ghost" d={`M${x + 28} ${y - h + 2} L${x + 2} ${y - 60} M${x + 44} ${y - h + 2} V${y - 60} M${x + 60} ${y - h + 2} L${x + 86} ${y - 60}`} />
    </g>
  )
}

const ghost = () => `${BODY} ${circle(45, 62, 16)} ${circle(155, 62, 16)}`

// 22:05. The gap at the kerb, and the report being made
export function GapScene() {
  return (
    <Wide>
      <House />
      <Terrace lit={{ 1: [0.1], 3: [0.2, 0.2], 6: [undefined, undefined, 0.15] }} />
      <Lamp x={322} />
      <path className="ln" d="M-900 430 H2100 M-900 446 H2100" />
      <path className="ln ln--fine ln--road" d="M-900 494 H2100" />
      <g transform="translate(66 366)"><Van /></g>
      <path className="ln ln--ghost ln--gone" transform="translate(410 380)" d={ghost()} />
      <g className="s-leave" style={step(0.28, 0.12)}><g transform="translate(410 380)"><ScrubCar s={0} /></g></g>
      <g transform="translate(880 380)"><path className="ln ln--white" d={BODY} /><ScrubCar s={-1} /></g>
      <g className="s-pop" style={step(0.44, 0.12)}><Chip x={424} y={318} w={172}>Last seen 21:40</Chip></g>
      <ScrubLine className="ln--white" s={0.5} len={0.16} d={box(624, 206, 162, 290, 26)} />
      <g transform="translate(-36 0)">
      <g className="s-pop" style={step(0.64, 0.14)}>
        <rect className="scene__photo" x="676" y="226" width="130" height="86" rx="10" />
        <g transform="translate(686 246) scale(0.55)"><path className="ln ln--white ln--fat" d={BODY} /><path className="ln ln--white ln--fat" d={`${wheel(45)} ${wheel(155)}`} /></g>
        <path className="ln ln--thin" d="M680 336 h118 M680 354 h82" />
      </g>
      <g className="s-pop" style={step(0.8, 0.16)}><Chip x={676} y={378} w={130}>Report theft</Chip></g></g>
    </Wide>
  )
}

// 22:06. A neighbour's window. The phone on the sill lights up, and so does the street
export function WindowScene() {
  return (
    <Wide>
      <clipPath id="pane"><rect x="300" y="30" width="600" height="350" /></clipPath>
      <g clipPath="url(#pane)">
        <path className="ln ln--thin" d="M782 92 a30 30 0 1 0 26 44 a24 24 0 0 1 -26 -44 z" />
        <g transform="translate(262 146) scale(0.56)"><Terrace lit={{ 0: [0.3], 1: [undefined, 0.42, 0.5], 2: [0.36, undefined, undefined], 3: [undefined, 0.56], 4: [0.62, 0.7], 5: [undefined, 0.48, 0.66] }} /></g>
      </g>
      <path className="ln" d="M300 30 H900 V380 H300 Z M288 18 H912 V392 H288 Z M600 30 V380 M300 146 H900" />
      <path className="ln ln--white" d="M270 392 H930 V410 H270 Z" />
      {/* Curtains */}
      <path className="ln ln--white" d="M240 4 H372 C360 120 330 220 286 300 C270 330 268 360 270 392 H240 Z M960 4 H828 C840 120 870 220 914 300 C930 330 932 360 930 392 H960 Z" />
      <path className="ln ln--fine" d="M272 4 C272 120 262 220 254 392 M306 4 C300 130 286 220 264 316 M340 4 C330 120 304 210 276 292 M928 4 C928 120 938 220 946 392 M894 4 C900 130 914 220 936 316 M860 4 C870 120 896 210 924 292" />
      <path className="ln" d="M120 4 H1080 M-900 470 H2100" />
      <path className="ln ln--fine" d="M20 110 h130 v170 h-130 z M34 124 h102 v142 h-102 z M44 256 l30 -52 22 30 14 -18 20 40 M1050 90 h120 v90 h-120 z M1060 100 h100 v70 h-100 z M1050 210 h120 v130 h-120 z M1062 222 h96 v106 h-96 z" />
      {/* The phone, propped up on the sill */}
            <g transform="rotate(-5 500 330)">
        <ScrubLine className="ln--white" s={0.06} d={box(444, 204, 116, 204, 20)} />
        <path className="ln ln--thin" d="M488 216 h28" />
        <g className="s-in" style={step(0.22, 0.05)}><rect className="scene__lit" x="454" y="266" width="96" height="54" rx="10" /><path className="ln ln--fine ln--bars" d="M464 284 h62 M464 300 h44" /></g>
      </g>
      <g className="s-pop" style={step(0.24, 0.14)}><Chip x={416} y={152} w={230}>Car stolen in your area</Chip></g>
      {/* A mug and a plant */}
      <path className="ln ln--white" d="M660 348 h56 v44 q0 14 -14 14 h-28 q-14 0 -14 -14 z M716 358 h8 q12 0 12 12 t-12 12 h-8" />
      <path className="ln ln--fine" d="M676 336 q-6 -10 0 -18 t0 -18 M698 336 q-6 -10 0 -18 t0 -18" />
      <path className="ln ln--white" d="M799 362 C799 320 782 296 762 288 C762 320 776 346 799 362 C799 312 808 282 834 268 C840 306 824 340 799 362" />
      <path className="ln ln--white" d="M770 362 h58 l-8 46 h-42 z" />
    </Wide>
  )
}

// One closed shop, 230 wide, standing on y 300. Drawn once, like the house
function Shop() {
  return (
    <symbol id="shop" overflow="visible">
      <path className="ln ln--fine" d={`M0 40 V300 M0 142 h230 M14 152 h202 v22 h-202 z M20 206 h128 v72 h-128 z M84 206 v72 M166 200 h44 v100 h-44 z M174 210 h28 v52 h-28 z M20 290 h128 ${[34, 144].map((x) => `${box(x, 62, 50, 58, 2)} M${x} 91 h50 M${x + 25} 62 v58`).join(" ")}`} />
      <path className="ln ln--white ln--fine" d={`M12 178 h206 l8 18 ${"q-9 12 -18 0 ".repeat(12)} z`} />
    </symbol>
  )
}

// 22:15. Another street. The car is across the road, and the sighting is sent from this side
export function AcrossScene() {
  return (
    <Wide>
      <path className="ln" d="M-900 40 H2100" />
      <Shop />
      {range(12, -3).map((i) => <use key={i} href="#shop" x={i * 230 + 20} />)}
      {[394, 974].map((x) => (
        <g key={x}><rect className="scene__lit" x={x} y="62" width="50" height="58" rx="2" /><path className="ln ln--fine ln--bars" d={`M${x} 91 h50 M${x + 25} 62 v58`} /></g>
      ))}
      <Lamp x={776} y={300} h={196} />
      <path className="ln" d="M-900 300 H2100 M-900 314 H2100 M-900 440 H2100" />
      <path className="ln ln--fine ln--road" d="M-900 378 H2100" />
      <g transform="translate(500 236)"><ScrubCar s={0.02} /></g>
      <g className="s-in" style={step(0.34, 0.08)}><path className="ln ln--accent" d="M478 250 v-26 h26 M696 224 h26 v26 M722 302 v26 h-26 M504 328 h-26 v-26" /></g>
      {/* A bus shelter on this side */}
      <path className="ln ln--white" d="M96 196 H342 V212 H96 Z M116 212 V474 M322 212 V474 M130 396 H308 V406 H130 Z M150 406 V474 M288 406 V474" />
      <path className="ln ln--fine" d="M130 232 H308 V380 H130 Z M219 232 V380 M148 300 l40 -44 M240 340 l46 -50" />
      <path className="ln" d="M-900 474 H2100" />
      <ScrubLine className="ln--white" s={0.36} len={0.16} d={box(430, 352, 122, 158, 20)} />
      <g className="s-pop" style={step(0.5, 0.12)}>
        <rect className="scene__photo" x="442" y="372" width="98" height="70" rx="8" />
        <g transform="translate(450 388) scale(0.41)"><path className="ln ln--white ln--fat" d={BODY} /><path className="ln ln--white ln--fat" d={`${wheel(45)} ${wheel(155)}`} /></g>
      </g>
      <g className="s-pop" style={step(0.64, 0.14)}><Chip x={446} y={462} w={90}>Send</Chip></g>
      <g className="s-pop" style={step(0.8, 0.16)}><Chip x={566} y={398} w={216}>From across the road</Chip></g>
    </Wide>
  )
}
