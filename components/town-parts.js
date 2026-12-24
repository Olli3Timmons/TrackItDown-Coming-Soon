import * as THREE from "three"
import { windows } from "./town-plan.js"

// Shapes for the 3D scenes: helpers, homes, trees and the car. Nothing here needs a page, so scripts/bake-town.mjs can work the
// town's shapes out ahead of time.
const { PI, sin, cos, abs, min, max } = Math
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x) }
export const ramp = (q, a, b) => ease((q - a) / (b - a))
// A smooth curve through [story position, value] pairs. It slows at each section, and never overshoots.
export const track = (q, keys) => {
  const n = keys.length
  if (q <= keys[0][0]) return keys[0][1]
  if (q >= keys[n - 1][0]) return keys[n - 1][1]
  let i = 1; while (q > keys[i][0]) i++
  const slope = (k) => (keys[k][1] - keys[k - 1][1]) / (keys[k][0] - keys[k - 1][0])
  const tan = (k) => { if (k === 0 || k === n - 1) return 0; const a = slope(k), b = slope(k + 1); return a * b <= 0 ? 0 : ((2 * a * b) / (a + b)) * (Number.isInteger(keys[k][0]) ? 0.3 : 1) }
  const [x0, y0] = keys[i - 1], [x1, y1] = keys[i], h = x1 - x0, t = (q - x0) / h, t2 = t * t, t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * tan(i - 1) + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * tan(i)
}
export const merge = (geos) => {
  const pos = [], nor = []
  for (const g of geos) { const n = g.index ? g.toNonIndexed() : g; for (const v of n.attributes.position.array) pos.push(v); for (const v of n.attributes.normal.array) nor.push(v) }
  const out = new THREE.BufferGeometry()
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
  return out
}
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
export const flat = (w, d, x, y, z, turn = 0) => new THREE.PlaneGeometry(w, d).rotateX(-PI / 2).rotateY(turn).translate(x, y, z)
// Rounded rectangle from corner to corner, with a radius for each corner: near left, near right, far right, far left
export const rounded = (x0, y0, x1, y1, r) => {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r], s = new THREE.Shape()
  // An arc draws its own line to where it starts. Drawing that line twice leaves a nick in the bevel.
  s.moveTo(x0 + a, y0)
  if (b) s.absarc(x1 - b, y0 + b, b, -PI / 2, 0); else s.lineTo(x1, y0)
  if (c) s.absarc(x1 - c, y1 - c, c, 0, PI / 2); else s.lineTo(x1, y1)
  if (d) s.absarc(x0 + d, y1 - d, d, PI / 2, PI); else s.lineTo(x0, y1)
  if (a) s.absarc(x0 + a, y0 + a, a, PI, PI * 1.5); else s.lineTo(x0, y0)
  return s
}
// Rounded rectangle as points that know which way is out
export const outline = (hw, hh, r, n = 14) => {
  const out = []
  for (const [cx, cy, a] of [[hw - r, hh - r, 0], [r - hw, hh - r, 1], [r - hw, r - hh, 2], [hw - r, r - hh, 3]])
    for (let i = 0; i <= n; i++) { const t = ((a + i / n) * PI) / 2; out.push([cx + cos(t) * r, cy + sin(t) * r, cos(t), sin(t)]) }
  return out
}
// Runs an edge profile round an outline, front to back: the machined parts of the phone.
// Each profile point is [inset, z, outward normal, forward normal, break after?]
export const sweep = (line, profile, capFront, capBack) => {
  const pos = [], nor = [], N = line.length
  const put = (p, k) => { const [x, y, nx, ny] = line[k % N]; pos.push(x - nx * p[0], y - ny * p[0], p[1]); nor.push(nx * p[2], ny * p[2], p[3]) }
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1], b = profile[i]
    if (a[4]) continue
    for (let k = 0; k < N; k++) { put(a, k); put(b, k); put(a, k + 1); put(a, k + 1); put(b, k); put(b, k + 1) }
  }
  const cap = (p, s) => {
    for (let k = 0; k < N; k++) for (const m of s > 0 ? [-1, k, k + 1] : [-1, k + 1, k]) {
      if (m < 0) pos.push(0, 0, p[1]); else { const [x, y, nx, ny] = line[m % N]; pos.push(x - nx * p[0], y - ny * p[0], p[1]) }
      nor.push(0, 0, s)
    }
  }
  if (capFront) cap(profile[0], 1)
  if (capBack) cap(profile[profile.length - 1], -1)
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
  return g
}
export const round = (z0, z1, r, n = 6) => { // front edge rounded by r, straight side, back edge rounded by r
  const p = []
  for (let i = 0; i <= n; i++) { const t = (i / n) * PI / 2; p.push([r - sin(t) * r, z0 - r + cos(t) * r, sin(t), cos(t)]) }
  for (let i = 0; i <= n; i++) { const t = (i / n) * PI / 2; p.push([r - cos(t) * r, z1 + r - sin(t) * r, cos(t), -sin(t)]) }
  return p
}
export const lay = (shape, y, h) => (h ? new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 14 }) : new THREE.ShapeGeometry(shape, 20)).rotateX(-PI / 2).translate(0, y, 0)

/* ---------- homes and trees ---------- */
const DEEP = 0.7 // half a terrace's depth
export const gable = (w, d, y, rise, over = 0.07) => { const s = new THREE.Shape(), e = d / 2 + over; s.moveTo(-e, -0.05); s.lineTo(0, rise); s.lineTo(e, -0.05); s.lineTo(e - 0.02, -0.11); s.lineTo(0, rise - 0.08); s.lineTo(-e + 0.02, -0.11); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).rotateY(PI / 2).translate(-w / 2, y, 0) }
export const tri = (a, b, top, depth) => new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-a, b), new THREE.Vector2(a, b), new THREE.Vector2(0, top)]), { depth, bevelEnabled: false })
export const hip = (w, d, y, rise) => { // a roof that slopes on all four sides
  const a = w / 2, b = d / 2, r = a - b, p = [[-a, 0, b], [a, 0, b], [r, rise, 0], [-r, rise, 0], [a, 0, -b], [-a, 0, -b]], f = [0, 1, 2, 0, 2, 3, 1, 4, 2, 4, 5, 3, 4, 3, 2, 5, 0, 3]
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f.flatMap((i) => [p[i][0], p[i][1] + y, p[i][2]]), 3)); g.computeVertexNormals(); return g
}
export const pot = (x, y, z) => new THREE.CylinderGeometry(0.035, 0.045, 0.12, 10).translate(x, y, z)
// Each kind: walls, roof, pale trim, doors, and windows as [x, y, z, width, height, turn]
export const kinds = {
  terrace: () => ({
    walls: [box(1.04, 1.25, 1.4, 0, 0.625, 0), tri(0.7, -0.12, 0.55, 1.036).rotateY(PI / 2).translate(-0.518, 1.25, 0), box(0.5, 0.62, 0.15, -0.24, 0.31, DEEP + 0.07), box(0.17, 0.5, 0.34, 0.435, 1.75, 0.12)],
    roof: [gable(1.04, 1.4, 1.25, 0.62), box(0.54, 0.05, 0.2, -0.24, 0.645, DEEP + 0.09)],
    trim: [box(0.36, 0.08, 0.07, 0.27, 0.02, DEEP + 0.05), box(0.34, 0.05, 0.12, 0.27, 0.63, DEEP + 0.05), pot(0.435, 2.06, 0.03), pot(0.435, 2.06, 0.21), box(0.21, 0.04, 0.38, 0.435, 1.99, 0.12)],
    doors: [box(0.24, 0.52, 0.03, 0.27, 0.32, DEEP)],
    wins: windows.terrace,
  }),
  semi: () => ({
    walls: [box(2.5, 1.32, 1.44, 0, 0.66, 0), ...[-1, 1].map((s) => box(0.6, 0.66, 0.16, s * 0.86, 0.33, 0.8)), box(0.36, 0.44, 0.3, 0, 1.92, 0)],
    roof: [hip(2.7, 1.64, 1.3, 0.66), ...[-1, 1].map((s) => box(0.66, 0.05, 0.22, s * 0.86, 0.68, 0.82))],
    trim: [...[-1, 1].flatMap((s) => [box(0.32, 0.05, 0.14, s * 0.3, 0.66, 0.77), box(0.34, 0.08, 0.1, s * 0.3, 0.02, 0.77), pot(s * 0.09, 2.2, 0)]), box(2.56, 0.05, 1.5, 0, 1.3, 0)],
    doors: [-1, 1].map((s) => box(0.25, 0.54, 0.03, s * 0.3, 0.33, 0.72)),
    wins: windows.semi,
  }),
  chapel: () => ({
    walls: [box(1.3, 1.1, 2, 0, 0.55, 0), tri(0.65, 0, 0.8, 1.98).translate(0, 1.1, -0.99), box(0.62, 2.1, 0.62, 0.85, 1.05, 0.7)],
    roof: [gable(2.04, 1.3, 1.1, 0.88).rotateY(PI / 2), new THREE.ConeGeometry(0.47, 1.15, 4, 1, false, PI / 4).translate(0.85, 2.67, 0.7)], trim: [box(0.68, 0.06, 0.68, 0.85, 2.1, 0.7)], doors: [box(0.34, 0.6, 0.03, 0, 0.33, 1)],
    wins: windows.chapel,
  }),
}
export const ball = (r, x, y, z) => new THREE.IcosahedronGeometry(r, 3).translate(x, y, z)
export const trees = () => ({ crown: merge([ball(0.42, 0, 0.92, 0), ball(0.3, 0.24, 0.72, 0.12), ball(0.29, -0.22, 0.74, 0.1), ball(0.27, 0.02, 0.76, -0.26)]), trunk: new THREE.CylinderGeometry(0.04, 0.06, 0.6, 8).translate(0, 0.3, 0) })

/* ---------- the car, in metres, nose towards +x. Its paint is in town-kit.js ---------- */
// What three's computeVertexNormals works out, on plain lists, which is several times quicker
function slopes(pos, id) {
  const n = new Float32Array(pos.length)
  for (let i = 0; i < id.length; i += 3) {
    const a = id[i] * 3, b = id[i + 1] * 3, c = id[i + 2] * 3
    const x1 = pos[c] - pos[b], y1 = pos[c + 1] - pos[b + 1], z1 = pos[c + 2] - pos[b + 2], x2 = pos[a] - pos[b], y2 = pos[a + 1] - pos[b + 1], z2 = pos[a + 2] - pos[b + 2]
    const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2
    for (const v of [a, b, c]) { n[v] += x; n[v + 1] += y; n[v + 2] += z }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l }
  return n
}

export function carBody() {
  const curve = (keys) => { // smooth curve through [x, y] pairs, without overshoot
    const n = keys.length, m = []
    const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]))
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))
    return (x) => {
      let i = 1; while (i < n - 1 && x > keys[i][0]) i++
      const [x0, y0] = keys[i - 1], [x1, y1] = keys[i], h = x1 - x0, t = clamp((x - x0) / h), t2 = t * t, t3 = t2 * t
      return y0 * (2 * t3 - 3 * t2 + 1) + m[i - 1] * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m[i] * h * (t3 - t2)
    }
  }
  const topY = curve([[-2.1, 0.7], [-2.07, 0.86], [-2.0, 0.98], [-1.88, 1.07], [-1.62, 1.27], [-1.36, 1.4], [-0.9, 1.465], [-0.35, 1.48], [0.08, 1.44], [0.42, 1.32], [0.8, 1.11], [1.06, 0.985], [1.3, 0.93], [1.65, 0.86], [1.9, 0.775], [2.03, 0.68], [2.1, 0.56]])
  const botY = curve([[-2.1, 0.44], [-2.0, 0.3], [-1.7, 0.21], [1.7, 0.2], [2.0, 0.25], [2.1, 0.36]])
  const pos = [], id = [], S = 96; let K = 0
  for (let i = 0; i <= S; i++) {
    const x = 2.1 * sin((((i / S) * 2 - 1) * PI) / 2), u = abs(x) / 2.1
    const w = 0.9 * Math.pow(max(0, 1 - Math.pow(u, 7)), 1 / 3) * (1 - 0.05 * max(0, x / 2.1) ** 2)
    const yt = topY(x), yb = botY(x), belt = min(0.96, yt - 0.035), c = ease((yt - belt - 0.03) / 0.44)
    const wr = mix(0.86, 0.66, c) * w
    let line = [[0, yb], [w * 0.8, yb], [w * 0.95, yb + 0.03], [w * 0.985, mix(yb, belt, 0.25)], [w, mix(yb, belt, 0.55)], [w * 0.99, mix(yb, belt, 0.86)], [w * 0.955, belt], [mix(w * 0.94, wr * 1.14, 0.35), mix(belt, yt, 0.3)], [wr * 1.1, yt - 0.11 * c - 0.012], [wr * 0.93, yt - 0.02], [wr * 0.5, yt + 0.004], [0, yt + 0.008]]
    for (let r = 0; r < 2; r++) { // round the corners
      const out = [line[0]]
      for (let k = 1; k < line.length; k++) { const a = line[k - 1], b = line[k]; out.push([mix(a[0], b[0], 0.25), mix(a[1], b[1], 0.25)], [mix(a[0], b[0], 0.75), mix(a[1], b[1], 0.75)]) }
      out.push(line[line.length - 1]); line = out
    }
    const loop = line.concat(line.slice(1, -1).reverse().map(([z, y]) => [-z, y])); K = loop.length
    for (const [z, y] of loop) pos.push(x, y, z)
    if (i) for (let k = 0; k < K; k++) { const a = (i - 1) * K + k, b = (i - 1) * K + ((k + 1) % K); id.push(a, a + K, b, b, a + K, b + K) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.setAttribute("normal", new THREE.BufferAttribute(slopes(pos, id), 3)); return g
}

// The same part at all four wheels
export const wheelAt = (g) => [-1.3, 1.3].flatMap((x) => [-1, 1].map((s) => g.clone().rotateY(s < 0 ? PI : 0).translate(x, 0.335, s * 0.905)))

export function carShapes() {
  const spokes = new THREE.Shape(); spokes.absarc(0, 0, 0.225, 0, PI * 2)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5, p = new THREE.Path(), at = (r, t) => [cos(a + t) * r, sin(a + t) * r]
    p.moveTo(...at(0.075, 0.5)); p.lineTo(...at(0.192, 0.17)); p.absarc(0, 0, 0.192, a + 0.17, a + 1.087, false); p.lineTo(...at(0.075, 0.757)); spokes.holes.push(p)
  }
  const tyre = new THREE.LatheGeometry([[0.2, -0.2], [0.31, -0.2], [0.335, -0.17], [0.335, 0], [0.322, 0.022], [0.235, 0.028], [0.225, 0.015]].map((p) => new THREE.Vector2(...p)), 56).rotateX(PI / 2)
  return {
    tyres: merge([...wheelAt(tyre), ...wheelAt(new THREE.CircleGeometry(0.225, 40).translate(0, 0, -0.03)), box(3.6, 0.2, 1.3, 0, 0.27, 0)]),
    rim: new THREE.ExtrudeGeometry(spokes, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -0.005), // one wheel's
    mirrors: merge([-1, 1].map((s) => sweep(outline(0.1, 0.062, 0.05, 8), round(0.05, -0.05, 0.04, 5), true, true).rotateY(PI / 2).translate(0.74, 0.985, s * 0.985))),
  }
}
