import * as THREE from "three"

// Builds and runs the scene in `story` (components/town-story.tsx), drawing only while something moves. It is made in short
// steps, so scrolling stays smooth on a phone while it gets ready. `signal` ends it when the visitor leaves the page.
export async function startTown(story, signal) {
  const at$ = (name) => story.querySelector(name)
  const view = at$(".story__view"), stage = at$(".story__stage"), root = document.documentElement
  const listen = (target, type, run, options) => target.addEventListener(type, run, { ...options, signal })
  const pause = async () => { await new Promise((next) => setTimeout(next)); signal.throwIfAborted() }
  const F = getComputedStyle(document.body).fontFamily
  await Promise.all([600, 500, 400].map((w) => document.fonts.load(`${w} 20px ${F}`))).catch(() => {})
  signal.throwIfAborted()
  const canvas = document.createElement("canvas")
  canvas.tabIndex = 0
  canvas.setAttribute("role", "img")
  const wideScreen = matchMedia("(min-width: 60rem) and (min-aspect-ratio: 6/5), (min-width: 35rem) and (max-height: 34rem) and (min-aspect-ratio: 3/2)") // the same as in the styles
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true })
  view.append(canvas)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.autoClear = false
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 400)

  /* ---------- helpers ---------- */
  const { PI, sin, cos, abs, min, max, hypot } = Math
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
  const mix = (a, b, t) => a + (b - a) * t
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x) }
  const ramp = (q, a, b) => ease((q - a) / (b - a))
  // A smooth curve through [story position, value] pairs. It slows at each section, and never overshoots.
  const track = (q, keys) => {
    const n = keys.length
    if (q <= keys[0][0]) return keys[0][1]
    if (q >= keys[n - 1][0]) return keys[n - 1][1]
    let i = 1; while (q > keys[i][0]) i++
    const slope = (k) => (keys[k][1] - keys[k - 1][1]) / (keys[k][0] - keys[k - 1][0])
    const tan = (k) => { if (k === 0 || k === n - 1) return 0; const a = slope(k), b = slope(k + 1); return a * b <= 0 ? 0 : ((2 * a * b) / (a + b)) * (Number.isInteger(keys[k][0]) ? 0.3 : 1) }
    const [x0, y0] = keys[i - 1], [x1, y1] = keys[i], h = x1 - x0, t = (q - x0) / h, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * tan(i - 1) + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * tan(i)
  }
  // A fixed seed, so it's the same town every visit
  let seed = 11
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const merge = (geos) => {
    const pos = [], nor = []
    for (const g of geos) { const n = g.index ? g.toNonIndexed() : g; for (const v of n.attributes.position.array) pos.push(v); for (const v of n.attributes.normal.array) nor.push(v) }
    const out = new THREE.BufferGeometry()
    out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
    return out
  }
  const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
  const flat = (w, d, x, y, z, turn = 0) => new THREE.PlaneGeometry(w, d).rotateX(-PI / 2).rotateY(turn).translate(x, y, z)
  // Rounded rectangle from corner to corner, with a radius for each corner: near left, near right, far right, far left
  const rounded = (x0, y0, x1, y1, r) => {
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
  const outline = (hw, hh, r, n = 14) => {
    const out = []
    for (const [cx, cy, a] of [[hw - r, hh - r, 0], [r - hw, hh - r, 1], [r - hw, r - hh, 2], [hw - r, r - hh, 3]])
      for (let i = 0; i <= n; i++) { const t = ((a + i / n) * PI) / 2; out.push([cx + cos(t) * r, cy + sin(t) * r, cos(t), sin(t)]) }
    return out
  }
  // Runs an edge profile round an outline, front to back: the machined parts of the phone.
  // Each profile point is [inset, z, outward normal, forward normal, break after?]
  const sweep = (line, profile, capFront, capBack) => {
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
  const round = (z0, z1, r, n = 6) => { // front edge rounded by r, straight side, back edge rounded by r
    const p = []
    for (let i = 0; i <= n; i++) { const t = (i / n) * PI / 2; p.push([r - sin(t) * r, z0 - r + cos(t) * r, sin(t), cos(t)]) }
    for (let i = 0; i <= n; i++) { const t = (i / n) * PI / 2; p.push([r - cos(t) * r, z1 + r - sin(t) * r, cos(t), -sin(t)]) }
    return p
  }
  const lay = (shape, y, h) => (h ? new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 14 }) : new THREE.ShapeGeometry(shape, 20)).rotateX(-PI / 2).translate(0, y, 0)
  const sheet = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t }

  /* ---------- sizes: the glass is the ground, and the top of the screen is north (-z) ---------- */
  const SX = 7, SZ = 15, CORNER = 1.9 // half the screen's width and length
  const CAR = { x: -5.0, z: 3.56, turn: 0 }, SPOT = { x: 2.6, z: -8.4 }
  const bankS = (x) => -2.25 + 0.5 * sin(x * 0.42 + 0.5), bankN = (x) => -5.75 + 0.5 * sin(x * 0.4 + 1.1)

  /* ---------- materials: every town surface knows the alert area, and darkens softly near the ground ---------- */
  const paint = {}
  const u = { uArea: { value: new THREE.Vector3(CAR.x, CAR.z, 0) }, uDim: { value: 1 }, uLift: { value: 1 }, uPop: { value: 1 }, uPopN: { value: 0 }, uAo: { value: null }, uFlat: { value: 0 }, uTint: { value: 1 }, uDry: { value: 0 } }
  const town = (mat, { ground = false, north = false, wall = false, glass = false, pane = false, up = "" } = {}) => {
    mat.userData.plan = { value: new THREE.Color() } // its colour on the flat map
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, { uPlan: mat.userData.plan })
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;").replace("#include <project_vertex>", `#include <project_vertex>
        vec4 tp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
        tp = instanceMatrix * tp;
        #endif
        vT = (modelMatrix * tp).xyz;`)
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT; uniform vec3 uArea, uPlan; uniform float uDim, uLift, uPop, uPopN, uFlat, uTint, uDry; uniform sampler2D uAo;" + (!(up || glass) ? "" : `
        float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
        // Bricks, slates or slabs: x is the joint, y a small change of tone per piece. They melt away before they can shimmer
        vec2 courses(vec2 p, vec2 size, float joint, float stagger) {
          vec2 g = p / size, w = fwidth(g); g.x += mod(floor(g.y), 2.0) * stagger;
          vec2 f = fract(g), d = min(f, 1.0 - f) * size, e = max(w * size, 1e-4);
          float line = max(1.0 - smoothstep(joint, joint + e.x, d.x), 1.0 - smoothstep(joint, joint + e.y, d.y));
          return vec2(line, hash(floor(g)) - 0.5) * (1.0 - smoothstep(0.2, 0.5, max(w.x, w.y)));
        }`))
        .replace("#include <opaque_fragment>", `
          float away = distance(vT.xz, uArea.xy), inside = clamp((uArea.z - away) / max(fwidth(away), 1e-4) + 0.5, 0.0, 1.0);
          outgoingLight *= mix(mix(uDim, uLift, inside), 1.0, ${pane ? "smoothstep(0.4, 0.8, outgoingLight.r)" : "0.0"}); // a lit window keeps its light
          ${up ? `vec3 N = abs(normalize(cross(dFdx(vT), dFdy(vT)))); vec2 bit = vec2(0.0);
          ${{ brick: "if (N.y < 0.4) { bit = courses(vec2(N.x > N.z ? vT.z : vT.x, vT.y), vec2(0.135, 0.05), 0.003, 0.5); outgoingLight *= 1.0 - 0.13 * bit.x + 0.13 * bit.y; }",
            slate: "bit = courses(vec2(N.x > N.z ? vT.z : vT.x, vT.y * 1.35), vec2(0.13, 0.1), 0.004, 0.5); outgoingLight *= 1.0 - 0.34 * bit.x + 0.26 * bit.y;",
            paving: "bit = courses(vT.xz, vec2(0.34, 0.34), 0.004, 0.0); outgoingLight *= 1.0 - 0.14 * bit.x + 0.06 * bit.y;",
            // It has been raining. The road under the car stayed dry, and that shape is what's left
            road: `vec2 c = abs(vT.xz - uArea.xy) - vec2(0.62, 0.17); float off = length(max(c, 0.0)) + min(max(c.x, c.y), 0.0) - 0.16;
              outgoingLight *= 1.0 + 0.1 * (noise(vT.xz * 26.0) - 0.5) * (1.0 - smoothstep(0.2, 0.7, fwidth(vT.x) * 26.0));
              outgoingLight *= 1.0 + uDry * (1.0 - smoothstep(-0.035, 0.035, off + (noise(vT.xz * 9.0) - 0.5) * 0.04));` }[up]}` : ""}
          ${ground ? `outgoingLight *= 1.0 - 0.62 * ${north ? "uPopN" : "uPop"} * texture2D(uAo, vec2(vT.x / 14.0 + 0.5, 0.5 - vT.z / 30.0)).r;` : ""}
          ${wall ? "outgoingLight *= mix(1.0, mix(0.62, 1.0, smoothstep(0.0, 0.8, vT.y)), uPop);" : ""}
          ${glass ? `vec3 R = reflect(normalize(vT - cameraPosition), vec3(0.0, 1.0, 0.0)); // one long soft window light, sliding over the glass as you move
            float across = abs(R.x * 0.94 - R.z * 0.34 + 0.56) / max(R.y, 0.05);
            outgoingLight += 0.05 * smoothstep(0.16, 0.0, across);
            // Between the banks the glass is water, with a few still ripples
            float wet = step(-5.75 + 0.5 * sin(vT.x * 0.4 + 1.1), vT.z) * step(vT.z, -2.25 + 0.5 * sin(vT.x * 0.42 + 0.5)) * step(abs(vT.x), 7.0);
            float ripple = noise(vec2(vT.x * 0.8 + 3.0 * noise(vT.xz * vec2(0.5, 2.0)), vT.z * 12.0));
            outgoingLight += uPopN * wet * (0.01 + 0.03 * smoothstep(0.62, 1.0, ripple));` : ""}
          outgoingLight = mix(outgoingLight, uPlan * mix(1.0, uTint, inside), uFlat);
          #include <opaque_fragment>`)
    }
    mat.customProgramCacheKey = () => `town${ground}${north}${wall}${glass}${pane}${up}`
    return mat
  }
  const made = {} // parts that look the same share one material, which saves a phone a lot of work
  const std = (name, opts = {}, kind) => (made[name + JSON.stringify([opts, kind])] ??= mint(name, opts, kind))
  const mint = (name, opts, kind) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.92, ...opts }); (paint[name] ??= []).push(m); return kind ? town(m, kind) : m }
  const add = (geo, mat, { cast = false, receive = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false; parent.add(m); return m }
  const bank = { south: new THREE.Group(), north: new THREE.Group() }; scene.add(bank.south, bank.north) // the far bank rises out of the glass as one piece

  await pause()
  /* ---------- the ground, south and north of the river ---------- */
  const land = (north) => {
    const s = new THREE.Shape(), d = north ? 1 : -1, bank = north ? bankN : bankS, cy = d * (SZ - CORNER) // the shape's y is -z
    s.moveTo(-SX, -bank(-SX)); for (let i = 1; i <= 40; i++) { const x = -SX + (i / 40) * 2 * SX; s.lineTo(x, -bank(x)) }
    s.absarc(SX - CORNER, cy, CORNER, 0, (d * PI) / 2, d < 0); s.absarc(-SX + CORNER, cy, CORNER, (d * PI) / 2, d * PI, d < 0)
    s.closePath()
    return lay(s, 0.002, 0.07)
  }
  const G = 0.072, P = 0.13 // heights of the road and of the pavement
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
  add(merge(bay), std("bay", {}, {}), { parent: bank.south })
  for (const [side, parts] of Object.entries(ground)) for (const [name, list] of Object.entries(parts)) if (list.length) add(merge(list), std(name, {}, { ground: true, north: side === "north", up: { road: "road", slab: "paving" }[name] }), { parent: bank[side] })
  // The bridge
  add(box(1.5, 0.1, 4.9, 2.6, 0.12, -4.0), std("road", {}, {}), { parent: bank.north })
  add(merge([box(0.1, 0.26, 4.6, 1.9, 0.2, -4.0), box(0.1, 0.26, 4.6, 3.3, 0.2, -4.0)]), std("rail", {}, {}), { cast: true, parent: bank.north })

  await pause()
  /* ---------- homes ---------- */
  const PITCH = 1.04, WHITE = new THREE.Color("#fff"), homes = [] // { x, z, turn, kind }
  const plans = { south: [], north: [] }, plot = { terrace: [-0.52, 0.52, -0.79, 0.95], semi: [-1.37, 1.37, -0.84, 0.94], chapel: [-0.72, 1.18, -1.06, 1.06] }
  const row = (kind, n, x, z, dx, dz, turn) => {
    const [x0, x1, z0, z1] = plot[kind], gap = n > 1 ? 0.04 : 0
    for (let i = 0; i < n; i++) {
      homes.push({ kind, x: x + dx * i, z: z + dz * i, turn })
      plans[z < -5 ? "north" : "south"].push(lay(rounded(x0 + gap, -z1, x1 - gap, -z0, 0.07), P + 0.12).rotateY(turn).translate(x + dx * i, 0, z + dz * i)) // its plot on the map
    }
  }
  row("terrace", 5, -6.2, 1.72, PITCH, 0, 0); row("terrace", 3, -0.8, 1.72, PITCH, 0, 0); row("semi", 1, 5.4, 1.72, 0, 0, 0)
  row("terrace", 5, 4.72, 5.72, 0, PITCH, -PI / 2)
  row("terrace", 6, -4.55, 13.15, PITCH, 0, PI); row("semi", 1, 5.05, 13.2, 0, 0, PI)
  row("terrace", 8, -6.2, -8.55, PITCH, 0, PI); row("chapel", 1, 5.2, -8.2, 0, 0, PI)
  row("terrace", 6, -4.6, -12.75, PITCH, 0, 0); row("semi", 1, 5.05, -12.9, 0, 0, 0)
  for (const h of homes) { h.far = hypot(h.x - CAR.x, h.z - CAR.z); h.north = h.z < -5; h.tone = 0.84 + rnd() * 0.26; h.tall = 1.3 + rnd() * 0.08; h.when = rnd() }

  const DEEP = 0.7 // half a terrace's depth
  const gable = (w, d, y, rise, over = 0.07) => { const s = new THREE.Shape(), e = d / 2 + over; s.moveTo(-e, -0.05); s.lineTo(0, rise); s.lineTo(e, -0.05); s.lineTo(e - 0.02, -0.11); s.lineTo(0, rise - 0.08); s.lineTo(-e + 0.02, -0.11); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).rotateY(PI / 2).translate(-w / 2, y, 0) }
  const tri = (a, b, top, depth) => new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-a, b), new THREE.Vector2(a, b), new THREE.Vector2(0, top)]), { depth, bevelEnabled: false })
  const hip = (w, d, y, rise) => { // a roof that slopes on all four sides
    const a = w / 2, b = d / 2, r = a - b, p = [[-a, 0, b], [a, 0, b], [r, rise, 0], [-r, rise, 0], [a, 0, -b], [-a, 0, -b]], f = [0, 1, 2, 0, 2, 3, 1, 4, 2, 4, 5, 3, 4, 3, 2, 5, 0, 3]
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f.flatMap((i) => [p[i][0], p[i][1] + y, p[i][2]]), 3)); g.computeVertexNormals(); return g
  }
  const pot = (x, y, z) => new THREE.CylinderGeometry(0.035, 0.045, 0.12, 10).translate(x, y, z)
  // Each kind: walls, roof, pale trim, doors, and windows as [x, y, z, width, height, turn]
  const kinds = {
    terrace: () => ({
      walls: [box(1.04, 1.25, 1.4, 0, 0.625, 0), tri(0.7, -0.12, 0.55, 1.036).rotateY(PI / 2).translate(-0.518, 1.25, 0), box(0.5, 0.62, 0.15, -0.24, 0.31, DEEP + 0.07), box(0.17, 0.5, 0.34, 0.435, 1.75, 0.12)],
      roof: [gable(1.04, 1.4, 1.25, 0.62), box(0.54, 0.05, 0.2, -0.24, 0.645, DEEP + 0.09)],
      trim: [box(0.36, 0.08, 0.07, 0.27, 0.02, DEEP + 0.05), box(0.34, 0.05, 0.12, 0.27, 0.63, DEEP + 0.05), pot(0.435, 2.06, 0.03), pot(0.435, 2.06, 0.21), box(0.21, 0.04, 0.38, 0.435, 1.99, 0.12)],
      doors: [box(0.24, 0.52, 0.03, 0.27, 0.32, DEEP)],
      wins: [[-0.24, 0.94, DEEP, 0.31, 0.4, 0], [0.27, 0.94, DEEP, 0.31, 0.4, 0], [-0.24, 0.4, DEEP + 0.145, 0.38, 0.36, 0], [-0.25, 0.94, -DEEP, 0.29, 0.36, PI], [0.26, 0.94, -DEEP, 0.29, 0.36, PI], [-0.2, 0.42, -DEEP, 0.42, 0.36, PI]],
    }),
    semi: () => ({
      walls: [box(2.5, 1.32, 1.44, 0, 0.66, 0), ...[-1, 1].map((s) => box(0.6, 0.66, 0.16, s * 0.86, 0.33, 0.8)), box(0.36, 0.44, 0.3, 0, 1.92, 0)],
      roof: [hip(2.7, 1.64, 1.3, 0.66), ...[-1, 1].map((s) => box(0.66, 0.05, 0.22, s * 0.86, 0.68, 0.82))],
      trim: [...[-1, 1].flatMap((s) => [box(0.32, 0.05, 0.14, s * 0.3, 0.66, 0.77), box(0.34, 0.08, 0.1, s * 0.3, 0.02, 0.77), pot(s * 0.09, 2.2, 0)]), box(2.56, 0.05, 1.5, 0, 1.3, 0)],
      doors: [-1, 1].map((s) => box(0.25, 0.54, 0.03, s * 0.3, 0.33, 0.72)),
      wins: [-1, 1].flatMap((s) => [[s * 0.86, 1.0, 0.72, 0.42, 0.4, 0], [s * 0.3, 1.0, 0.72, 0.29, 0.4, 0], [s * 0.86, 0.41, 0.88, 0.48, 0.36, 0], [s * 0.8, 1.0, -0.72, 0.36, 0.34, PI], [s * 0.3, 1.0, -0.72, 0.24, 0.34, PI], [s * 0.7, 0.44, -0.72, 0.5, 0.36, PI]]),
    }),
    chapel: () => ({
      walls: [box(1.3, 1.1, 2, 0, 0.55, 0), tri(0.65, 0, 0.8, 1.98).translate(0, 1.1, -0.99), box(0.62, 2.1, 0.62, 0.85, 1.05, 0.7)],
      roof: [gable(2.04, 1.3, 1.1, 0.88).rotateY(PI / 2), new THREE.ConeGeometry(0.47, 1.15, 4, 1, false, PI / 4).translate(0.85, 2.67, 0.7)], trim: [box(0.68, 0.06, 0.68, 0.85, 2.1, 0.7)], doors: [box(0.34, 0.6, 0.03, 0, 0.33, 1)],
      wins: [[0, 1.12, 1.0, 0.26, 0.42, 0], [0.85, 1.7, 1.02, 0.18, 0.3, 0], ...[-0.6, 0, 0.6].map((z) => [-0.65, 0.6, z, 0.2, 0.52, -PI / 2]), [0.65, 0.6, -0.6, 0.2, 0.52, PI / 2], [0.65, 0.6, 0, 0.2, 0.52, PI / 2]],
    }),
  }
  const sets = [], panes = []
  const castOnly = [0, 1].map(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }))
  const many = (geo, mat, n, { cast = true, parent = bank.south, toned = false } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, n); m.customDepthMaterial = castOnly[+toned]; m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m)
    return m
  }
  const tint = new THREE.Color(), T4 = THREE.Matrix4
  for (const north of [false, true]) for (const [kind, build] of Object.entries(kinds)) {
    const list = homes.filter((h) => h.kind === kind && h.north === north)
    if (!list.length) continue
    const k = build(), opt = { north, wall: true }, parent = bank[north ? "north" : "south"]
    const frames = k.wins.flatMap(([x, y, z, w, h, t]) => [box(w + 0.07, h + 0.07, 0.03, 0, 0, 0.005), box(w + 0.13, 0.04, 0.08, 0, -h / 2 - 0.045, 0.02), box(0.018, h, 0.012, 0, 0, 0.028), box(w, 0.018, 0.012, 0, 0.02, 0.028)].map((g) => g.rotateY(t).translate(x, y, z)))
    const meshes = [many(merge(k.walls), std("wall", {}, { ...opt, up: "brick" }), list.length, { parent, toned: true }), many(merge(k.roof), std("roof", {}, { ...opt, up: "slate" }), list.length, { parent, toned: true }), many(merge([...k.trim, ...frames]), std("trim", {}, opt), list.length, { parent, cast: !north }), many(merge(k.doors), std("door", { roughness: 0.5 }, opt), list.length, { parent, cast: false })]
    list.forEach((h, i) => {
      meshes[0].setColorAt(i, tint.setScalar(h.tone)); meshes[1].setColorAt(i, tint.setScalar(0.86 + h.when * 0.3))
      for (const [x, y, z, w, hh, t] of k.wins) panes.push({ home: h, at: new T4().makeRotationY(t).setPosition(x + sin(t) * 0.022, y, z + cos(t) * 0.022).multiply(new T4().makeScale(w, hh, 1)), pick: rnd(), front: abs(t) < 3, size: [w, y, x, z] })
    })
    sets.push({ list, meshes })
  }
  // Lights in just over half the homes, so "a few windows" is what you see
  for (const h of homes) {
    const mine = panes.filter((p) => p.home === h), n = h.when < 0.85 ? 1 + (h.when < 0.45) : 0
    for (const side of [true, false]) mine.filter((p) => p.front === side).sort((a, b) => a.pick - b.pick).slice(0, n && n + (side && h.z === 1.72)).forEach((p) => { p.lit = true })
    for (const p of mine) p.early = p.lit && p.pick < 0.2
  }
  const glassSets = [false, true].map((north) => { const list = panes.filter((p) => p.home.north === north); return { list, mesh: many(new THREE.PlaneGeometry(1, 1), town(new THREE.MeshBasicMaterial({ toneMapped: false }), { north, pane: true }), list.length, { cast: false, parent: bank[north ? "north" : "south"] }) } })
  const planMats = Object.entries(plans).map(([side, list]) => add(merge(list), std("plan", { transparent: true, depthWrite: false }, {}), { parent: bank[side] }).material)
  // The river's own shade on the map
  const water = add(lay(rounded(-SX, -SZ, SX, SZ, CORNER), 0.012), town(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })), { receive: false, parent: bank.south })

  // Light from each lit front window falls softly on the pavement, and stops at the kerb
  const spills = homes.filter((h) => h.far < 11.6 && hypot(h.x + sin(h.turn) * 1.1 - CAR.x, h.z + cos(h.turn) * 1.1 - CAR.z) > 1.5).map((h) => panes.filter((p) => p.home === h && p.lit && p.front).sort((a, b) => a.size[1] - b.size[1])[0]).filter(Boolean)
  const pool = sheet(128, 128, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.shadowColor = "#fff"; g.shadowBlur = 16; g.shadowOffsetX = 999
    g.beginPath(); g.moveTo(w * 0.34 - 999, -30); g.lineTo(w * 0.2 - 999, h); g.lineTo(w * 0.8 - 999, h); g.lineTo(w * 0.66 - 999, -30); g.fill(); g.shadowColor = "transparent"
    const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(0.9, "#000"); g.fillStyle = f; g.fillRect(0, 0, w, h)
  })
  const spill = many(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), spills.length, { cast: false }); spill.receiveShadow = false; spill.renderOrder = 2
  for (const p of spills) { const z0 = p.size[3] + (p.size[1] < 0.8 ? 0.02 : 0.2); p.pool = new T4().makeScale(p.size[0] * 2.6, 1, (1.9 - z0) * (0.85 + p.pick * 0.3)).setPosition(p.size[2], 0.014, z0) }

  await pause()
  /* ---------- trees, garden walls, lamps ---------- */
  const trees = [[-0.2, 5.95, 0.95], [0.75, 6.6, 0.75], [1.1, 9.2, 1.05], [-0.9, 9.6, 0.7], [-2.7, 9.55, 1.0], [-3.9, 9.8, 0.72], [-5.6, 9.2, 1.15], [-6.45, 9.75, 0.8], [-6.5, 8.35, 0.75], [-3.3, 6.35, 0.7],
    [-6.2, -0.1, 0.8], [-4.6, 0.25, 0.6], [-3.2, -0.15, 0.85], [-1.4, 0.1, 0.7], [0.3, -0.1, 0.9], [1.2, 0.5, 0.6], [4.1, -0.1, 0.8], [6.3, 0.1, 0.9], [6.45, 5.9, 0.85], [6.55, 7.5, 1.05], [6.5, 9.4, 0.8], [-1.5, 14.45, 0.6], [0.9, 14.4, 0.7],
    [-6, -7.15, 0.75], [-3.7, -7.2, 0.6], [-1.6, -7.15, 0.8], [0.7, -7.2, 0.65], [6.4, -9.1, 0.7], [6.4, -7.3, 0.85], [4, -9.2, 0.6], [-3.6, -14.3, 0.7], [-1, -14.25, 0.8], [1, -14.3, 0.6]].map(([x, z, s]) => ({ x, z, s, far: hypot(x - CAR.x, z - CAR.z), north: z < -5, front: z > 5.5 && x < -1 }))
  for (const side of ["south", "north"]) planMats.push(add(merge(trees.filter((t) => t.north === (side === "north")).map((t) => new THREE.CircleGeometry(0.42 * t.s, 28).rotateX(-PI / 2).translate(t.x, P + 0.1, t.z))), std("planTree", { transparent: true, depthWrite: false }, {}), { parent: bank[side] }).material) // round trees on the map
  const ball = (r, x, y, z) => new THREE.IcosahedronGeometry(r, 3).translate(x, y, z)
  const crown = merge([ball(0.42, 0, 0.92, 0), ball(0.3, 0.24, 0.72, 0.12), ball(0.29, -0.22, 0.74, 0.1), ball(0.27, 0.02, 0.76, -0.26)]), trunk = new THREE.CylinderGeometry(0.04, 0.06, 0.6, 8).translate(0, 0.3, 0)
  const woods = [false, true].map((north) => { const list = trees.filter((t) => t.north === north), at = { parent: bank[north ? "north" : "south"] }; return { list, meshes: [many(crown, std("leaf", {}, { north, wall: true }), list.length, at), many(trunk, std("trunk", {}, { north }), list.length, at)] } })
  // Low walls in front of the homes with a gap at each door, and street lamps
  const fences = [false, true].map((north) => {
    const f = new THREE.Group(); f.position.y = P; bank[north ? "north" : "south"].add(f)
    add(merge(homes.filter((h) => h.north === north && h.kind === "terrace").flatMap((h) => [box(0.72, 0.13, 0.05, -0.16, 0.065, 1.04), box(0.05, 0.13, 0.3, -0.5, 0.065, 0.9), box(0.07, 0.17, 0.07, 0.17, 0.085, 1.04), box(0.07, 0.17, 0.07, 0.4, 0.085, 1.04), box(0.13, 0.13, 0.05, 0.45, 0.065, 1.04)].map((b) => b.rotateY(h.turn).translate(h.x, 0, h.z)))), std("fence", {}, { north }), { cast: true, parent: f })
    // [x, z, which way its arm reaches]
    const posts = north ? [[-2.4, -9.95, -1], [1.0, -11.25, 1], [3.55, -9.95, -1]] : [[-2.55, 2.85, 1], [1.65, 2.85, 1], [0.2, 5.25, -1], [-3.8, 11.85, -1], [0.6, 11.85, -1]]
    add(merge(posts.flatMap(([x, z, s]) => [new THREE.CylinderGeometry(0.018, 0.026, 1.5, 8).translate(x, 0.75, z), box(0.04, 0.03, 0.34, x, 1.5, z + s * 0.15)])), std("post", {}, { north }), { cast: true, parent: f })
    add(merge(posts.map(([x, z, s]) => box(0.07, 0.03, 0.18, x, 1.475, z + s * 0.24))), std("lamp", {}, { north }), { parent: f })
    return f
  })

  // Soft darkness on the ground around everything that stands on it
  u.uAo.value = sheet(512, 1096, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h); const k = w / 14
    const blot = (x, z, bw, bd, blur, a) => { g.shadowColor = `rgba(255,255,255,${a})`; g.shadowBlur = blur * k; g.shadowOffsetX = 5000; g.fillStyle = "#fff"; g.fillRect(w / 2 + (x - bw / 2) * k - 5000, h / 2 + (z - bd / 2) * k, bw * k, bd * k) }
    const foot = { terrace: [1.05, 1.5], semi: [2.5, 1.5], chapel: [1.5, 2.1] }
    for (const h of homes) { const [a, b] = foot[h.kind], side = abs(sin(h.turn)) > 0.5; for (const [blur, o] of [[1.3, 0.55], [0.4, 0.7]]) blot(h.x, h.z, side ? b : a, side ? a : b, blur, o) }
    for (const t of trees) blot(t.x, t.z, 0.35 * t.s, 0.35 * t.s, 0.8, 0.8)
  })
  u.uAo.value.colorSpace = THREE.NoColorSpace

  await pause()
  /* ---------- the car: white, no badge, blank plates. One smooth body in metres, nose towards +x, with its glass, lines and lamps drawn on ---------- */
  const car = new THREE.Group(); car.position.set(CAR.x, G, CAR.z); car.rotation.y = CAR.turn; car.scale.setScalar(0.42); scene.add(car)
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
  const carGeo = (() => {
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
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); return g
  })()
  // Decals: left half is the side view, right half holds the view from above, the front and the back
  const decal = sheet(4096, 1024, (g) => {
    const path = (list, close = true) => { g.beginPath(); list.forEach((p, i) => (p.length === 2 ? g[i ? "lineTo" : "moveTo"](...p) : p.length === 4 ? g.quadraticCurveTo(...p) : g.bezierCurveTo(...p))); if (close) g.closePath() }
    g.fillStyle = "#fff"; g.fillRect(0, 0, 4096, 1024)
    const black = "#060606", line = "#4c4c4c"
    g.save(); g.scale(2048 / 4.4, 1024 / -1.6); g.translate(2.2, -1.6); g.lineJoin = g.lineCap = "round" // side: x from -2.2 to 2.2, y from 0 to 1.6
    g.fillStyle = "#1b1b1b"; g.fillRect(-1.0, 0, 2.0, 0.3); g.fillRect(-2.2, 0, 0.6, 0.34); g.fillRect(1.6, 0, 0.6, 0.32)
    g.fillStyle = black; for (const x of [-1.3, 1.3]) { g.beginPath(); g.arc(x, 0.34, 0.405, 0, 7); g.fill(); g.fillRect(x - 0.405, 0, 0.81, 0.34) }
    path([[0.93, 0.975], [0.6, 1.2, 0.28, 1.325], [-0.1, 1.41, -0.5, 1.405], [-1.05, 1.395, -1.36, 1.3], [-1.58, 1.18, -1.66, 1.04], [-1.5, 0.99], [0.0, 0.955]]); g.fill()
    g.strokeStyle = "#2c2c2c"; g.lineWidth = 0.035; path([[-0.33, 0.97], [-0.355, 1.385]], false); g.stroke(); path([[-1.24, 1.0], [-1.31, 1.285]], false); g.stroke()
    g.strokeStyle = line; g.lineWidth = 0.011
    path([[0.8, 0.96], [0.83, 0.62, 0.78, 0.32], [-0.33, 0.3], [-0.33, 0.96]], false); g.stroke()
    path([[-0.33, 0.3], [-0.86, 0.31], [-0.95, 0.62, -1.24, 0.78], [-1.27, 0.96]], false); g.stroke()
    g.strokeStyle = "#8d8d8d"; g.lineWidth = 0.028; for (const x of [-0.18, -1.07]) { path([[x, 0.845], [x + 0.2, 0.845]], false); g.stroke() }
    g.fillStyle = "#1a1a1a"; path([[2.2, 0.74], [2.02, 0.75], [1.62, 0.8], [1.72, 0.7], [2.2, 0.62]]); g.fill()
    path([[-2.2, 0.98], [-1.86, 0.98], [-1.76, 0.9], [-2.2, 0.82]]); g.fill()
    g.fillStyle = "#fdfdfd"; path([[2.2, 0.725], [2.02, 0.735], [1.76, 0.77], [1.8, 0.745], [2.2, 0.69]]); g.fill()
    g.restore()
    g.save(); g.translate(2048, 0); g.scale(1024 / 4.4, 1024 / 2); g.translate(2.2, 1) // above: x along, z from -1 to 1
    g.fillStyle = black
    path([[1.0, -0.69], [1.1, 0, 1.0, 0.69], [0.36, 0.555], [0.42, 0, 0.36, -0.555]]); g.fill()
    path([[-1.83, -0.62], [-1.9, 0, -1.83, 0.62], [-1.47, 0.53], [-1.45, 0, -1.47, -0.53]]); g.fill()
    g.restore()
    for (const back of [0, 1]) { // front and back: z from -1 to 1, y from 0 to 1.6
      g.save(); g.translate(3072 + 512 * back, 1024); g.scale(256, -640); g.translate(1, 0)
      g.fillStyle = "#1b1b1b"; g.fillRect(-1, 0, 2, back ? 0.34 : 0.32)
      g.fillStyle = "#141414"
      if (back) { for (const s of [-1, 1]) { path([[s, 0.98], [s * 0.42, 0.93], [s * 0.42, 0.88], [s, 0.82]]); g.fill() } path([[-0.42, 0.92], [0.42, 0.92], [0.42, 0.89], [-0.42, 0.89]]); g.fill() }
      else { path([[-0.6, 0.5], [0.6, 0.5], [0.52, 0.36], [-0.52, 0.36]]); g.fill(); for (const s of [-1, 1]) { path([[s, 0.75], [s * 0.45, 0.69], [s * 0.5, 0.63], [s, 0.62]]); g.fill() } }
      g.fillStyle = "#fdfdfd"; if (!back) for (const s of [-1, 1]) { path([[s, 0.725], [s * 0.55, 0.68], [s * 0.58, 0.66], [s, 0.69]]); g.fill() }
      const y = back ? 0.62 : 0.47; g.fillStyle = "#4a4a4a"; g.fillRect(-0.275, y - 0.065, 0.55, 0.13); g.fillStyle = "#f4f4f4"; g.fillRect(-0.262, y - 0.055, 0.524, 0.11) // blank plate
      g.restore()
    }
  })
  const uGone = { value: 0 }
  const wipe = "float here = smoothstep(uGone * 4.9 - 2.75, uGone * 4.9 - 2.15, vCar.x);" // it goes from tail to nose, and its shadow with it
  const vary = (s) => {
    Object.assign(s.uniforms, { uGone, uDecal: { value: decal } })
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCar, vCarN;").replace("#include <project_vertex>", "#include <project_vertex>\nvCar = position; vCarN = normal;")
  }
  const shade = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  shade.onBeforeCompile = (s) => {
    vary(s)
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCar; uniform float uGone;").replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${wipe}\nif (here < 0.5) discard;`)
  }
  const wheelAt = (g) => [-1.3, 1.3].flatMap((x) => [-1, 1].map((s) => g.clone().rotateY(s < 0 ? PI : 0).translate(x, 0.335, s * 0.905)))
  const spokes = new THREE.Shape(); spokes.absarc(0, 0, 0.225, 0, PI * 2)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5, p = new THREE.Path(), at = (r, t) => [cos(a + t) * r, sin(a + t) * r]
    p.moveTo(...at(0.075, 0.5)); p.lineTo(...at(0.192, 0.17)); p.absarc(0, 0, 0.192, a + 0.17, a + 1.087, false); p.lineTo(...at(0.075, 0.757)); spokes.holes.push(p)
  }
  const tyre = new THREE.LatheGeometry([[0.2, -0.2], [0.31, -0.2], [0.335, -0.17], [0.335, 0], [0.322, 0.022], [0.235, 0.028], [0.225, 0.015]].map((p) => new THREE.Vector2(...p)), 56).rotateX(PI / 2)
  for (const [geo, name, opts, decals] of [
    [carGeo, "car", { roughness: 0.3 }, true],
    [merge([...wheelAt(tyre), ...wheelAt(new THREE.CircleGeometry(0.225, 40).translate(0, 0, -0.03)), box(3.6, 0.2, 1.3, 0, 0.27, 0)]), "tyre", { roughness: 0.8, side: THREE.DoubleSide }],
    [merge(wheelAt(new THREE.ExtrudeGeometry(spokes, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -0.005))), "rim", { roughness: 0.35, metalness: 0.6 }],
    [merge([-1, 1].map((s) => sweep(outline(0.1, 0.062, 0.05, 8), round(0.05, -0.05, 0.04, 5), true, true).rotateY(PI / 2).translate(0.74, 0.985, s * 0.985))), "car", { roughness: 0.35 }],
  ]) {
    const mat = std(name, { transparent: true, ...opts })
    mat.customProgramCacheKey = () => `car${!!decals}`
    mat.onBeforeCompile = (s) => {
      vary(s)
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCar, vCarN; uniform float uGone; uniform sampler2D uDecal;")
        .replace("#include <color_fragment>", `#include <color_fragment>\n${wipe}\ndiffuseColor.a *= here; float gloss = 0.0;` + (decals ? `
          vec3 an = abs(normalize(vCarN)); vec2 at;
          if (an.x > 0.62 && vCar.y < 1.0) at = vec2((vCar.x > 0.0 ? 0.75 : 0.875) + (vCar.z * 0.5 + 0.5) * 0.125, vCar.y / 1.6);
          else if (an.z > 0.52) at = vec2((vCar.x + 2.2) / 8.8, vCar.y / 1.6);
          else at = vec2(0.5 + (vCar.x + 2.2) / 17.6, 0.5 - vCar.z * 0.5);
          vec3 ink = textureGrad(uDecal, at, vec2(dFdx(vCar.x), dFdx(vCar.y)) * vec2(0.114, 0.6), vec2(dFdy(vCar.x), dFdy(vCar.y)) * vec2(0.114, 0.6)).rgb;
          diffuseColor.rgb *= ink; gloss = 1.0 - smoothstep(0.0, 0.02, ink.r);` : ""))
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.06, gloss);")
    }
    // Depth first, then colour, so it goes as one solid thing
    const pre = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); pre.renderOrder = 1
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; m.castShadow = true; m.receiveShadow = !decals; m.customDepthMaterial = shade
    car.add(pre, m)
  }
  // A soft pool of shade right under the car
  const blob = (w, h, r, blur) => sheet(w, h, (g) => { g.shadowColor = "#000"; g.shadowBlur = blur; g.shadowOffsetX = 5000; g.beginPath(); g.roundRect(blur - 5000, blur, w - 2 * blur, h - 2 * blur, r); g.fill() })
  const under = add(new THREE.PlaneGeometry(5.2, 3).rotateX(-PI / 2).translate(0, 0.03, 0), new THREE.MeshBasicMaterial({ map: blob(260, 150, 30, 34), transparent: true, depthWrite: false }), { receive: false, parent: car })

  await pause()
  /* ---------- the phone ---------- */
  const THICK = 1.5, EDGE = SX + 0.44
  // The frame: a flat lip round the glass, a bright cut edge, then a softly rounded side
  const rim = [[0.25, 0.045, 0, 1], [0.17, 0.045, 0, 1, true], [0.17, 0.045, 0.7, 0.7], [0.13, 0.005, 0.7, 0.7, true], ...round(0.005, -THICK, 0.3, 10).map(([i, ...p], k) => [k < 11 ? i * 0.43 : i, ...p])]
  add(sweep(outline(EDGE, SZ + 0.44, 2.34, 28), rim).rotateX(-PI / 2), std("metal", { roughness: 0.24, metalness: 1 }))
  add(lay(rounded(-SX - 0.14, -SZ - 0.14, SX + 0.14, SZ + 0.14, 2.04), -THICK, 0.02), std("back", { roughness: 0.35 }))
  const key = (len, z) => sweep(outline(len / 2, 0.21, 0.2, 8), round(0.09, -0.1, 0.06, 4), true).rotateY(PI / 2).translate(EDGE, -0.72, z)
  add(merge([key(2.5, -5), key(1.5, -1.8)]), std("metal", { roughness: 0.24, metalness: 1 }))
  add(merge([[EDGE, 11], [-EDGE, 11], [EDGE, -11], [-EDGE, -11]].map(([x, z]) => box(0.02, THICK - 0.84, 0.16, x, -0.72, z))), std("band", { roughness: 0.6 })) // antenna breaks
  add(lay(rounded(-SX - 0.26, -SZ - 0.26, SX + 0.26, SZ + 0.26, 2.12), 0), std("glass", { roughness: 0.5 }, { glass: true }), { receive: false })
  const hole = add(new THREE.CircleGeometry(0.27, 32).rotateX(-PI / 2).translate(0, 0, -SZ + 0.85), new THREE.MeshBasicMaterial({ color: 0 }), { receive: false })
  // Its back: the mark and two lenses
  const logo = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s / 640, s / 640); g.translate(-205, -173); g.fillStyle = "#fff"; for (const r of [[237, 218, 550, 166], [429, 218, 166, 550]]) { g.beginPath(); g.roundRect(...r, 83); g.fill() } g.beginPath(); g.arc(736, 691, 77, 0, 7); g.fill(); g.restore() }
  const show = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }))
  const mark = show(3.2, 3.2, sheet(256, 256, (g) => logo(g, 0, 0, 256))); mark.rotation.z = PI; mark.position.set(0, -THICK - 0.02, -4); scene.add(mark)
  const eyes = add(merge([0, 3].map((z) => new THREE.CylinderGeometry(1.05, 1.05, 0.35, 44).translate(4.6, -THICK - 0.15, -12.4 + z))), std("lens", { roughness: 0.15 }))
  // Its soft shadow on the table. It dies away before the picture's lower edge, so that edge never shows
  const table = add(new THREE.PlaneGeometry(23, 39).rotateX(-PI / 2).translate(1.1, -THICK - 0.5, 0.7), new THREE.MeshBasicMaterial({ map: blob(416, 672, 40, 70), transparent: true, depthWrite: false }), { receive: false })
  const uBase = { value: new THREE.Vector2() } // where that edge is, and how far above it the shadow is full
  table.material.onBeforeCompile = (s) => { s.uniforms.uBase = uBase; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec2 uBase;").replace("#include <opaque_fragment>", "diffuseColor.a *= smoothstep(uBase.x, uBase.x + uBase.y, gl_FragCoord.y);\n#include <opaque_fragment>") }

  await pause()
  /* ---------- the lock screen: the time and the alert stand up off the glass to face you ---------- */
  const TILT = 0.4
  const clock = show(8, 2.88, sheet(1000, 360, (g, w) => { g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `600 370px ${F}`; g.letterSpacing = "-10px"; g.fillText("22:06", w / 2, 310) }))
  clock.renderOrder = 3; clock.rotation.x = TILT; clock.position.set(0, 0.03 + sin(TILT) * 1.1, -11.5); scene.add(clock)
  const NW = 11.9, NH = 4.9
  const cardFace = sheet(1190, 490, (g, w, h) => {
    g.beginPath(); g.roundRect(0, 0, w, h, 62); g.fillStyle = "#f7f7f7"; g.fill()
    g.beginPath(); g.roundRect(58, 46, 78, 78, 18); g.fillStyle = "#151515"; g.fill(); logo(g, 76, 64, 42)
    g.textAlign = "left"; g.fillStyle = "#3a3a3a"; g.font = `600 48px ${F}`; g.fillText("TrackItDown", 160, 102)
    g.textAlign = "right"; g.fillStyle = "#5f5f5f"; g.font = `400 48px ${F}`; g.fillText("now", w - 60, 102)
    g.textAlign = "left"; g.fillStyle = "#151515"; g.font = `700 97px ${F}`; g.letterSpacing = "-2.5px"; g.fillText("Car stolen in your area.", 56, 240)
    g.font = `500 69px ${F}`; g.letterSpacing = "-1px"; g.fillText("It’s white. Don’t approach it.", 58, 340)
    g.fillStyle = "#3a3a3a"; g.font = `400 62px ${F}`; g.letterSpacing = "0px"; g.fillText("Example alert", 58, 440)
  })
  const card = new THREE.Group(); card.rotation.x = TILT - PI / 2; scene.add(card)
  card.add(
    new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(-NW / 2, 0, NW / 2, NH, 0.62), { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, -0.18), new THREE.MeshStandardMaterial({ color: "#cfcfcf", roughness: 0.6 })),
    Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(NW, NH).translate(0, NH / 2, 0.005), new THREE.MeshBasicMaterial({ map: cardFace, transparent: true, toneMapped: false })), { renderOrder: 4 }),
  )

  await pause()
  /* ---------- the alert area's edge, drawn on the ground ---------- */
  const line = (depthFunc) => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthFunc, toneMapped: false, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => { // trimmed to the screen
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vT;").replace("#include <project_vertex>", "#include <project_vertex>\nvT = (modelMatrix * vec4(transformed, 1.0)).xz;")
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vT;").replace("#include <clipping_planes_fragment>", `vec2 e = abs(vT) - vec2(${SX}.0, ${SZ}.0) + ${CORNER}; if (length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) > ${CORNER}) discard;`)
    }
    return m
  }
  const ringPos = new Float32Array(257 * 6), ringIdx = [], ringGeo = new THREE.BufferGeometry()
  for (let i = 0; i < 256; i++) ringIdx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  ringGeo.setAttribute("position", new THREE.BufferAttribute(ringPos, 3)); ringGeo.setIndex(ringIdx)
  const ring = add(ringGeo, line(THREE.LessEqualDepth), { receive: false }), hidden = add(ringGeo, line(THREE.GreaterDepth), { receive: false }) // the second shows faintly through the houses, so the circle is always whole
  ring.renderOrder = hidden.renderOrder = 5
  const setRing = (r, w) => { for (let i = 0; i <= 256; i++) { const a = (i / 128) * PI; ringPos.set([cos(a) * r, 0, sin(a) * r, cos(a) * (r + w), 0, sin(a) * (r + w)], i * 6) } ringGeo.attributes.position.needsUpdate = true }

  await pause()
  /* ---------- light: a low evening sun, and a small studio for the glass, metal and paint to reflect ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1), sun = new THREE.DirectionalLight(0xffffff, 2)
  renderer.shadowMap.autoUpdate = false; sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2.2
  scene.add(hemi, sun, sun.target)
  const studio = new THREE.Scene()
  studio.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x3a3a3a, side: THREE.BackSide })))
  for (const [w, h, d, x, y, z, b] of [[16, 0.4, 9, -4, 18, -8, 5], [0.4, 18, 22, -19, 5, 4, 4], [0.4, 7, 26, 19, 1, -2, 2.6], [14, 5, 0.4, 6, 1, 19, 2.4], [26, 7, 0.4, 0, 9, -19, 2.2], [40, 0.4, 40, 0, -19, 0, 0.12]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(b, b, b) })); m.position.set(x, y, z); studio.add(m) }
  const polish = () => { // again if the graphics chip ever drops the scene
    const pmrem = new THREE.PMREMGenerator(renderer), shine = pmrem.fromScene(studio, 0.015, 0.1, 100).texture; pmrem.dispose()
    for (const n of ["metal", "back", "car", "rim", "lens"]) for (const m of paint[n]) m.envMap = shine
  }
  polish()

  await pause()
  /* ---------- lens: a shallow focus, like a photograph of a small model ---------- */
  const film = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) })
  const lens = { tC: { value: film.texture }, tD: { value: film.depthTexture }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 100 }, focus: { value: 10 }, open: { value: 0 }, most: { value: 12 } }
  const lensMat = new THREE.ShaderMaterial({
    uniforms: lens,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform sampler2D tC, tD; uniform vec2 px; uniform float near, far, focus, open, most;
      float depthAt(vec2 v) { float d = texture2D(tD, v).x; return near * far / (far - d * (far - near)); }
      float blurAt(float z) { return min(abs(z - focus) / z * open, most); }
      void main() {
        vec4 c = texture2D(tC, vUv);
        float z0 = depthAt(vUv), b0 = blurAt(z0), wide = c.a > 0.0 ? b0 : 0.0;
        if (open > 0.2) for (int i = 0; i < 8; i++) { // a quick look round: most of the picture is sharp or empty, and needs no more work
          float a = float(i) * 0.7854; vec2 v = vUv + vec2(cos(a), sin(a)) * px * most * (i % 2 == 0 ? 0.95 : 0.5);
          if (texture2D(tC, v).a > 0.0) wide = max(wide, blurAt(depthAt(v)));
        }
        if (wide > 0.7) {
          float n = 1.0, r = 1.4, reach = min(most, wide * 1.3 + 1.0);
          for (int i = 0; i < 90; i++) {
            if (r >= reach) break;
            float a = float(i) * 2.39996323; vec2 v = vUv + vec2(cos(a), sin(a)) * px * r;
            vec4 s = texture2D(tC, v); float z = depthAt(v), b = blurAt(z);
            if (z > z0) b = min(b, b0 * 2.0);
            c += mix(c / n, s, smoothstep(r - 0.5, r + 0.5, b)); n += 1.0; r += 1.6 / r;
          }
          c /= n;
        }
        vec3 k = c.a > 0.0 ? clamp(c.rgb / c.a, 0.0, 1.0) : vec3(0.0);
        k = mix(k * 12.92, 1.055 * pow(k, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, k));
        gl_FragColor = vec4(k * c.a, c.a);
      }`,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false,
  })
  await pause()
  /* ---------- map pins: always face you, always the same size on screen, drawn last. Buildings hide the stem and the dot, never the label ---------- */
  const pins = new THREE.Scene(), LABEL = 39
  let reshade = false, tick = 0
  const sprite = (map, w, h, cy, order, hides) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.center.set(0.5, cy); s.renderOrder = order; s.userData = { w, h }; pins.add(s)
    if (hides) s.material.onBeforeCompile = (k) => {
      Object.assign(k.uniforms, { tD: lens.tD, px: lens.px, near: lens.near, far: lens.far })
      k.vertexShader = k.vertexShader.replace("#include <common>", "#include <common>\nvarying float vZ;").replace("#include <fog_vertex>", "vZ = -mvPosition.z;")
      k.fragmentShader = k.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZ; uniform sampler2D tD; uniform vec2 px; uniform float near, far;")
        .replace("#include <clipping_planes_fragment>", "float d = texture2D(tD, gl_FragCoord.xy * px).x; if (near * far / (far - d * (far - near)) < vZ - 0.4) discard;")
    }
    return s
  }
  const pin = (text, fill, ink, line) => {
    const g0 = document.createElement("canvas").getContext("2d"); g0.font = `600 16px ${F}`
    const w = Math.ceil(g0.measureText(text).width) + 34, k = 3
    const label = sheet(w * k, LABEL * k, (g) => {
      g.scale(k, k); g.beginPath(); g.roundRect(1.5, 1.5, w - 3, 36, 7); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke()
      g.fillStyle = ink; g.font = `600 16px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, 20)
    })
    const stem = sheet(24, 8, (g) => { g.fillStyle = line; g.fillRect(4, 0, 16, 8); g.fillStyle = fill; g.fillRect(8, 0, 8, 8) })
    const dot = sheet(54, 54, (g) => { for (const [c, r] of [[line, 23], [fill, 17]]) { g.fillStyle = c; g.beginPath(); g.arc(27, 27, r, 0, 7); g.fill() } })
    return { stem: sprite(stem, 7.5, 1, 0, 1, true), dot: sprite(dot, 18, 18, 0.5, 2, true), label: sprite(label, w, LABEL, 0, 3), w }
  }
  const seen = pin("Last seen 21:40", "#151515", "#fafafa", "#fafafa"), spot = pin("Sighting, 22:15", "#fafafa", "#151515", "#151515")

  const lensScene = new THREE.Scene(), lensCam = new THREE.Camera(), lensQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat); lensQuad.frustumCulled = false; lensScene.add(lensQuad)
  function draw(moving = false) {
    if (reshade && (!moving || wideScreen.matches || ++tick % 3 === 0)) { renderer.shadowMap.needsUpdate = true; reshade = false } // phones redraw the shadows every third frame, and once more at rest
    renderer.setRenderTarget(film); renderer.clear(); renderer.render(scene, camera)
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(lensScene, lensCam); renderer.render(pins, camera)
  }

  /* ---------- light and dark. It is evening on the phone in both, so the lit windows and the white car stand out ---------- */
  const looks = {
    light: { road: "#7c7c7c", slab: "#d4d4d4", grass: "#959595", path: "#dadada", mark: "#e0e0e0", bay: "#ffffff", trim: "#f2f2f2", wall: "#e2e2e2", roof: "#4a4a4a", door: "#2b2b2b", leaf: "#565656", trunk: "#3a3a3a", post: "#2a2a2a", lamp: "#ffffff", car: "#c8c8c8", tyre: "#101010", rim: "#c8c8c8", metal: "#b4b4b4", back: "#1c1c1c", glass: "#060606", lens: "#050505", off: "#2e2e2e", spill: 0.8, lift: 0.38, dim: 1.2, dusk: 0.86, dry: 0.55, hemi: 1.35, sun: 2.7, env: 0.75, table: 0.3, rail: "#ececec", fence: "#d8d8d8", plan: "#a4a4a4", planTree: "#b4b4b4", band: "#3c3c3c", ring: "#151515", map: { road: "#ffffff", slab: "#ececec", grass: "#d8d8d8", path: "#f6f6f6", building: "#bcbcbc", tree: "#c0c0c0", bay: "#5f5f5f", water: "#9a9a9a", tint: 0.84 } },
    dark: { road: "#343434", slab: "#7a7a7a", grass: "#4c4c4c", path: "#8a8a8a", mark: "#a8a8a8", bay: "#f4f4f4", trim: "#cfcfcf", wall: "#a3a3a3", roof: "#2a2a2a", door: "#151515", leaf: "#3e3e3e", trunk: "#1c1c1c", post: "#101010", lamp: "#ffffff", car: "#dedede", tyre: "#080808", rim: "#b0b0b0", metal: "#a0a0a0", back: "#1a1a1a", glass: "#030303", lens: "#050505", off: "#161616", spill: 0.4, lift: 1.5, dim: 0.4, dusk: 0.62, dry: 0.7, hemi: 0.95, sun: 3.1, env: 0.7, table: 0.6, rail: "#b4b4b4", fence: "#8e8e8e", plan: "#6a6a6a", planTree: "#454545", band: "#3a3a3a", ring: "#ffffff", map: { road: "#666666", slab: "#1e1e1e", grass: "#2a2a2a", path: "#565656", building: "#434343", tree: "#393939", bay: "#c8c8c8", water: "#0a0a0a", tint: 1.3 } },
  }
  const planOf = { planTree: "tree", mark: "road", rail: "road", fence: "slab", post: "slab", lamp: "slab", leaf: "grass", trunk: "grass", glass: "water" } // anything else that isn't ground is part of a building
  const unlit = new THREE.Color(), ringMap = new THREE.Color()
  let look, stale = true
  const isDark = () => root.dataset.theme === "dark"
  function setLook() {
    look = looks[isDark() ? "dark" : "light"]; unlit.set(look.off); ringMap.set(look.ring); water.material.color.set(look.map.water); water.material.userData.plan.value.set(look.map.water)
    for (const [name, list] of Object.entries(paint)) for (const mat of list) { mat.color.set(look[name]); mat.userData.plan?.value.set(name === "glass" ? look.glass : look.map[name] ?? look.map[planOf[name] ?? "building"]); if (mat.envMap) mat.envMapIntensity = look.env * (name === "car" ? 0.6 : 1) }
    stale = true; wake()
  }

  /* ---------- the story: 0 top, 1 report, 2 alert, 3 map, 4 founder's note ---------- */
  const says = [
    "A phone with a small town rising out of its screen. The example alert on its lock screen reads: Car stolen in your area. It’s white. Don’t approach it.",
    "Inside the screen: an empty parking space on a street of houses, marked: Last seen 21:40.",
    "The town on the phone. An alert area spreads out from the empty space and windows light up inside it.",
    "The phone from straight above. The town has settled into a map with two pins: Last seen 21:40, and Sighting, 22:15.",
    "The phone lying down, with the town standing up out of its screen. Windows are lit around the empty space, and the sighting is marked across the river.",
  ]
  // Camera: angle round, angle up, what it looks at, how much height it sees, lens, where the subject sits in the frame, and how open the lens is
  const shots = {
    wide: {
      az: [[0, -0.3], [0.44, -0.33], [1, -0.28], [2, 0.42], [3, 0], [4, -0.46], [5, 0]],
      el: [[0, 0.72], [0.44, 0.34], [1, 0.34], [2, 0.6], [2.75, 1.5], [3, 1.5708], [4, 0.5], [5, 1.5708]],
      tx: [[0, 0], [0.44, CAR.x], [1, CAR.x], [2, -0.6], [3, 0], [4, -1], [5, 0]], ty: [[0, 0.4], [0.44, 0.4], [1, 0.4], [2, 0]], tz: [[0, 0.3], [0.44, CAR.z], [1, CAR.z], [2, 2], [3, 0], [4, -2.6], [5, 0]],
      see: [[0, 25], [0.44, 4.45], [1, 4.3], [2, 17.5], [3, 33], [4, 17], [5, 33]], fov: [[0, 26], [0.44, 28], [1, 28], [3, 22]],
      sx: [[0, 0.33], [0.44, 0.59], [1, 0.59], [1.6, 0.68], [2, 0.44], [3, 0.36], [4, 0.46], [5, 0.36]], sy: [[0, 0.02], [0.44, -0.34], [1, -0.34], [2, 0], [3, 0], [4, -0.05], [5, 0]],
      open: [[0, 5], [0.44, 4], [1, 4], [2, 6], [2.8, 0], [3, 0], [4, 12], [4.8, 0]], roll: [[4, 0], [5, 0.42]],
    },
    tall: {
      az: [[0, -0.14], [0.44, -0.33], [1, -0.28], [2, 0.3], [3, 0], [4, -0.5], [5, 0]],
      el: [[0, 0.76], [0.44, 0.36], [1, 0.36], [2, 0.64], [2.75, 1.5], [3, 1.5708], [4, 0.55], [5, 1.5708]],
      tx: [[0, 0], [0.44, CAR.x + 0.06], [1, CAR.x + 0.06], [2, -0.6], [3, 0], [4, -1.6], [5, 0]], ty: [[0, 0.4], [0.44, 0.4], [1, 0.4], [2, 0]], tz: [[0, -1.6], [0.44, CAR.z], [1, CAR.z], [2, 1.6], [3, 0], [4, -2.4], [5, 0]],
      see: [[0, 20.5], [0.44, 3.5], [1, 3.4], [2, 25], [3, 33], [4, 17], [5, 33.5]], fov: [[0, 26], [1, 26], [3, 22]],
      sy: [[0, -0.04], [0.44, -0.36], [1, -0.36], [2, 0], [3, 0]], sx: [[0, 0]],
      open: [[0, 3], [0.44, 5], [1, 5], [2, 4], [2.8, 0], [3, 0], [4, 7], [4.8, 0]], roll: [[4, 0], [5, 0.36]],
    },
  }
  // What the lens is focused on: the alert, the car, the town, the street it went from
  const focus = { x: [[0, 0], [0.5, CAR.x], [1, CAR.x], [2, -1]], z: [[0, -3.5], [0.5, CAR.z], [2, 1], [4, -2]] }
  const spin = { a: 0, v: 0, rest: 0, tilt: 0, held: false }
  const M = new T4(), v3 = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3(), base = new THREE.Vector3(), aim = new THREE.Vector3(), LONG = new THREE.Vector3(0, 0, 1)
  let W = 1, H = 1, strip = 0, lowEdge = [[0, 1]], lastVis = 0, ratio = 1, lastPop = "", lastCast = ""

  function pose(q) {
    /* the town: up out of the glass, flat for the map, up again, flat again. The far bank comes up standing, all in one piece */
    const upright = track(q, [[2.62, 1], [2.96, 0], [3.35, 0], [3.95, 1], [4.2, 1], [4.75, 0]]), reach = track(q, [[1.3, 0], [2, 11.4]]), north = ramp(q, 1.14, 1.5), plan = ramp(q, 2.66, 2.98) * (1 - ramp(q, 3.32, 3.66)) + ramp(q, 4.42, 4.78)
    const stand = (far) => max(0.018, ease(clamp(upright * 1.5 - (far / 22) * 0.5)))
    const early = 1 - ramp(q, 0.18, 0.34), clear = 0.02 + 0.98 * (1 - ramp(q, 0.2, 0.5) * (1 - ramp(q, 1.3, 1.7))) // trees in front of the parked car fold down while the camera is low
    const pop = [upright, reach, early, clear, plan].join()
    if (pop !== lastPop || stale) {
      lastPop = pop
      for (const h of homes) h.up = stand(h.far)
      const lit = (p) => clamp((reach * 1.12 - p.home.far * 0.92 - p.pick * 1.6) / 0.3) // one after another, not street by street
      for (const { list, meshes } of sets) {
        list.forEach((h, i) => { h.m ??= new T4(); h.m.makeRotationY(h.turn).setPosition(h.x, P, h.z).multiply(M.makeScale(1, h.up * h.tall, 1)); for (const m of meshes) m.setMatrixAt(i, h.m) })
        for (const m of meshes) { m.instanceMatrix.needsUpdate = true; m.visible = plan < 0.99 }
      }
      for (const { list, mesh } of glassSets) {
        list.forEach((p, i) => {
          mesh.setMatrixAt(i, M.multiplyMatrices(p.home.m, p.at))
          const on = max(p.lit && p.home.far < 11.6 ? lit(p) : 0, p.early ? early : 0)
          mesh.setColorAt(i, tint.copy(unlit).multiplyScalar(0.7 + p.pick * 0.6).lerp(WHITE, on))
        })
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; mesh.visible = plan < 0.99
      }
      spills.forEach((p, i) => { spill.setMatrixAt(i, M.multiplyMatrices(p.home.m, p.pool)); spill.setColorAt(i, tint.setScalar(look.spill * lit(p) * ease(upright))) })
      spill.instanceMatrix.needsUpdate = spill.instanceColor.needsUpdate = true; spill.visible = reach > 0 && plan < 0.99
      for (const { list, meshes } of woods) { list.forEach((t, i) => { const k = t.s * (t.front ? clear : 1) * (1 - plan * 0.98); M.makeScale(k, stand(t.far) * k, k).setPosition(t.x, P, t.z); for (const m of meshes) m.setMatrixAt(i, M) }); for (const m of meshes) { m.instanceMatrix.needsUpdate = true; m.visible = plan < 0.99 } }
      for (const f of fences) { f.scale.y = max(0.02, ease(upright)); f.visible = plan < 0.99 }
      u.uPop.value = ease(upright)
    }
    u.uFlat.value = plan; for (const m of planMats) { m.opacity = plan; m.visible = plan > 0 } water.material.opacity = plan; water.visible = plan > 0
    bank.north.visible = north > 0; bank.north.position.y = mix(-3, 0, north); u.uPopN.value = u.uPop.value * north
    const thin = mix(1, 0.05, plan); bank.south.scale.y = bank.north.scale.y = thin; hole.position.y = 0.16 * thin // the map lies flat on the glass, from any side

    /* the car goes, and leaves a gap. The empty road is held for a beat before the pin lands */
    const gone = ramp(q, 0.76, 0.87)
    car.visible = gone < 0.999; uGone.value = gone; under.scale.x = 1 - gone; under.position.x = gone * 2.2; under.material.opacity = 0.85 * (1 - gone * gone)

    /* the alert area */
    const on = ramp(q, 1.3, 1.9), calm = 1 - ramp(q, 2.5, 3) * 0.55
    u.uArea.value.z = reach; u.uDim.value = mix(1, look.dim, on * calm); u.uLift.value = mix(1, look.lift, on * calm); u.uTint.value = mix(1, look.map.tint, on); u.uDry.value = look.dry * (1 - plan)
    ring.visible = reach > 0.05

    /* the alert and the time shrink back into the glass, whole, before the rooftops can reach them */
    const read = ramp(q, 0.04, 0.2), time = ramp(q, 0.12, 0.27)
    card.visible = read < 1; card.scale.setScalar(max(0.001, 1 - read)); card.position.set(0, 0.2, -3 - 5 * read)
    clock.visible = time < 1; clock.scale.setScalar(max(0.001, 0.76 * (1 - time)))

    /* light: the evening draws in for the alert */
    const dusk = track(q, [[1.2, 1], [2, look.dusk], [3, 0.95], [4, look.dusk], [5, 1]])
    hemi.intensity = look.hemi * mix(1, dusk, 0.7); sun.intensity = look.sun * dusk
    paint.metal[0].envMapIntensity = look.env * mix(1, 0.45, ramp(q, 0.2, 0.5) * (1 - ramp(q, 1.05, 1.5))) // close up, the frame stays quieter than the street

    /* camera */
    const wide = wideScreen.matches, s = shots[wide ? "wide" : "tall"]
    const facingYou = ramp(q, 2.45, 2.75) * (1 - ramp(q, 3.2, 3.5)) + ramp(q, 4.45, 4.75) // then your turning goes round the phone's long side
    // Turning it anywhere else also steps back to show the whole phone, clear of the words
    const az = track(q, s.az) + spin.a * (1 - facingYou), long = abs(sin(az)) // how far it lies along the window
    const back = ease((1 - cos(spin.a)) / 0.134) * (1 - facingYou), whole = { tx: 0, ty: 0, tz: 0, see: wide ? 35 + 10 * long : 29, sx: wide ? 0.44 - 0.08 * long : 0, sy: 0, open: 8 }
    const at = (n) => n in whole ? mix(track(q, s[n]), whole[n], back) : track(q, s[n])
    const el = clamp(at("el") + spin.tilt * (1 - facingYou), 0.1, PI / 2), roll = at("roll") - spin.a * facingYou
    const vis = wide ? H + strip : track(q, lowEdge), Hv = vis - strip // on phones the picture's lower edge moves, so the camera frames only what shows
    if (vis !== lastVis) { lastVis = vis; stage.style.setProperty("--vis", `${vis}px`) }
    camera.fov = at("fov"); camera.aspect = W / Hv; camera.updateProjectionMatrix()
    const half = Math.tan((camera.fov * PI) / 360), see = at("see") * max(1, (wide ? 1.6 : mix(mix(0.92, 0.74, ramp(q, 1.4, 2)), 0.56, facingYou)) / camera.aspect), dist = see / 2 / half
    aim.set(at("tx"), at("ty"), at("tz"))
    camera.position.set(cos(el) * sin(az), sin(el), cos(el) * cos(az)).multiplyScalar(dist).add(aim)
    camera.up.set(-sin(el) * sin(az), cos(el), -sin(el) * cos(az))
    for (const v of [camera.position, aim]) { v.y += THICK / 2; v.applyAxisAngle(LONG, -roll); v.y -= THICK / 2 }
    camera.up.applyAxisAngle(LONG, -roll)
    camera.lookAt(aim); camera.near = max(0.5, dist - 45); camera.far = dist + 60; camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = -at("sx") - (wide ? max(0, 1.6 - camera.aspect) * 0.3 * ramp(q, 0.2, 0.44) * (1 - ramp(q, 1, 1.6)) * (1 - back) + (H < 545 ? 0.1 * (1 - facingYou) : 0) : 0); // a squarer window needs the street a little further from the words, and so do a sideways phone's wider words
    camera.projectionMatrix.elements[9] = -at("sy") + (wide ? 0 : (max(0, 380 - Hv) / Hv) * 0.32 * (1 - ramp(q, 0, 0.5)))
    const e = camera.projectionMatrix.elements, part = Hv / H; e[5] *= part; e[9] = e[9] * part - (1 - part); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld(); mark.visible = eyes.visible = camera.position.y < 0
    hidden.visible = ring.visible && camera.position.y > 0
    if (ring.visible) {
      setRing(reach, ((wide ? 3.6 : 2.8) * see) / Hv)
      for (const m of [ring, hidden]) { m.position.set(CAR.x, mix(0.2, 0.02, plan), CAR.z); m.material.color.copy(WHITE).lerp(ringMap, plan); m.material.opacity = (m === ring ? 1 : mix(0.35, 1, plan)) * (1 - ramp(q, 2.7, 3) * 0.3) * (1 - ramp(q, 3.2, 3.6) * (1 - ramp(q, 4.5, 4.9))) }
    }
    lens.near.value = camera.near; lens.far.value = camera.far; lens.focus.value = mix(-v3.set(track(q, focus.x), 0.3, track(q, focus.z)).applyMatrix4(camera.matrixWorldInverse).z, dist, back)
    lens.open.value = still.matches ? 0 : at("open") * ratio * (wide ? H / 800 : 1); lens.most.value = (wide ? 9 : 6) * ratio
    uBase.value.set(((H - Hv) * ratio) | 0, wide ? 0.001 : 90 * ratio)
    table.material.opacity = look.table * track(q, [[0.05, 1], [0.4, 0], [1.3, 0], [2, 1]]) * (1 - ramp(q, 4.3, 4.7)) * (wide ? 1 : 1 - facingYou) * max(0, cos(roll))

    /* the sun's shadow map covers only what's in the shot */
    const cover = mix(track(q, [[0, 17], [1, 7.5], [2, 17]]), 17, back)
    sun.target.position.set(track(q, [[0, 0], [1, CAR.x + 2], [2, 0]]), 0, track(q, [[0, 0], [1, CAR.z - 1], [2, 0]])).multiplyScalar(1 - back); sun.position.copy(sun.target.position).add(v3.set(-24, 20, 13)); sun.target.updateMatrixWorld()
    Object.assign(sun.shadow.camera, { left: -cover, right: cover, top: cover, bottom: -cover, near: 1, far: 70 }); sun.shadow.camera.updateProjectionMatrix()
    const cast = [lastPop, north, gone, cover, back, look.off].join(); if (cast !== lastCast || stale) { lastCast = cast; reshade = true }

    /* pins land last */
    up.setFromMatrixColumn(camera.matrixWorld, 1); right.setFromMatrixColumn(camera.matrixWorld, 0)
    const across = (x, z) => (v3.set(x, 0.15, z).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix).x * W) / 2
    for (const [p, at, a, b] of [[seen, CAR, 0.93, 1], [spot, SPOT, 2.72, 2.95]]) {
      const t = ramp(q, a, b), show = t > 0.01 && cos(roll) > 0.12
      for (const s of [p.stem, p.dot, p.label]) s.visible = show
      if (!show) continue
      const k = (Hv < 240 || (wide && H < 545) ? 0.72 : W < 520 ? 0.84 : 1) * min(1, t * 2.5), tall = 28 * k // it grows as it drops, and is solid all the way
      base.set(at.x, 0.15 * thin, at.z)
      const px = (2 * -v3.copy(base).applyMatrix4(camera.matrixWorldInverse).z * half) / Hv
      base.addScaledVector(up, (1 - t) * 60 * px)
      // The label slides along its stem to stay inside the phone's screen
      const x = across(at.x, at.z), l = across(-SX, at.z) + 8 + (p.w * k) / 2 - x, r = across(SX, at.z) - 8 - (p.w * k) / 2 - x, most = (p.w / 2 - 20) * k
      const slide = clamp(l > r ? (l + r) / 2 : clamp(0, l, r), -most, most)
      for (const s of [p.stem, p.dot, p.label]) { s.position.copy(base); s.scale.set(s.userData.w * px * k, (s === p.stem ? tall : s.userData.h * k) * px, 1) }
      p.label.position.addScaledVector(up, (tall - 1) * px).addScaledVector(right, slide * px)
    }
    stale = false
  }

  /* ---------- scroll position to story position ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const parts = [...story.querySelectorAll(".story__part")]
  const blocks = [...story.querySelectorAll(".story__block")], turnBox = at$(".story__turn")
  let stops = [], place = 0, inside = true, lastW = innerWidth // the story position and window width when last seen
  // On a slow device the picture is drawn a little coarser while it moves, and at full sharpness when it stops
  let finest = 1, detail = 1, slow = 0
  function sharpen(k) {
    if (ratio === finest * k) return
    ratio = finest * k
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); film.setSize(Math.floor(W * ratio), Math.floor(H * ratio)); lens.px.value.set(1 / (W * ratio), 1 / (H * ratio))
  }
  function measure() {
    const rect = canvas.getBoundingClientRect(), wide = wideScreen.matches, px = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0
    strip = px(story, "--row")
    // On phones each section has its own stage height, lower still if its words need the room
    const heights = parts.map((p, i) => {
      const el = i ? p : story; el.style.removeProperty("--stage"); if (wide) return 0
      const screen = px(el, "--screen") || innerHeight, s = Math.round(min(px(el, "--stage"), max(screen * 0.3, screen - p.querySelector(".story__block").offsetHeight - (i ? 44 : 32))))
      el.style.setProperty("--stage", `${s}px`); return s
    })
    lowEdge = [[0, heights[0]], [0.55, heights[1]], ...heights.slice(1).map((h, i) => [i + 1, h])]
    if (rect.width && rect.height && (rect.width !== W || rect.height !== H)) {
      W = rect.width; H = rect.height; finest = min(max(devicePixelRatio || 1, 1.5), wideScreen.matches ? 2 : 1.75, Math.sqrt(3.4e6 / (W * H)))
      ratio = 0; sharpen(1); lastVis = 0
    }
    stops = parts.map((p, i) => { const h = p.firstElementChild, b = p.getBoundingClientRect(); return i === 0 ? 0 : b.top + scrollY - parseFloat(getComputedStyle(h).top) + (b.height - h.offsetHeight) * 0.5 })
    if (innerWidth !== lastW) { lastW = innerWidth; if (inside) { scrollTo({ top: scrollFor(place), behavior: "instant" }); q = place } } // turning a phone keeps you in the same part of the story
    wake()
  }
  function where() {
    let i = 0
    while (i < stops.length - 2 && scrollY > stops[i + 1]) i++
    return clamp(i + (scrollY - stops[i]) / max(1, stops[i + 1] - stops[i]), 0, stops.length - 1)
  }
  const scrollFor = story.scrollFor = (q) => { const i = min(Math.floor(q), stops.length - 2); return stops[i] + (q - i) * (stops[i + 1] - stops[i]) }

  /* ---------- draws only while something is moving ---------- */
  let q = 0, running = false, last = 0, told = -1
  function wake() {
    if (running) return
    if (performance.now() - last > 2000) detail = min(1, detail * 1.25) // after a rest, try a sharper picture again
    running = true; last = performance.now(); requestAnimationFrame(frame)
  }
  function frame(now) {
    if (signal.aborted) return
    const gap = now - last, dt = clamp(gap / 1000, 0.001, 0.05); last = now
    slow += ((gap > 21 ? 1 : 0) - slow) * 0.08
    if (slow > 0.4 && detail > 0.7) { detail = max(0.7, detail * 0.8); slow = 0 }
    // With reduced motion each section has one still. On wide windows the alert's fills the space under the words, so it waits until they're in place
    const goal = still.matches ? [0.5, wideScreen.matches ? 1.8 : 1.5, wideScreen.matches ? 2.25 : 2.5, 3.5, 4.5].filter((x) => where() >= x).length : where()
    q = still.matches ? goal : q + (goal - q) * (1 - Math.exp(-dt * 9))
    if (abs(goal - q) < 0.0004) q = goal
    if (!spin.held) {
      const k = still.matches ? 1 : 1 - Math.exp(-dt * 7)
      spin.a += (spin.rest - spin.a) * k; spin.tilt -= spin.tilt * k
      if (abs(spin.rest - spin.a) < 0.0006) spin.a = spin.rest
      if (abs(spin.tilt) < 0.0006) spin.tilt = 0
    }
    const n = Math.round(q)
    if (n !== told) { told = n; canvas.setAttribute("aria-label", `${says[n]} Use the left and right arrow keys to turn it.`) }
    const moving = q !== goal || (!spin.held && (spin.a !== spin.rest || spin.tilt !== 0))
    sharpen(moving || spin.held ? detail : 1); pose(q); draw(moving)
    if (wideScreen.matches) { const t = turnBox.getBoundingClientRect(); turnBox.classList.toggle("is-away", blocks.some((b) => { const r = b.getBoundingClientRect(); return r.right > t.left && r.top < t.bottom + 12 && r.bottom > t.top - 12 })) }
    if (moving) requestAnimationFrame(frame)
    else running = false
  }

  /* ---------- turning it ---------- */
  const settle = () => { spin.a -= Math.round(spin.rest / (2 * PI)) * 2 * PI; spin.rest = 0 }
  listen(window, "scroll", () => {
    place = where(); inside = scrollY < stops.at(-1) + innerHeight * 0.3
    if (spin.rest !== 0 && !spin.held) settle()
    else if (place === q) return // past the story, further down the page
    wake()
  }, { passive: true })
  let lastX = 0, lastY = 0, lastT = 0
  listen(canvas, "pointerdown", (e) => { if (e.button) return; if (!e.isPrimary) { spin.held = false; spin.rest = spin.a; return } spin.held = true; // a second finger means a pinch, which zooms the page
      spin.v = 0; lastX = e.clientX; lastY = e.clientY; lastT = e.timeStamp; canvas.setPointerCapture(e.pointerId) })
  listen(canvas, "pointermove", (e) => {
    if (!spin.held || !e.isPrimary) return
    const d = (e.clientX - lastX) * -0.009
    spin.a += d; spin.v = d / max(0.008, (e.timeStamp - lastT) / 1000)
    if (e.pointerType === "mouse") spin.tilt = clamp(spin.tilt + (e.clientY - lastY) * 0.004, -0.35, 0.35)
    lastX = e.clientX; lastY = e.clientY; lastT = e.timeStamp
    wake()
  })
  const drop = (e) => { if (!spin.held) return; spin.held = false; spin.rest = spin.a + (e.timeStamp - lastT < 90 && !still.matches ? clamp(spin.v, -14, 14) * 0.2 : 0); wake() }
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) listen(canvas, n, drop)
  const turn = (d) => { spin.rest -= (d * PI) / 6; wake() }
  listen(at$(".story__left"), "click", () => turn(-1))
  listen(at$(".story__right"), "click", () => turn(1))
  listen(stage, "keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn(d) } })
  // On phones the stage covers the top of the page, so bring anything you tab to out from under it
  listen(at$(".story__words"), "focusin", (e) => requestAnimationFrame(() => {
    const i = parts.findIndex((p) => p.contains(e.target))
    if (i >= 0 && !wideScreen.matches && e.target.getBoundingClientRect().top < track(where(), lowEdge) + 8) scrollTo({ top: stops[i], behavior: "instant" })
  }))
  // If the device drops the 3D scene, show the drawing until it comes back
  listen(canvas, "webglcontextlost", () => { story.classList.remove("is-3d"); canvas.style.display = "none" })
  listen(canvas, "webglcontextrestored", () => { story.classList.add("is-3d"); canvas.style.display = ""; polish(); stale = true; wake() })

  const theme = new MutationObserver(setLook); theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] })
  listen(still, "change", wake)
  const sizes = new ResizeObserver(measure); sizes.observe(document.body); sizes.observe(canvas)
  listen(window, "resize", measure)
  setLook(); measure()
  // Gets every scene ready before any is shown, so nothing stutters on the first scroll
  await pause()
  renderer.setRenderTarget(film)
  await renderer.compileAsync(scene, camera)
  for (const n of [0, 2, 4]) { await pause(); pose(n); draw() }
  await pause()
  place = q = where(); pose(q); draw() // fails here, not later, if this device can't draw it

  return () => { theme.disconnect(); sizes.disconnect(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove() }
}
