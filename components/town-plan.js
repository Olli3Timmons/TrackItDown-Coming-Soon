// The made-up town at the top of the home page as numbers: where each home, window and tree stands. town-scene.js draws it
// and town-shapes.js works its shapes out, so both read it from here.
const { PI, sin, hypot, abs } = Math

// The glass is the ground, and the top of the screen is north (-z)
export const SX = 7, SZ = 15, CORNER = 1.9 // half the screen's width and length
export const G = 0.072, P = 0.13 // heights of the road and of the pavement
export const THICK = 1.5, EDGE = SX + 0.44 // the phone
export const CARD = { w: 11.9, h: 4.9 } // the alert
export const CAR = { x: -5.0, z: 3.56, turn: 0 }, SPOT = { x: 2.6, z: -8.4 }
export const bankS = (x) => -2.25 + 0.5 * sin(x * 0.42 + 0.5), bankN = (x) => -5.75 + 0.5 * sin(x * 0.4 + 1.1)

// A fixed seed, so it's the same town every visit
export const seeded = (seed = 11) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

// Each kind of home's windows, as [x, y, z, width, height, turn]
const DEEP = 0.7 // half a terrace's depth
export const windows = {
  terrace: [[-0.24, 0.94, DEEP, 0.31, 0.4, 0], [0.27, 0.94, DEEP, 0.31, 0.4, 0], [-0.24, 0.4, DEEP + 0.145, 0.38, 0.36, 0], [-0.25, 0.94, -DEEP, 0.29, 0.36, PI], [0.26, 0.94, -DEEP, 0.29, 0.36, PI], [-0.2, 0.42, -DEEP, 0.42, 0.36, PI]],
  semi: [-1, 1].flatMap((s) => [[s * 0.86, 1.0, 0.72, 0.42, 0.4, 0], [s * 0.3, 1.0, 0.72, 0.29, 0.4, 0], [s * 0.86, 0.41, 0.88, 0.48, 0.36, 0], [s * 0.8, 1.0, -0.72, 0.36, 0.34, PI], [s * 0.3, 1.0, -0.72, 0.24, 0.34, PI], [s * 0.7, 0.44, -0.72, 0.5, 0.36, PI]]),
  chapel: [[0, 1.12, 1.0, 0.26, 0.42, 0], [0.85, 1.7, 1.02, 0.18, 0.3, 0], ...[-0.6, 0, 0.6].map((z) => [-0.65, 0.6, z, 0.2, 0.52, -PI / 2]), [0.65, 0.6, -0.6, 0.2, 0.52, PI / 2], [0.65, 0.6, 0, 0.2, 0.52, PI / 2]],
}

export function townPlan() {
  const rnd = seeded(), homes = [], panes = []
  const row = (kind, n, x, z, dx, dz, turn) => { for (let i = 0; i < n; i++) homes.push({ kind, row: n, x: x + dx * i, z: z + dz * i, turn }) }
  const PITCH = 1.04
  row("terrace", 5, -6.2, 1.72, PITCH, 0, 0); row("terrace", 3, -0.8, 1.72, PITCH, 0, 0); row("semi", 1, 5.4, 1.72, 0, 0, 0)
  row("terrace", 5, 4.72, 5.72, 0, PITCH, -PI / 2)
  row("terrace", 6, -4.55, 13.15, PITCH, 0, PI); row("semi", 1, 5.05, 13.2, 0, 0, PI)
  row("terrace", 8, -6.2, -8.55, PITCH, 0, PI); row("chapel", 1, 5.2, -8.2, 0, 0, PI)
  row("terrace", 6, -4.6, -12.75, PITCH, 0, 0); row("semi", 1, 5.05, -12.9, 0, 0, 0)
  for (const h of homes) { h.far = hypot(h.x - CAR.x, h.z - CAR.z); h.north = h.z < -5; h.tone = 0.84 + rnd() * 0.26; h.tall = 1.3 + rnd() * 0.08; h.when = rnd() }
  for (const north of [false, true]) for (const kind of Object.keys(windows)) for (const h of homes) if (h.kind === kind && h.north === north) for (const w of windows[kind]) panes.push({ home: h, window: w, pick: rnd(), front: abs(w[5]) < 3, size: [w[3], w[1], w[0], w[2]] })
  // Lights in just over half the homes, so "a few windows" is what you see
  for (const h of homes) {
    const mine = panes.filter((p) => p.home === h), n = h.when < 0.85 ? 1 + (h.when < 0.45) : 0
    for (const side of [true, false]) mine.filter((p) => p.front === side).sort((a, b) => a.pick - b.pick).slice(0, n && n + (side && h.z === 1.72)).forEach((p) => { p.lit = true })
    for (const p of mine) p.early = p.lit && p.pick < 0.2
  }
  const trees = [[-0.2, 5.95, 0.95], [0.75, 6.6, 0.75], [1.1, 9.2, 1.05], [-0.9, 9.6, 0.7], [-2.7, 9.55, 1.0], [-3.9, 9.8, 0.72], [-5.6, 9.2, 1.15], [-6.45, 9.75, 0.8], [-6.5, 8.35, 0.75], [-3.3, 6.35, 0.7],
    [-6.2, -0.1, 0.8], [-4.6, 0.25, 0.6], [-3.2, -0.15, 0.85], [-1.4, 0.1, 0.7], [0.3, -0.1, 0.9], [1.2, 0.5, 0.6], [4.1, -0.1, 0.8], [6.3, 0.1, 0.9], [6.45, 5.9, 0.85], [6.55, 7.5, 1.05], [6.5, 9.4, 0.8], [-1.5, 14.45, 0.6], [0.9, 14.4, 0.7],
    [-6, -7.15, 0.75], [-3.7, -7.2, 0.6], [-1.6, -7.15, 0.8], [0.7, -7.2, 0.65], [6.4, -9.1, 0.7], [6.4, -7.3, 0.85], [4, -9.2, 0.6], [-3.6, -14.3, 0.7], [-1, -14.25, 0.8], [1, -14.3, 0.6]].map(([x, z, s]) => ({ x, z, s, far: hypot(x - CAR.x, z - CAR.z), north: z < -5, front: z > 5.5 && x < -1 }))
  return { homes, panes, trees }
}
