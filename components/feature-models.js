import * as THREE from "three"
import { townKit } from "@/components/town-kit"
import { loadShapes } from "@/components/town-load"

// The four models in "More in the app" (components/features-section.tsx), drawn one at a time on the section's stage as its
// words pass. They are made of the same parts as the town at the top of the page. Nothing here may show a feature the app
// doesn't have, a real place, a number plate or an amount of money, and "About 1 km" must never point at one exact spot.
const SAYS = [
  "A parked car. Someone asks: Was the back window broken? The answer: No, it looked fine.",
  "A few small streets. An alert area opens over them, windows light up inside it, and a car in it is marked: Vehicle in your area.",
  "A pin marks a car on a street. The pin and the car go, and a wide area marked About 1 km takes their place.",
  "A motorbike in a photo. The name of the person who sent it changes to: From: anonymous.",
]

export async function startFeatures(section, signal) {
  const stage = section.querySelector(".walk__stage"), parts = [...section.querySelectorAll(".walk__part")], root = document.documentElement
  const listen = (target, type, run, options) => target.addEventListener(type, run, { ...options, signal })
  // The models are made in short steps, each in a gap in the scrolling if one comes soon, so the town above keeps moving smoothly
  let moved = 0; listen(window, "scroll", () => { moved = performance.now() }, { passive: true })
  const pause = async () => {
    const from = performance.now()
    do await new Promise((next) => setTimeout(next, 16)); while (performance.now() - moved < 120 && performance.now() - from < 300)
    signal.throwIfAborted()
  }
  const F = getComputedStyle(document.body).fontFamily
  // The 3D is drawn off screen and copied to the visible canvas, where the labels are written on top
  const gl = document.createElement("canvas"), canvas = document.createElement("canvas"); canvas.setAttribute("role", "img")
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true })
  renderer.setPixelRatio(1); renderer.setClearColor(0, 0); renderer.shadowMap.enabled = true; renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 1, 200)
  const { PI, sin, cos, max, min, hypot, clamp, mix, ease, ramp, rnd, merge, box, flat, rounded, outline, sweep, round, lay, blob, paint, u, town, std, add, kinds, crown, trunk, makeCar } = townKit(renderer, scene, await loadShapes())
  const G = 0.072, P = 0.13 // heights of the road and of the pavement, as in the town
  await pause()

  /* ---------- light: the same low evening sun and studio reflections as the town ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1), sun = new THREE.DirectionalLight(0xffffff, 2)
  sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2.2; sun.position.set(-24, 26, 17)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 70 }); scene.add(hemi, sun)
  const SHINE = 5, shine = await new THREE.TextureLoader().loadAsync("/images/town/studio.webp") // see town-scene.js
  shine.mapping = THREE.CubeUVReflectionMapping; shine.colorSpace = THREE.SRGBColorSpace; shine.generateMipmaps = false; shine.minFilter = THREE.LinearFilter

  /* ---------- the five models ---------- */
  const WHITE = new THREE.Color("#fff"), T4 = THREE.Matrix4, tint = new THREE.Color(), unlit = new THREE.Color()
  const { car } = await makeCar(pause)
  const solid = (geo, name, parent, opts = {}, kind = {}, cast = true) => add(geo, std(name, opts, kind), { cast, parent })
  const soft = [], uSize = { value: new THREE.Vector2(1, 1) }
  // Every model stands on its own small screen, framed like the phone
  const tile = (hw, hd, r, ground = "road") => {
    const g = new THREE.Group(), t = 0.6; scene.add(g)
    const rim = [[0.2, 0.045, 0, 1], [0.13, 0.045, 0, 1, true], [0.13, 0.045, 0.7, 0.7], [0.1, 0.005, 0.7, 0.7, true], ...round(0.005, -t, 0.26, 8).map(([i, ...p], k) => [k < 9 ? i * 0.4 : i, ...p])]
    add(sweep(outline(hw + 0.32, hd + 0.32, r + 0.32, 20), rim).rotateX(-PI / 2), std("metal", { roughness: 0.24, metalness: 1 }), { parent: g })
    add(lay(rounded(-hw - 0.2, -hd - 0.2, hw + 0.2, hd + 0.2, r + 0.2), 0), std("glass", { roughness: 0.5 }), { receive: false, parent: g })
    solid(lay(rounded(-hw, -hd, hw, hd, r), 0.002, 0.07), ground, g, {}, { up: { road: "road", slab: "paving" }[ground] || "" }, false)
    const s = add(new THREE.PlaneGeometry(hw * 2 + 5, hd * 2 + 5).rotateX(-PI / 2).translate(0.5, -t - 0.25, 0.4), new THREE.MeshBasicMaterial({ map: blob(300, Math.round((300 * (hd + 2.5)) / (hw + 2.5)), 30, 52), transparent: true, depthWrite: false }), { receive: false, parent: g }); soft.push(s.material)
    s.material.onBeforeCompile = (k) => { k.uniforms.uSize = uSize; k.fragmentShader = k.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uSize;').replace('#include <opaque_fragment>', 'vec2 e = min(gl_FragCoord.xy, uSize - gl_FragCoord.xy) / uSize.x; diffuseColor.a *= smoothstep(0.0, 0.09, min(e.x, e.y));\n#include <opaque_fragment>') } // it dies away before the edge of the picture
    return g
  }
  const slabs = (g, list) => solid(merge(list.map(([x0, x1, z0, z1, r = 0.3]) => lay(rounded(x0, -z1, x1, -z0, r), G, P - G))), "slab", g, {}, { up: "paving" }, false)
  const lawns = (g, list) => solid(merge(list.map(([x0, x1, z0, z1, r = 0.15]) => lay(rounded(x0, -z1, x1, -z0, r), P + 0.004))), "grass", g, {}, {}, false)
  const dashes = (g, list) => solid(merge(list.map(([x, z, across]) => flat(across ? 0.05 : 0.34, across ? 0.34 : 0.05, x, G + 0.006, z))), "mark", g, {}, {}, false)
  const homesOn = (g, list) => { // [kind, x, z, turn]
    const parts = { walls: [], roof: [], trim: [], doors: [] }, panes = []
    for (const [kind, x, z, turn] of list) {
      const k = kinds[kind](), put = (b) => b.rotateY(turn).translate(x, P, z), tall = 1.3 + rnd() * 0.08, up = (b) => b.scale(1, tall, 1)
      const frames = k.wins.flatMap(([a, b, c, w, h, t]) => [box(w + 0.07, h + 0.07, 0.03, 0, 0, 0.005), box(w + 0.13, 0.04, 0.08, 0, -h / 2 - 0.045, 0.02), box(0.018, h, 0.012, 0, 0, 0.028), box(w, 0.018, 0.012, 0, 0.02, 0.028)].map((q) => q.rotateY(t).translate(a, b, c)))
      for (const n in parts) parts[n].push(...(n === "trim" ? [...k.trim, ...frames] : k[n]).map((b) => put(up(b))))
      for (const [a, b, c, w, h, t] of k.wins) { const m = new T4().makeRotationY(turn).setPosition(x, P, z).multiply(new T4().makeScale(1, tall, 1)).multiply(new T4().makeRotationY(t).setPosition(a + sin(t) * 0.022, b, c + cos(t) * 0.022)).multiply(new T4().makeScale(w, h, 1)); panes.push({ m, x, z, lit: rnd() < 0.42, pick: rnd() }) }
    }
    for (const [n, name, up] of [["walls", "wall", "brick"], ["roof", "roof", "slate"], ["trim", "trim", ""], ["doors", "door", ""]]) solid(merge(parts[n]), name, g, {}, { wall: true, up })
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), town(new THREE.MeshBasicMaterial({ toneMapped: false }), { pane: true }), panes.length); mesh.frustumCulled = false; g.add(mesh)
    panes.forEach((p, i) => mesh.setMatrixAt(i, p.m)); mesh.setColorAt(0, WHITE)
    let was = ""
    return (cx, cz, reach) => { const now = `${reach},${unlit.r}`; if (now === was) return; was = now; panes.forEach((p, i) => mesh.setColorAt(i, tint.copy(unlit).multiplyScalar(0.7 + p.pick * 0.6).lerp(WHITE, p.lit ? clamp((reach - hypot(p.x - cx, p.z - cz) - p.pick * 0.8) / 0.3) : 0))); mesh.instanceColor.needsUpdate = true }
  }
  const treesOn = (g, list) => { solid(merge(list.map(([x, z, s]) => crown.clone().scale(s, s, s).translate(x, P, z))), "leaf", g, {}, { wall: true }); solid(merge(list.map(([x, z, s]) => trunk.clone().scale(s, s, s).translate(x, P, z))), "trunk", g) }
  const edge = (g) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.renderOrder = 5; g.add(m); let was = 0; return (x, z, r, w = 0.07) => { m.visible = r > 0.05; if (!m.visible || r === was) return; was = r; m.geometry.dispose(); m.geometry = new THREE.RingGeometry(r, r + w, 120).rotateX(-PI / 2).translate(x, 0.2, z) } }
  const tube = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 10)
  const models = []

  /* 1. Message each other: the car, and two people talking about it */
  {
    const g = tile(3.7, 2.6, 0.9)
    slabs(g, [[-3.7, 3.7, -2.6, -1.0, [0, 0, 0.9, 0.9]]]); lawns(g, [[-3.1, 3.1, -2.4, -1.7]])
    dashes(g, [-3, -1.8, -0.6, 0.6, 1.8, 3].map((x) => [x, 1.75]))
    treesOn(g, [[-2.8, -2.0, 1.1], [-1.6, -2.1, 0.8], [2.5, -2.05, 1.2], [1.2, -2.15, 0.8]])
    const c = car.clone(); c.scale.setScalar(0.98); c.position.set(0.1, G, 0.25); g.add(c)
    models.push({ g, see: 6.5, wide: 10, aim: [0, 0.8, 0], el: 0.34, az: (p) => mix(-0.62, 0.42, ease(p * 1.15)), play() {}, labels: (p) => [
      { text: "Was the back window broken?", dark: true, x: 0.05, y: 0.06, show: ramp(p, 0.18, 0.3), from: "left" },
      { dots: ramp(p, 0.38, 0.6), x: 0.95, y: 0.24, show: p < 0.6 ? ramp(p, 0.36, 0.44) : 0, from: "right" },
      { text: "No, it looked fine.", x: 0.95, y: 0.24, show: ramp(p, 0.6, 0.72), from: "right" },
    ] })
  }
  await pause()
  /* 2. Choose your alert area: it opens over the streets, and the windows inside light up */
  {
    const g = tile(5.6, 4.1, 1.1)
    slabs(g, [[-5.6, 1.3, -4.1, -0.65, [0, 0.35, 0, 1.1]], [2.7, 5.6, -4.1, -0.65, [0.35, 0, 1.1, 0]], [-5.6, 1.3, 0.75, 4.1, [1.1, 0, 0.35, 0]], [2.7, 5.6, 0.75, 4.1, [0, 1.1, 0, 0.35]]])
    lawns(g, [[-5.2, 1.0, 1.05, 3.7, [0.8, 0.12, 0.6, 0.12]], [-5.0, 1.0, -3.95, -3.2]]); dashes(g, [[-4.8, 0.05], [-3.6, 0.05], [-2.4, 0.05], [-1.2, 0.05], [0, 0.05], [3.6, 0.05], [4.8, 0.05], [2, -3.4, 1], [2, -2.4, 1], [2, -1.4, 1], [2, 1.5, 1], [2, 2.5, 1], [2, 3.5, 1]])
    solid(merge([flat(6.2, 0.3, -2.1, P + 0.008, 2.4), new THREE.CircleGeometry(0.75, 40).rotateX(-PI / 2).translate(-2.1, P + 0.012, 2.4)]), "path", g, {}, {}, false)
    const light = homesOn(g, [...[0, 1, 2, 3, 4].map((i) => ["terrace", -4.5 + i * 1.04, -2.2, 0]), ["semi", 4.15, -2.2, 0], ["semi", 4.2, 2.6, PI]])
    treesOn(g, [[-4.6, 1.6, 0.9], [-3.6, 3.2, 1.05], [-0.4, 1.5, 0.75], [0.5, 3.2, 0.95], [-1.0, 3.4, 0.7], [0.9, -3.5, 0.7]])
    const c = car.clone(); c.scale.setScalar(0.42); c.position.set(-3.0, G, -0.3); g.add(c); const ring = edge(g)
    models.push({ g, see: 10, wide: 14.6, aim: [0, 0.2, 0], el: 0.72, az: (p) => mix(0.5, 0.18, ease(p)), play(p) { const r = 3.7 * ease(ramp(p, 0.1, 0.62)); light(-1, 0.3, r * 1.12); ring(-1, 0.3, r); u.uArea.value.set(-1, 0.3, r); return ramp(p, 0.1, 0.5) }, labels: (p) => [{ text: "Vehicle in your area", dark: true, at: [-3.0, 0.75, -0.3], show: ramp(p, 0.66, 0.78) }] })
  }
  await pause()
  /* 3. Others see a rough location: the exact spot goes, and a wide soft area takes its place */
  {
    const g = tile(5.6, 4.1, 1.1)
    slabs(g, [[-5.6, -2.9, -4.1, 0.3, [0, 0.35, 0, 1.1]], [-1.5, 5.6, -4.1, 0.3, [0.35, 0, 1.1, 0]], [-5.6, -2.9, 1.8, 4.1, [1.1, 0, 0.35, 0]], [-1.5, 5.6, 1.8, 4.1, [0, 1.1, 0, 0.35]]])
    lawns(g, [[-1.2, 5.0, -3.95, -2.5], [-1.2, 5.2, 2.1, 3.8, [0.12, 0.8, 0.12, 0.12]], [-5.3, -3.2, 2.1, 3.7, [0.8, 0.12, 0.12, 0.12]]])
    dashes(g, [[-5, 1.05], [-3.8, 1.05], [-0.6, 1.05], [0.6, 1.05], [1.8, 1.05], [3, 1.05], [4.2, 1.05], [-2.2, -3.4, 1], [-2.2, -2.4, 1], [-2.2, -1.4, 1], [-2.2, -0.4, 1], [-2.2, 2.6, 1], [-2.2, 3.5, 1]])
    homesOn(g, [...[0, 1, 2, 3, 4, 5].map((i) => ["terrace", -0.85 + i * 1.04, -1.25, 0]), ["chapel", -4.3, -1.6, 0]])(0, 0, 9)
    treesOn(g, [[-4.6, 2.9, 0.95], [0.2, 2.9, 1.0], [2.4, 2.6, 0.7], [4.7, 2.7, 1.05], [1.2, -3.3, 0.9], [3.6, -3.2, 0.8]])
    const c = car.clone(); c.scale.setScalar(0.42); c.position.set(1.4, G, 0.72); g.add(c)
    const pin = new THREE.Group(); g.add(pin); pin.add(new THREE.Mesh(merge([new THREE.SphereGeometry(0.62, 36, 24).translate(0, 1.75, 0), new THREE.ConeGeometry(0.54, 1.35, 36, 1, true).rotateX(PI).translate(0, 0.75, 0)]), std("pin", { roughness: 0.4 }))); pin.children[0].castShadow = true; pin.add(new THREE.Mesh(new THREE.TorusGeometry(0.625, 0.045, 12, 48).rotateX(PI / 2).translate(0, 1.75, 0), new THREE.MeshBasicMaterial({ color: '#fafafa', toneMapped: false })))
    const fog = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); fog.renderOrder = 4; g.add(fog); const ring = edge(g)
    models.push({ g, casts: (p) => min(p, 0.56), see: 10, wide: 14.6, aim: [0, 0.2, 0], el: 0.72, az: (p) => mix(-0.55, -0.2, ease(p)), play(p) {
      const land = ramp(p, 0.08, 0.26), go = ramp(p, 0.44, 0.56), r = 3.6 * ramp(p, 0.46, 0.76)
      pin.visible = land > 0 && go < 1; pin.position.set(1.4, 0.75 + (1 - land) * 2.4, 0.72); pin.scale.setScalar(max(0.001, 1 - go)); c.visible = go < 1; c.scale.setScalar(max(0.001, 0.42 * (1 - go)))
      fog.visible = r > 0.05; fog.position.set(0.3, 0.1, 0.35); fog.scale.set(max(0.01, r), 0.8, max(0.01, r)); fog.material.opacity = 0.62; ring(0.3, 0.35, r); u.uArea.value.set(0, 0, 0); return 0
    }, labels: (p) => [{ text: "About 1 km", dark: true, at: [0.3, 1.2, 0.35], plain: true, show: ramp(p, 0.72, 0.84) }] })
  }
  await pause()
  /* 4. Stay anonymous: a photo of the motorbike, and a name that turns into "anonymous" */
  {
    const g = tile(3.2, 2.3, 0.9), m = new THREE.Group(); g.add(m)
    slabs(g, [[-3.2, 3.2, -2.3, -1.15, [0, 0, 0.9, 0.9]]]); dashes(g, [-2.4, -1.2, 0, 1.2, 2.4].map((x) => [x, 1.7]))
    const wheel = (x, w) => [new THREE.TorusGeometry(0.29, w, 14, 48).translate(x, 0.36, 0)], hub = (x) => [new THREE.TorusGeometry(0.225, 0.014, 8, 40).translate(x, 0.36, 0), new THREE.CylinderGeometry(0.05, 0.05, 0.16, 20).rotateX(PI / 2).translate(x, 0.36, 0), ...[0, 1, 2, 3, 4].flatMap((i) => { const a = (i * 2 * PI) / 5; return [box(0.2, 0.03, 0.03, 0.125, 0, 0).rotateZ(a).translate(x, 0.36, 0)] }), new THREE.CylinderGeometry(0.13, 0.13, 0.008, 32).rotateX(PI / 2).translate(x, 0.36, 0.07)]
    const side = (f) => [-1, 1].flatMap(f), seat = new THREE.Shape(); seat.moveTo(-0.06, 0.8); seat.lineTo(-0.1, 0.87); seat.quadraticCurveTo(-0.25, 0.83, -0.42, 0.9); seat.quadraticCurveTo(-0.62, 0.99, -0.86, 1.0); seat.lineTo(-0.88, 0.95); seat.quadraticCurveTo(-0.6, 0.86, -0.42, 0.8); seat.closePath()
    const tank = new THREE.SphereGeometry(1, 40, 24); { const a = tank.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), k = 1 - 0.28 * clamp(-x) - 0.1 * clamp(x); a.setXYZ(i, x, a.getY(i) * (a.getY(i) < 0 ? 0.55 : 1) * k, a.getZ(i) * k) } tank.scale(0.36, 0.2, 0.17).rotateZ(0.12).translate(0.22, 0.9, 0); tank.computeVertexNormals() }
    const kit = [
      ["tyre", [...wheel(-0.74, 0.085), ...wheel(0.76, 0.068)], { roughness: 0.8 }],
      ["rim", [...hub(-0.74), ...hub(0.76), ...side((s) => [tube([[0.76, 0.36, s * 0.1], [0.45, 1.06, s * 0.1]], 0.022, 2)]), tube([[0.2, 0.6, 0.12], [0.36, 0.42, 0.15], [0.2, 0.26, 0.16], [-0.2, 0.26, 0.17], [-0.42, 0.33, 0.18]], 0.032)], { roughness: 0.3, metalness: 0.7 }],
      ["frame", [...side((s) => [tube([[0.46, 0.94, s * 0.04], [0.1, 0.74, s * 0.11], [-0.2, 0.74, s * 0.11], [-0.78, 0.9, s * 0.08]], 0.02), tube([[0.45, 0.92, s * 0.04], [0.34, 0.5, s * 0.08], [0.22, 0.27, s * 0.09], [-0.18, 0.27, s * 0.1], [-0.24, 0.76, s * 0.11]], 0.02), tube([[-0.18, 0.42, s * 0.12], [-0.74, 0.36, s * 0.12]], 0.026, 2), tube([[-0.68, 0.42, s * 0.14], [-0.5, 0.82, s * 0.13]], 0.028, 2)]), tube([[0.44, 1.05, -0.4], [0.4, 1.14, -0.22], [0.46, 1.06, -0.06], [0.46, 1.06, 0.06], [0.4, 1.14, 0.22], [0.44, 1.05, 0.4]].map(([x, y, z]) => [x - Math.abs(z) * 0.28, y, z]), 0.018),
        box(0.4, 0.2, 0.26, 0.02, 0.38, 0), new THREE.CylinderGeometry(0.11, 0.11, 0.3, 28).rotateX(PI / 2).translate(-0.02, 0.4, 0), ...[0, 1, 2, 3, 4, 5].map((i) => box(0.2, 0.018, 0.22, 0, 0.5 + i * 0.038, 0).rotateZ(-0.12).translate(0.05, 0, 0)), box(0.13, 0.24, 0.16, 0.1, 0.6, 0), new THREE.ExtrudeGeometry(seat, { depth: 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 4 }).translate(0, 0, -0.1),
        tube([[-0.42, 0.33, 0.18], [-0.86, 0.46, 0.2]], 0.052, 2), ...side((s) => [tube([[0.335, 1.052, s * 0.385], [0.29, 1.045, s * 0.5]], 0.027, 2)])], { roughness: 0.5 }],
      ["body", [tank, new THREE.TorusGeometry(0.375, 0.05, 10, 30, 1.25).scale(1, 1, 1.5).rotateZ(1.0).translate(0.76, 0.36, 0), new THREE.TorusGeometry(0.4, 0.05, 10, 30, 1.1).scale(1, 1, 1.7).rotateZ(1.35).translate(-0.74, 0.36, 0), box(0.24, 0.17, 0.25, -0.16, 0.7, 0), new THREE.SphereGeometry(0.115, 28, 18).scale(0.85, 1, 1).translate(0.57, 0.95, 0)], { roughness: 0.3 }],
      ["lamp", [new THREE.CircleGeometry(0.09, 28).rotateY(PI / 2).translate(0.672, 0.95, 0)], {}],
    ]
    for (const [name, geos, o] of kit) add(merge(geos), std(name, o), { cast: true, parent: m })
    const lean = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9).rotateX(-PI / 2).translate(0, 0.012, 0), new THREE.MeshBasicMaterial({ map: blob(240, 90, 20, 30), transparent: true, depthWrite: false })); m.add(lean)
    m.scale.setScalar(2.5); m.position.set(0, G, 0.25)
    models.push({ g, see: 5.8, wide: 8.9, aim: [0, 1.05, 0.2], el: 0.26, az: (p) => mix(0.75, 0.28, ease(p * 1.2)), play() {}, labels: (p) => [
      { frame: ramp(p, 0.2, 0.44) },
      { from: "up", name: ramp(p, 0.56, 0.74), text: "From:", then: "anonymous", dark: true, x: 0.5, y: 0.9, mid: true, show: ramp(p, 0.4, 0.5) },
    ] })
  }

  /* ---------- light and dark: the same evening as the town ---------- */
  const looks = {
    light: { road: "#7c7c7c", slab: "#d4d4d4", grass: "#959595", path: "#dadada", mark: "#e0e0e0", trim: "#f2f2f2", wall: "#e2e2e2", roof: "#4a4a4a", door: "#2b2b2b", leaf: "#565656", trunk: "#3a3a3a", lamp: "#ffffff", car: "#c8c8c8", body: "#dcdcdc", frame: "#1d1d1d", tyre: "#101010", rim: "#c8c8c8", metal: "#b4b4b4", glass: "#060606", pin: "#101010", off: "#2e2e2e", lift: 1.0, dim: 0.62, hemi: 1.3, sun: 2.6, env: 0.75, table: 0.3, ring: "#ffffff", fog: "#f4f4f4" },
    dark: { road: "#343434", slab: "#7a7a7a", grass: "#4c4c4c", path: "#8a8a8a", mark: "#a8a8a8", trim: "#cfcfcf", wall: "#a3a3a3", roof: "#2a2a2a", door: "#151515", leaf: "#3e3e3e", trunk: "#1c1c1c", lamp: "#ffffff", car: "#dedede", body: "#d4d4d4", frame: "#121212", tyre: "#080808", rim: "#b0b0b0", metal: "#a0a0a0", glass: "#030303", pin: "#101010", off: "#161616", lift: 1.4, dim: 0.5, hemi: 0.85, sun: 2.8, env: 0.7, table: 0.6, ring: "#ffffff", fog: "#8f8f8f" },
  }
  for (const n of ["metal", "car", "rim", "body", "frame"]) for (const m of paint[n]) m.envMap = shine
  let look = looks.light, ink = "#000", cast = ""
  const setLook = (dark) => {
    look = looks[dark ? "dark" : "light"]; unlit.set(look.off); ink = getComputedStyle(stage).color
    for (const [name, list] of Object.entries(paint)) for (const m of list) { m.color.set(look[name] ?? "#888"); if (m.envMap) m.envMapIntensity = SHINE * look.env * (name === "car" || name === "body" ? 0.6 : 1) }
    hemi.intensity = look.hemi; sun.intensity = look.sun; for (const m of soft) m.opacity = look.table
    scene.traverse((o) => { if (o.renderOrder === 5) o.material.color.set(look.ring); if (o.renderOrder === 4) o.material.color.set(look.fog) })
  }
  const v = new THREE.Vector3(), aim = new THREE.Vector3()
  const pill = (c, x, y, w, h, dark) => { c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fillStyle = dark ? "#151515" : "#fafafa"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = dark ? "#fafafa" : "#151515"; c.stroke() }
  const context = canvas.getContext("2d")
  // Draws model i at moment p (0 to 1). `here` is how far it has arrived: it turns and grows into place, and out again
  function draw(i, p, turn, here) {
    const m = models[i], c = context, dpr = min(2, max(1.5, devicePixelRatio || 1)), w = canvas.clientWidth, h = canvas.clientHeight, W = Math.round(w * dpr), H = Math.round(h * dpr)
    if (!W || !H) return
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; renderer.setSize(W, H, false) }
    for (const k of models) k.g.visible = k === m
    u.uArea.value.set(0, 0, 0); const on = m.play(p) || 0; u.uDim.value = mix(1, look.dim, on); u.uLift.value = mix(1, look.lift, on)
    const az = m.az(p) + turn + (1 - here) * 0.9, el = m.el, see = max(m.see, (m.wide / w) * h) / mix(0.7, 1, here), half = Math.tan((24 * PI) / 360), d = see / 2 / half
    aim.set(...m.aim); camera.fov = 24; camera.aspect = w / h; camera.position.set(cos(el) * sin(az), sin(el), cos(el) * cos(az)).multiplyScalar(d).add(aim); camera.lookAt(aim); camera.near = max(0.5, d - 20); camera.far = d + 30; camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    const casts = `${i},${m.casts?.(p) ?? 0}` // the sun never moves, so shadows change only with the model, or while something in it moves
    if (casts !== cast) { cast = casts; renderer.shadowMap.needsUpdate = true }
    uSize.value.set(W, H); renderer.clear(); renderer.render(scene, camera)
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = min(1, here * 2); c.drawImage(gl, 0, 0); c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0)
    const ch = min(h, w * 0.61), cy = (h - ch) / 2 // the part of a tall picture that the model fills
    const f = clamp(w * 0.044, 13, 20), tall = f * 2.3, pad = f * 1.05
    for (const l of m.labels(p)) {
      if (l.frame !== undefined) { // the photo's corners, closing in on the bike
        if (l.frame <= 0) continue
        const out = (1 - l.frame) * w * 0.05, bw = min(w * 0.74, ch * 1.25), bh = ch * 0.7, x0 = (w - bw) / 2 - out, x1 = (w + bw) / 2 + out, a = cy + ch * 0.05 - out, b = a + bh + 2 * out, n = f * 1.7
        c.strokeStyle = ink; c.lineWidth = max(3, f * 0.24); c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = 1
        for (const [x, y, sx, sy] of [[x0, a, 1, 1], [x1, a, -1, 1], [x0, b, 1, -1], [x1, b, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * n, y); c.lineTo(x, y); c.lineTo(x, y + sy * n); c.stroke() }
        continue
      }
      if (!l.show) continue
      c.font = `600 ${f}px ${F}`; c.textBaseline = "middle"; c.textAlign = "left"
      const tw = l.dots !== undefined ? f * 2.4 : c.measureText(l.text).width + (l.then ? c.measureText(" " + l.then).width : 0), bw = tw + 2 * pad; let x, y, stem = 0
      if (l.at) { v.set(...l.at).project(camera); stem = l.plain ? 0 : f * 1.6; x = ((v.x + 1) / 2) * w - bw / 2; y = ((1 - v.y) / 2) * h - (l.plain ? tall / 2 : tall + stem); x = clamp(x, 6, w - bw - 6); y = max(4, y) }
      else { x = l.mid ? l.x * w - bw / 2 : l.x < 0.5 ? l.x * w : l.x * w - bw; y = cy + (l.mid ? l.y * ch - tall / 2 : l.y * ch) }
      const k = 0.6 + 0.4 * l.show, ox = l.from === "left" ? x + pad : l.from === "right" ? x + bw - pad : x + bw / 2, oy = l.at ? y + tall + stem : y + tall
      c.save(); c.translate(ox, oy); c.scale(k, k); c.translate(-ox, -oy)
      if (stem) { const sx = ((v.x + 1) / 2) * w; c.strokeStyle = "#fafafa"; c.lineWidth = 5; c.beginPath(); c.moveTo(sx, y + tall); c.lineTo(sx, y + tall + stem); c.stroke(); c.strokeStyle = "#151515"; c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.arc(sx, y + tall + stem, 5.5, 0, 7); c.fillStyle = "#151515"; c.fill(); c.lineWidth = 2; c.strokeStyle = "#fafafa"; c.stroke() }
      pill(c, x, y, bw, tall, l.dark); c.fillStyle = l.dark ? "#fafafa" : "#151515"
      if (l.dots !== undefined) for (let n = 0; n < 3; n++) { c.beginPath(); c.arc(x + pad + f * (0.35 + n * 0.85), y + tall / 2 - max(0, sin(l.dots * 4 * PI - n * 0.9)) * f * 0.25, f * 0.2, 0, 7); c.fill() }
      else { c.fillText(l.text, x + pad, y + tall / 2 + 1)
        if (l.then) { const nx = x + pad + c.measureText(l.text + " ").width, nw = c.measureText(l.then).width; c.save(); c.beginPath(); c.rect(nx - 2, y + 3, nw + 6, tall - 6); c.clip(); const t = l.name * tall; c.fillStyle = "#9a9a9a"; c.beginPath(); c.roundRect(nx, y + tall / 2 - f * 0.28 - t, nw * 0.86, f * 0.56, f * 0.28); c.fill(); c.fillStyle = "#fafafa"; c.fillText(l.then, nx, y + tall / 2 + 1 + tall - t); c.restore() } }
      c.restore()
    }
  }

  /* ---------- scroll position to model and moment ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)"), wide = matchMedia("(min-width: 60rem), (min-width: 35rem) and (max-height: 34rem)")
  let at = -1, p = 0, turn = 0, want = 0, running = false, ready = false, last = 0, shown = ""
  function where() {
    const line = innerHeight * (wide.matches ? 0.5 : 0.78), found = parts.findIndex((x) => x.getBoundingClientRect().bottom > line), n = found < 0 ? parts.length - 1 : found, r = parts[n].getBoundingClientRect()
    return { n, t: clamp((line - r.top) / r.height) }
  }
  function wake() { if (running || !ready) return; running = true; last = performance.now(); requestAnimationFrame(frame) }
  function frame(now) {
    if (signal.aborted) return
    const r = stage.getBoundingClientRect(), seen = r.bottom > -50 && r.top < innerHeight + 50
    if (!seen) { running = false; return }
    const dt = clamp((now - last) / 1000, 0.001, 0.05), { n, t } = where(), goal = still.matches ? 1 : clamp((t - 0.06) * 1.5); last = now
    if (n !== at) { p = goal; at = n; canvas.setAttribute("aria-label", SAYS[n]) }
    p += (goal - p) * (still.matches ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(goal - p) < 0.002) p = goal
    turn += (want - turn) * (still.matches ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(want - turn) < 0.001) turn = want
    // Each model gives way to the next as the words change over. The first is there from the start, and the last stays
    const here = still.matches ? 1 : ease(min(n ? t / 0.07 : 1, n < parts.length - 1 ? (1 - t) / 0.07 : 1))
    const key = [n, p.toFixed(4), turn.toFixed(4), here.toFixed(3), canvas.clientWidth, canvas.clientHeight, root.dataset.theme].join()
    if (key !== shown) { shown = key; draw(n, p, turn, here) }
    if (p !== goal || turn !== want) requestAnimationFrame(frame); else running = false
  }
  listen(window, "scroll", wake, { passive: true }); listen(window, "resize", wake); listen(still, "change", wake)
  // A mouse moving over the stage turns the model a little
  listen(stage, "pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = stage.getBoundingClientRect(); want = ((e.clientX - r.left) / r.width - 0.5) * -0.9; wake() })
  listen(stage, "pointerleave", () => { want = 0; wake() })
  const theme = new MutationObserver(() => { setLook(root.dataset.theme === "dark"); wake() }); theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] })
  listen(gl, "webglcontextlost", () => { ready = false; section.classList.remove("is-3d"); section.classList.add("is-flat") }) // the drawings take over

  setLook(root.dataset.theme === "dark"); stage.append(canvas)
  await pause()
  await renderer.compileAsync(scene, camera)
  for (let i = 0; i < models.length; i++) { await pause(); draw(i, 1, 0, 1) } // ready before any is shown, so nothing stutters on the way
  await pause()
  ready = true; wake()
  return () => { theme.disconnect(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove() }
}
