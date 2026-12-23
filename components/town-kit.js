import * as THREE from "three"

// What the 3D scenes are made of: shapes, materials, homes, trees and the car. Shared by the town at the top of the home
// page (town-scene.js) and the models in "More in the app" (feature-models.js).
export function townKit(renderer, scene) {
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
  const blob = (w, h, r, blur) => sheet(w, h, (g) => { g.shadowColor = "#000"; g.shadowBlur = blur; g.shadowOffsetX = 5000; g.beginPath(); g.roundRect(blur - 5000, blur, w - 2 * blur, h - 2 * blur, r); g.fill() })

  /* ---------- materials: every town surface knows the alert area, and darkens softly near the ground ---------- */
  const paint = {}
  const u = { uArea: { value: new THREE.Vector3() }, uDim: { value: 1 }, uLift: { value: 1 }, uPop: { value: 1 }, uPopN: { value: 0 }, uAo: { value: null }, uFlat: { value: 0 }, uTint: { value: 1 }, uDry: { value: 0 }, uUp: { value: 1 } }
  // The homes on each bank are one shape, which is far less work to draw than one per kind. Each home still stands up in its
  // own time: `aFar` is how far it is from the car, and this gives its height. It must match stand() in town-scene.js
  const rising = (s) => {
    s.uniforms.uUp = u.uUp
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aFar; uniform float uUp; float rise() { return max(0.018, smoothstep(0.0, 1.0, uUp * 1.5 - aFar / 44.0)); }")
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal.y /= rise();")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y = 0.13 + (transformed.y - 0.13) * rise();")
  }
  const town = (mat, { ground = false, north = false, wall = false, glass = false, pane = false, rise = false, up = "" } = {}) => {
    mat.userData.plan = { value: new THREE.Color() } // its colour on the flat map
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, { uPlan: mat.userData.plan }); if (rise) rising(s)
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
    mat.customProgramCacheKey = () => `town${ground}${north}${wall}${glass}${pane}${rise}${up}`
    return mat
  }
  const made = {} // parts that look the same share one material, which saves a phone a lot of work
  const std = (name, opts = {}, kind) => (made[name + JSON.stringify([opts, kind])] ??= mint(name, opts, kind))
  const mint = (name, opts, kind) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.92, ...opts }); (paint[name] ??= []).push(m); return kind ? town(m, kind) : m }
  const add = (geo, mat, { cast = false, receive = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false; parent.add(m); return m }

  /* ---------- homes and trees ---------- */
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
  const ball = (r, x, y, z) => new THREE.IcosahedronGeometry(r, 3).translate(x, y, z)
  const crown = merge([ball(0.42, 0, 0.92, 0), ball(0.3, 0.24, 0.72, 0.12), ball(0.29, -0.22, 0.74, 0.1), ball(0.27, 0.02, 0.76, -0.26)]), trunk = new THREE.CylinderGeometry(0.04, 0.06, 0.6, 8).translate(0, 0.3, 0)

  function makeCar() {
    /* ---------- the car: white, no badge, blank plates. One smooth body in metres, nose towards +x, with its glass, lines and lamps drawn on ---------- */
    const car = new THREE.Group(); 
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
    const under = add(new THREE.PlaneGeometry(5.2, 3).rotateX(-PI / 2).translate(0, 0.03, 0), new THREE.MeshBasicMaterial({ map: blob(260, 150, 30, 34), transparent: true, depthWrite: false }), { receive: false, parent: car })
    return { car, under, uGone }
  }

  return { PI, sin, cos, abs, min, max, hypot, clamp, mix, ease, ramp, track, rnd, merge, box, flat, rounded, outline, sweep, round, lay, sheet, blob, paint, u, town, rising, std, add, kinds, crown, trunk, makeCar }
}
