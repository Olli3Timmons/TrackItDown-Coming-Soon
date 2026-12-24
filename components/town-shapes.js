import * as THREE from "three"
import { CAR, CARD, CORNER, EDGE, G, P, SX, SZ, THICK, bankN, bankS, townPlan } from "./town-plan.js"
import { box, carShapes, flat, kinds, lay, merge, mix, outline, round, rounded, sweep, trees as woodland } from "./town-parts.js"

// Every shape in the town at the top of the home page, by name. Working them out takes a phone most of a second, so
// scripts/bake-town.mjs does it once and saves them in public/images/town/shapes.bin. Run it again after changing anything
// here, in town-parts.js or in town-plan.js: a test in lib/town-shapes.test.mjs fails until you do.
const { PI, sin, cos, abs, hypot } = Math

export function townShapes() {
  const { homes, trees } = townPlan(), out = {}, sides = { south: false, north: true }

  /* ---------- the ground, south and north of the river ---------- */
  const land = (north) => {
    const s = new THREE.Shape(), d = north ? 1 : -1, bank = north ? bankN : bankS, cy = d * (SZ - CORNER) // the shape's y is -z
    s.moveTo(-SX, -bank(-SX)); for (let i = 1; i <= 40; i++) { const x = -SX + (i / 40) * 2 * SX; s.lineTo(x, -bank(x)) }
    s.absarc(SX - CORNER, cy, CORNER, 0, (d * PI) / 2, d < 0); s.absarc(-SX + CORNER, cy, CORNER, (d * PI) / 2, d * PI, d < 0)
    s.closePath()
    return lay(s, 0.002, 0.07)
  }
  const slab = (x0, x1, z0, z1, r = 0.3) => lay(rounded(x0, -z1, x1, -z0, r), G, P - G)
  const lawn = (x0, x1, z0, z1, r = 0.12) => lay(rounded(x0, -z1, x1, -z0, r), P + 0.004)
  const shore = (x0, x1, edge, z) => { const s = new THREE.Shape(); s.moveTo(x0, -z); for (let i = 0; i <= 24; i++) { const x = mix(x0, x1, i / 24); s.lineTo(x, -edge(x)) } s.lineTo(x1, -z); return lay(s, G + 0.004) } // grass down to the water
  const C = CORNER
  const ground = {
    south: {
      road: [land(false)],
      slab: [slab(-SX, 1.9, -1.35, 3.0, [0, 0.35, 0.2, 0]), slab(3.3, SX, -1.35, 3.0, [0.35, 0, 0, 0.2]), slab(-SX, 1.9, 5.1, 10.4, [0, 0.35, 0.35, 0]), slab(3.3, SX, 5.1, 10.4, [0.35, 0, 0, 0.35]), slab(-SX, 1.9, 11.7, SZ, [C, 0, 0.35, 0]), slab(3.3, SX, 11.7, SZ, [0, C, 0, 0.35])],
      grass: [lawn(-SX, 1.55, 5.45, 10.05, [0, 0.8, 0.8, 0]), lawn(-6.75, 1.5, -1.1, 0.55), lawn(3.7, 6.75, -1.1, 0.55), lawn(5.6, 6.8, 5.4, 10.1), lawn(-5.1, 1.5, 13.95, 14.8), shore(-SX, 1.85, bankS, -1.1), shore(3.35, SX, bankS, -1.1)],
      path: [lay(new THREE.Shape([[-2.7, -5.45], [-2.22, -5.45], [0.3, -10.05], [-0.18, -10.05]].map((p) => new THREE.Vector2(...p))), P + 0.008), flat(8.55, 0.36, -2.72, P + 0.008, 7.75), new THREE.CircleGeometry(1.15, 48).rotateX(-PI / 2).translate(-1.2, P + 0.012, 7.75)],
      mark: [],
    },
    north: {
      road: [land(true)],
      slab: [slab(-SX, 1.9, -9.8, -6.75, [0, 0.2, 0.35, 0]), slab(3.3, SX, -9.8, -6.75, [0.2, 0, 0, 0.35]), slab(-SX, 1.9, -SZ, -11.4, [0, 0.35, 0, C]), slab(3.3, SX, -SZ, -11.4, [0.35, 0, C, 0])],
      grass: [lawn(-6.75, 1.5, -7.55, -6.85), lawn(3.75, 6.8, -9.35, -6.95, 0.3), lawn(-5.1, 1.5, -14.8, -13.75), shore(-SX, 1.85, bankN, -7), shore(3.35, SX, bankN, -7)],
      path: [], mark: [],
    },
  }
  const dash = (list, x0, x1, z0, z1, step = 0.72) => { const l = hypot(x1 - x0, z1 - z0), n = Math.floor(l / step), along = abs(x1 - x0) > 0.01; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; list.push(flat(along ? 0.34 : 0.05, along ? 0.05 : 0.34, mix(x0, x1, t), G + 0.006, mix(z0, z1, t))) } }
  for (const l of [[-7, 1.6, 4.4, 4.4], [3.6, 7, 4.05, 4.05], [-7, 1.6, 11.05, 11.05], [3.6, 7, 11.05, 11.05], [2.6, 2.6, -1.3, 2.6], [2.6, 2.6, 5.4, 10.1], [2.6, 2.6, 12, 14.9]]) dash(ground.south.mark, ...l)
  for (const l of [[-7, 1.6, -10.6, -10.6], [3.6, 7, -10.6, -10.6], [2.6, 2.6, -9.5, -6.6], [2.6, 2.6, -14.8, -11.7]]) dash(ground.north.mark, ...l)
  for (let i = 0; i < 5; i++) ground.south.mark.push(flat(0.13, 0.62, 2.06 + i * 0.27, G + 0.006, 5.55)) // a crossing by the park
  // The parking bay the car leaves empty
  const bay = [], bx = cos(CAR.turn), bz = -sin(CAR.turn), BL = 2.1, BW = 0.94
  for (const s of [-1, 1]) {
    bay.push(flat(BL, 0.045, CAR.x - bz * s * (BW / 2), G + 0.008, CAR.z + bx * s * (BW / 2), CAR.turn))
    bay.push(flat(0.045, BW + 0.045, CAR.x + bx * s * (BL / 2), G + 0.008, CAR.z + bz * s * (BL / 2), CAR.turn))
  }
  out.bay = merge(bay)
  for (const [side, parts] of Object.entries(ground)) for (const [name, list] of Object.entries(parts)) if (list.length) out[`${side}-${name}`] = merge(list)
  out.water = lay(rounded(-SX, -SZ, SX, SZ, CORNER), 0.012) // the river's own shade on the map
  out.bridge = box(1.5, 0.1, 4.9, 2.6, 0.12, -4.0)
  out.rail = merge([box(0.1, 0.26, 4.6, 1.9, 0.2, -4.0), box(0.1, 0.26, 4.6, 3.3, 0.2, -4.0)])

  /* ---------- one home of each kind ---------- */
  for (const [kind, build] of Object.entries(kinds)) {
    const k = build()
    const frames = k.wins.flatMap(([x, y, z, w, h, t]) => [box(w + 0.07, h + 0.07, 0.03, 0, 0, 0.005), box(w + 0.13, 0.04, 0.08, 0, -h / 2 - 0.045, 0.02), box(0.018, h, 0.012, 0, 0, 0.028), box(w, 0.018, 0.012, 0, 0.02, 0.028)].map((g) => g.rotateY(t).translate(x, y, z)))
    Object.assign(out, { [`${kind}-walls`]: merge(k.walls), [`${kind}-roof`]: merge(k.roof), [`${kind}-trim`]: merge([...k.trim, ...frames]), [`${kind}-doors`]: merge(k.doors) })
  }

  /* ---------- on each bank: plots and trees on the map, garden walls, lamps ---------- */
  const plot = { terrace: [-0.52, 0.52, -0.79, 0.95], semi: [-1.37, 1.37, -0.84, 0.94], chapel: [-0.72, 1.18, -1.06, 1.06] }
  for (const [side, north] of Object.entries(sides)) {
    const mine = homes.filter((h) => h.north === north)
    out[`${side}-plan`] = merge(mine.map((h) => { const [x0, x1, z0, z1] = plot[h.kind], gap = h.row > 1 ? 0.04 : 0; return lay(rounded(x0 + gap, -z1, x1 - gap, -z0, 0.07), P + 0.12).rotateY(h.turn).translate(h.x, 0, h.z) }))
    out[`${side}-planTree`] = merge(trees.filter((t) => t.north === north).map((t) => new THREE.CircleGeometry(0.42 * t.s, 28).rotateX(-PI / 2).translate(t.x, P + 0.1, t.z)))
    // Low walls in front of the homes with a gap at each door, and street lamps
    out[`${side}-fence`] = merge(mine.filter((h) => h.kind === "terrace").flatMap((h) => [box(0.72, 0.13, 0.05, -0.16, 0.065, 1.04), box(0.05, 0.13, 0.3, -0.5, 0.065, 0.9), box(0.07, 0.17, 0.07, 0.17, 0.085, 1.04), box(0.07, 0.17, 0.07, 0.4, 0.085, 1.04), box(0.13, 0.13, 0.05, 0.45, 0.065, 1.04)].map((b) => b.rotateY(h.turn).translate(h.x, 0, h.z))))
    // [x, z, which way its arm reaches]
    const posts = north ? [[-2.4, -9.95, -1], [1.0, -11.25, 1], [3.55, -9.95, -1]] : [[-2.55, 2.85, 1], [1.65, 2.85, 1], [0.2, 5.25, -1], [-3.8, 11.85, -1], [0.6, 11.85, -1]]
    out[`${side}-post`] = merge(posts.flatMap(([x, z, s]) => [new THREE.CylinderGeometry(0.018, 0.026, 1.5, 8).translate(x, 0.75, z), box(0.04, 0.03, 0.34, x, 1.5, z + s * 0.15)]))
    out[`${side}-lamp`] = merge(posts.map(([x, z, s]) => box(0.07, 0.03, 0.18, x, 1.475, z + s * 0.24)))
  }
  Object.assign(out, woodland())
  for (const [name, geo] of Object.entries(carShapes())) out[`car-${name}`] = geo

  /* ---------- the phone ---------- */
  // The frame: a flat lip round the glass, a bright cut edge, then a softly rounded side
  const rim = [[0.25, 0.045, 0, 1], [0.17, 0.045, 0, 1, true], [0.17, 0.045, 0.7, 0.7], [0.13, 0.005, 0.7, 0.7, true], ...round(0.005, -THICK, 0.3, 10).map(([i, ...p], k) => [k < 11 ? i * 0.43 : i, ...p])]
  out.frame = sweep(outline(EDGE, SZ + 0.44, 2.34, 28), rim).rotateX(-PI / 2)
  out.back = lay(rounded(-SX - 0.14, -SZ - 0.14, SX + 0.14, SZ + 0.14, 2.04), -THICK, 0.02)
  const key = (len, z) => sweep(outline(len / 2, 0.21, 0.2, 8), round(0.09, -0.1, 0.06, 4), true).rotateY(PI / 2).translate(EDGE, -0.72, z)
  out.keys = merge([key(2.5, -5), key(1.5, -1.8)])
  out.bands = merge([[EDGE, 11], [-EDGE, 11], [EDGE, -11], [-EDGE, -11]].map(([x, z]) => box(0.02, THICK - 0.84, 0.16, x, -0.72, z))) // antenna breaks
  out.glass = lay(rounded(-SX - 0.26, -SZ - 0.26, SX + 0.26, SZ + 0.26, 2.12), 0)
  out.eyes = merge([0, 3].map((z) => new THREE.CylinderGeometry(1.05, 1.05, 0.35, 44).translate(4.6, -THICK - 0.15, -12.4 + z)))
  out.card = new THREE.ExtrudeGeometry(rounded(-CARD.w / 2, 0, CARD.w / 2, CARD.h, 0.62), { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -0.18)
  return out
}
