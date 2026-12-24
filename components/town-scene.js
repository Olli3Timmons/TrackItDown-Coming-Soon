import * as THREE from "three"
import { townKit } from "@/components/town-kit"
import { loadShapes } from "@/components/town-load"
import { pacer } from "@/components/town-pace"
import { CAR, CARD, CORNER, G, P, SPOT, SX, SZ, THICK, townPlan } from "@/components/town-plan"

// Builds and runs the scene in `story` (components/town-story.tsx), drawing only while something moves. It is made in short
// steps, so scrolling stays smooth on a phone while it gets ready. `signal` ends it when the visitor leaves the page.
export async function startTown(story, signal, waited) {
  const at$ = (name) => story.querySelector(name)
  const view = at$(".story__view"), stage = at$(".story__stage"), root = document.documentElement
  const listen = (target, type, run, options) => target.addEventListener(type, run, { ...options, signal })
  const pace = pacer(signal, waited)
  const F = getComputedStyle(document.body).fontFamily
  await Promise.all([600, 500, 400].map((w) => document.fonts.load(`${w} 20px ${F}`))).catch(() => {})
  signal.throwIfAborted(); await pace()
  const canvas = document.createElement("canvas")
  canvas.tabIndex = 0
  canvas.setAttribute("role", "img")
  const wideScreen = matchMedia("(min-width: 60rem) and (min-aspect-ratio: 6/5), (min-width: 35rem) and (max-height: 34rem) and (min-aspect-ratio: 3/2)") // the same as in the styles
  view.append(canvas)
  await new Promise((next) => requestAnimationFrame(() => setTimeout(next))); signal.throwIfAborted() // the browser lays the page out by itself first
  // Made at its full size, because changing that later stops the page until the graphics chip has caught up
  const sharpest = (w, h) => Math.min(Math.max(devicePixelRatio || 1, 1.5), wideScreen.matches ? 2 : 1.75, Math.sqrt(3.4e6 / (w * h)))
  { const { width, height } = canvas.getBoundingClientRect(), k = sharpest(width, height); if (width && height) { canvas.width = Math.floor(width * k); canvas.height = Math.floor(height * k) } }
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false }) ?? undefined
  await pace()
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production" // asking holds the page up, and nobody reads the answer
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.autoClear = false
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 400)

  await pace()
  const shapes = await loadShapes(); signal.throwIfAborted()
  await pace()
  const kit = townKit(renderer, scene, shapes)
  const { PI, sin, cos, abs, min, max, hypot, clamp, mix, ease, ramp, track, sheet, blob, paint, u, town, rising, std, add } = kit

  u.uArea.value.set(CAR.x, CAR.z, 0)
  const bank = { south: new THREE.Group(), north: new THREE.Group() }; scene.add(bank.south, bank.north) // the far bank rises out of the glass as one piece

  /* ---------- the ground and the bridge. Each shape is made in town-shapes.js, and dressed here ---------- */
  add(shapes.bay, std("bay", {}, {}), { parent: bank.south })
  for (const side of ["south", "north"]) for (const name of ["road", "slab", "grass", "path", "mark"]) if (shapes[`${side}-${name}`]) add(shapes[`${side}-${name}`], std(name, {}, { ground: true, north: side === "north", up: { road: "road", slab: "paving" }[name] }), { parent: bank[side] })
  add(shapes.bridge, std("road", {}, {}), { parent: bank.north })
  add(shapes.rail, std("rail", {}, {}), { cast: true, parent: bank.north })

  await pace()
  /* ---------- homes ---------- */
  const WHITE = new THREE.Color("#fff"), { homes, panes, trees } = townPlan()
  const sets = []
  const castOnly = [0, 1].map(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); castOnly[1].onBeforeCompile = rising
  const many = (geo, mat, n, { cast = true, parent = bank.south, tinted = false } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, n); m.customDepthMaterial = castOnly[0]; m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m)
    if (tinted) m.setColorAt(0, WHITE) // before its program is prepared, or a second one is needed
    return m
  }
  const tint = new THREE.Color(), T4 = THREE.Matrix4
  // One shape made of every home's `part` on one bank. `tone` shades each home a little differently
  const estate = async (north, part, tone) => {
    const list = homes.filter((h) => h.north === north).sort((a, b) => a.kind.localeCompare(b.kind)), shape = (h) => shapes[`${h.kind}-${part}`], total = (n) => list.reduce((sum, h) => sum + n(shape(h)), 0), points = total((g) => g.attributes.position.count)
    const [pos, nor, col] = [0, 1, 2].map(() => new Float32Array(points * 3)), far = new Float32Array(points), tri = new Uint32Array(total((g) => (g.index ?? g.attributes.position).count)); let o = 0, t = 0
    for (const h of list) {
      const geo = shape(h), p = geo.attributes.position.array, n = geo.attributes.normal.array, c = cos(h.turn), s = sin(h.turn), first = o / 3, corners = (geo.index ?? geo.attributes.position).count
      for (let i = 0; i < corners; i++) tri[t++] = first + (geo.index ? geo.index.array[i] : i)
      col.fill(tone?.(h) ?? 1, o, o + p.length); far.fill(h.far, first, first + p.length / 3)
      for (let k = 0; k < p.length; k += 3, o += 3) { pos[o] = p[k] * c + p[k + 2] * s + h.x; pos[o + 1] = p[k + 1] * h.tall + P; pos[o + 2] = p[k + 2] * c - p[k] * s + h.z; nor[o] = n[k] * c + n[k + 2] * s; nor[o + 1] = n[k + 1] / h.tall; nor[o + 2] = n[k + 2] * c - n[k] * s }
      await pace()
    }
    const g = new THREE.BufferGeometry(); for (const [name, values, size] of [["position", pos, 3], ["normal", nor, 3], ["aFar", far, 1], ...(tone ? [["color", col, 3]] : [])]) g.setAttribute(name, new THREE.BufferAttribute(values, size)); g.setIndex(new THREE.BufferAttribute(tri, 1)); return g
  }
  for (const p of panes) { const [x, y, z, w, h, t] = p.window; p.at = new T4().makeRotationY(t).setPosition(x + sin(t) * 0.022, y, z + cos(t) * 0.022).multiply(new T4().makeScale(w, h, 1)) }
  for (const north of [false, true]) {
    const opt = { north, wall: true, rise: true }, parent = bank[north ? "north" : "south"]
    for (const [geo, mat, cast] of [[() => estate(north, "walls", (h) => h.tone), std("wall", { vertexColors: true }, { ...opt, up: "brick" }), true], [() => estate(north, "roof", (h) => 0.86 + h.when * 0.3), std("roof", { vertexColors: true }, { ...opt, up: "slate" }), true], [() => estate(north, "trim"), std("trim", {}, opt), !north], [() => estate(north, "doors"), std("door", { roughness: 0.5 }, opt), false]]) {
      const m = add(await geo(), mat, { cast, parent }); m.customDepthMaterial = castOnly[1]; sets.push(m)
      await pace()
    }
  }
  const glassSets = [false, true].map((north) => { const list = panes.filter((p) => p.home.north === north); return { list, mesh: many(new THREE.PlaneGeometry(1, 1), town(new THREE.MeshBasicMaterial({ toneMapped: false }), { north, pane: true }), list.length, { cast: false, tinted: true, parent: bank[north ? "north" : "south"] }) } })
  const planMats = ["south", "north"].map((side) => add(shapes[`${side}-plan`], std("plan", { transparent: true, depthWrite: false }, {}), { parent: bank[side] }).material)
  // The river's own shade on the map
  const water = add(shapes.water, town(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })), { receive: false, parent: bank.south })

  // Light from each lit front window falls softly on the pavement, and stops at the kerb
  const spills = homes.filter((h) => h.far < 11.6 && hypot(h.x + sin(h.turn) * 1.1 - CAR.x, h.z + cos(h.turn) * 1.1 - CAR.z) > 1.5).map((h) => panes.filter((p) => p.home === h && p.lit && p.front).sort((a, b) => a.size[1] - b.size[1])[0]).filter(Boolean)
  const pool = sheet(128, 128, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.shadowColor = "#fff"; g.shadowBlur = 16; g.shadowOffsetX = 999
    g.beginPath(); g.moveTo(w * 0.34 - 999, -30); g.lineTo(w * 0.2 - 999, h); g.lineTo(w * 0.8 - 999, h); g.lineTo(w * 0.66 - 999, -30); g.fill(); g.shadowColor = "transparent"
    const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(0.9, "#000"); g.fillStyle = f; g.fillRect(0, 0, w, h)
  })
  const spill = many(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }), spills.length, { cast: false, tinted: true }); spill.receiveShadow = false; spill.renderOrder = 2
  for (const p of spills) { const z0 = p.size[3] + (p.size[1] < 0.8 ? 0.02 : 0.2); p.pool = new T4().makeScale(p.size[0] * 2.6, 1, (1.9 - z0) * (0.85 + p.pick * 0.3)).setPosition(p.size[2], 0.014, z0) }

  await pace()
  /* ---------- trees, garden walls, lamps ---------- */
  for (const side of ["south", "north"]) planMats.push(add(shapes[`${side}-planTree`], std("planTree", { transparent: true, depthWrite: false }, {}), { parent: bank[side] }).material) // round trees on the map
  const { crown, trunk } = kit
  const woods = [false, true].map((north) => { const list = trees.filter((t) => t.north === north), at = { parent: bank[north ? "north" : "south"] }; return { list, meshes: [many(crown, std("leaf", {}, { north, wall: true }), list.length, at), many(trunk, std("trunk", {}, { north }), list.length, at)] } })
  // Low walls in front of the homes with a gap at each door, and street lamps
  const fences = [false, true].map((north) => {
    const f = new THREE.Group(); f.position.y = P; bank[north ? "north" : "south"].add(f)
    const side = north ? "north" : "south"
    add(shapes[`${side}-fence`], std("fence", {}, { north }), { cast: true, parent: f })
    add(shapes[`${side}-post`], std("post", {}, { north }), { cast: true, parent: f })
    add(shapes[`${side}-lamp`], std("lamp", {}, { north }), { parent: f })
    return f
  })

  await pace()
  // Soft darkness on the ground around everything that stands on it
  u.uAo.value = sheet(512, 1096, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h); const k = w / 14
    const blot = (x, z, bw, bd, blur, a) => { g.shadowColor = `rgba(255,255,255,${a})`; g.shadowBlur = blur * k; g.shadowOffsetX = 5000; g.fillStyle = "#fff"; g.fillRect(w / 2 + (x - bw / 2) * k - 5000, h / 2 + (z - bd / 2) * k, bw * k, bd * k) }
    const foot = { terrace: [1.05, 1.5], semi: [2.5, 1.5], chapel: [1.5, 2.1] }
    for (const h of homes) { const [a, b] = foot[h.kind], side = abs(sin(h.turn)) > 0.5; for (const [blur, o] of [[1.3, 0.55], [0.4, 0.7]]) blot(h.x, h.z, side ? b : a, side ? a : b, blur, o) }
    for (const t of trees) blot(t.x, t.z, 0.35 * t.s, 0.35 * t.s, 0.8, 0.8)
  })
  u.uAo.value.colorSpace = THREE.NoColorSpace

  await pace()
  /* ---------- the car ---------- */
  const { car, under, uGone } = await kit.makeCar(pace); car.position.set(CAR.x, G, CAR.z); car.rotation.y = CAR.turn; car.scale.setScalar(0.42); scene.add(car)

  await pace()
  /* ---------- the phone ---------- */
  add(shapes.frame, std("metal", { roughness: 0.24, metalness: 1 }))
  add(shapes.back, std("back", { roughness: 0.35 }))
  add(shapes.keys, std("metal", { roughness: 0.24, metalness: 1 }))
  add(shapes.bands, std("band", { roughness: 0.6 }))
  add(shapes.glass, std("glass", { roughness: 0.5 }, { glass: true }), { receive: false })
  const hole = add(new THREE.CircleGeometry(0.27, 32).rotateX(-PI / 2).translate(0, 0, -SZ + 0.85), new THREE.MeshBasicMaterial({ color: 0 }), { receive: false })
  // Its back: the mark and two lenses
  const logo = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s / 640, s / 640); g.translate(-205, -173); g.fillStyle = "#fff"; for (const r of [[237, 218, 550, 166], [429, 218, 166, 550]]) { g.beginPath(); g.roundRect(...r, 83); g.fill() } g.beginPath(); g.arc(736, 691, 77, 0, 7); g.fill(); g.restore() }
  const show = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }))
  const mark = show(3.2, 3.2, sheet(256, 256, (g) => logo(g, 0, 0, 256))); mark.rotation.z = PI; mark.position.set(0, -THICK - 0.02, -4); scene.add(mark)
  const eyes = add(shapes.eyes, std("lens", { roughness: 0.15 }))
  // Its soft shadow on the table. It dies away before the picture's lower edge, so that edge never shows
  const table = add(new THREE.PlaneGeometry(23, 39).rotateX(-PI / 2).translate(1.1, -THICK - 0.5, 0.7), new THREE.MeshBasicMaterial({ map: blob(416, 672, 40, 70), transparent: true, depthWrite: false }), { receive: false })
  const uBase = { value: new THREE.Vector2() } // where that edge is, and how far above it the shadow is full
  table.material.onBeforeCompile = (s) => { s.uniforms.uBase = uBase; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec2 uBase;").replace("#include <opaque_fragment>", "diffuseColor.a *= smoothstep(uBase.x, uBase.x + uBase.y, gl_FragCoord.y);\n#include <opaque_fragment>") }

  await pace()
  /* ---------- the lock screen: the time and the alert stand up off the glass to face you ---------- */
  const TILT = 0.4
  const clock = show(8, 2.88, sheet(1000, 360, (g, w) => { g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `600 370px ${F}`; g.letterSpacing = "-10px"; g.fillText("22:06", w / 2, 310) }))
  clock.renderOrder = 3; clock.rotation.x = TILT; clock.position.set(0, 0.03 + sin(TILT) * 1.1, -11.5); scene.add(clock)
  const { w: NW, h: NH } = CARD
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
    new THREE.Mesh(shapes.card, new THREE.MeshStandardMaterial({ color: "#cfcfcf", roughness: 0.6 })),
    Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(NW, NH).translate(0, NH / 2, 0.005), new THREE.MeshBasicMaterial({ map: cardFace, transparent: true, toneMapped: false })), { renderOrder: 4 }),
  )

  await pace()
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

  await pace()
  /* ---------- light: a low evening sun, and a small studio for the glass, metal and paint to reflect ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1), sun = new THREE.DirectionalLight(0xffffff, 2)
  renderer.shadowMap.autoUpdate = false; sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2.2
  scene.add(hemi, sun, sun.target)
  // The studio's reflections, worked out beforehand: doing it here held the page up for two seconds. The picture stores a
  // fifth of the brightness, so SHINE puts it back.
  const SHINE = 5, shine = await new THREE.TextureLoader().loadAsync("/images/town/studio.webp")
  shine.mapping = THREE.CubeUVReflectionMapping; shine.colorSpace = THREE.SRGBColorSpace; shine.generateMipmaps = false; shine.minFilter = THREE.LinearFilter
  for (const n of ["metal", "back", "car", "rim", "lens"]) for (const m of paint[n]) m.envMap = shine

  await pace()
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
  await pace()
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
    for (const [name, list] of Object.entries(paint)) for (const mat of list) { mat.color.set(look[name]); mat.userData.plan?.value.set(name === "glass" ? look.glass : look.map[name] ?? look.map[planOf[name] ?? "building"]); if (mat.envMap) mat.envMapIntensity = SHINE * look.env * (name === "car" ? 0.6 : 1) }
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
  let W = 1, H = 1, strip = 0, lowEdge = [[0, 1]], lastVis = 0, ratio = 1, lastUp = -1, lastPop = "", lastGlow = "", lastCast = ""

  // On phones the picture's lower edge and the row of buttons move together. They are set directly, because a CSS variable on
  // the stage would restyle everything in it on every frame
  function showTo(y) {
    const wide = wideScreen.matches || !y
    view.style.clipPath = wide ? "" : `inset(0 0 calc(100% - ${y - 1}px) 0)`
    turnBox.style.transform = wide ? "" : `translateY(${y - (strip || 56)}px)`
    if (document.activeElement === canvas) stage.style.setProperty("--vis", `${y}px`) // for its focus outline
  }

  const standing = [...sets, ...fences, ...glassSets.map((s) => s.mesh), ...woods.flatMap((w) => w.meshes)] // hidden once the map lies flat
  function pose(q, moving = false) {
    /* the town: up out of the glass, flat for the map, up again, flat again. The far bank comes up standing, all in one piece */
    const upright = track(q, [[2.62, 1], [2.96, 0], [3.35, 0], [3.95, 1], [4.2, 1], [4.75, 0]]), reach = track(q, [[1.3, 0], [2, 11.4]]), north = ramp(q, 1.14, 1.5), plan = ramp(q, 2.66, 2.98) * (1 - ramp(q, 3.32, 3.66)) + ramp(q, 4.42, 4.78)
    const stand = (far) => max(0.018, ease(clamp(upright * 1.5 - (far / 22) * 0.5)))
    const early = 1 - ramp(q, 0.18, 0.34), clear = 0.02 + 0.98 * (1 - ramp(q, 0.2, 0.5) * (1 - ramp(q, 1.3, 1.7))) // trees in front of the parked car fold down while the camera is low
    // Homes, trees and lights each change at their own moments, so each is only worked out again when it has to be
    const pop = [upright, clear, plan].join(), glow = [upright, reach, early].join(), flatNow = plan >= 0.99
    if (upright !== lastUp || stale) {
      lastUp = upright
      for (const h of homes) { h.m ??= new T4(); h.m.makeRotationY(h.turn).setPosition(h.x, P, h.z).multiply(M.makeScale(1, stand(h.far) * h.tall, 1)) }
      u.uUp.value = upright
      for (const { list, mesh } of glassSets) { list.forEach((p, i) => mesh.setMatrixAt(i, M.multiplyMatrices(p.home.m, p.at))); mesh.instanceMatrix.needsUpdate = true }
      spills.forEach((p, i) => spill.setMatrixAt(i, M.multiplyMatrices(p.home.m, p.pool))); spill.instanceMatrix.needsUpdate = true
      for (const f of fences) f.scale.y = max(0.02, ease(upright))
      u.uPop.value = ease(upright)
    }
    if (glow !== lastGlow || stale) {
      lastGlow = glow
      const lit = (p) => clamp((reach * 1.12 - p.home.far * 0.92 - p.pick * 1.6) / 0.3) // one after another, not street by street
      for (const { list, mesh } of glassSets) { list.forEach((p, i) => mesh.setColorAt(i, tint.copy(unlit).multiplyScalar(0.7 + p.pick * 0.6).lerp(WHITE, max(p.lit && p.home.far < 11.6 ? lit(p) : 0, p.early ? early : 0)))); mesh.instanceColor.needsUpdate = true }
      spills.forEach((p, i) => spill.setColorAt(i, tint.setScalar(look.spill * lit(p) * ease(upright)))); spill.instanceColor.needsUpdate = true
    }
    if (pop !== lastPop || stale) {
      lastPop = pop
      for (const { list, meshes } of woods) { list.forEach((t, i) => { const k = t.s * (t.front ? clear : 1) * (1 - plan * 0.98); M.makeScale(k, stand(t.far) * k, k).setPosition(t.x, P, t.z); for (const m of meshes) m.setMatrixAt(i, M) }); for (const m of meshes) m.instanceMatrix.needsUpdate = true }
    }
    for (const m of standing) m.visible = !flatNow
    spill.visible = reach > 0 && !flatNow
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
    paint.metal[0].envMapIntensity = SHINE * look.env * mix(1, 0.45, ramp(q, 0.2, 0.5) * (1 - ramp(q, 1.05, 1.5))) // close up, the frame stays quieter than the street

    /* camera */
    const wide = wideScreen.matches, s = shots[wide ? "wide" : "tall"]
    const facingYou = ramp(q, 2.45, 2.75) * (1 - ramp(q, 3.2, 3.5)) + ramp(q, 4.45, 4.75) // then your turning goes round the phone's long side
    // Turning it anywhere else also steps back to show the whole phone, clear of the words
    const az = track(q, s.az) + spin.a * (1 - facingYou), long = abs(sin(az)) // how far it lies along the window
    const back = ease((1 - cos(spin.a)) / 0.134) * (1 - facingYou), whole = { tx: 0, ty: 0, tz: 0, see: wide ? 35 + 10 * long : 29, sx: wide ? 0.44 - 0.08 * long : 0, sy: 0, open: 8 }
    const at = (n) => n in whole ? mix(track(q, s[n]), whole[n], back) : track(q, s[n])
    const el = clamp(at("el") + spin.tilt * (1 - facingYou), 0.1, PI / 2), roll = at("roll") - spin.a * facingYou
    const vis = wide ? H + strip : track(q, lowEdge), Hv = vis - strip // on phones the picture's lower edge moves, so the camera frames only what shows
    if (vis !== lastVis) { lastVis = vis; if (ready && canvas.style.display !== "none") showTo(vis) }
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
    const near = moving && !wide ? Math.round(q * 16) / 16 : q // in small steps on a moving phone, so they aren't all drawn again on every frame
    const cover = mix(track(near, [[0, 17], [1, 7.5], [2, 17]]), 17, back)
    sun.target.position.set(track(near, [[0, 0], [1, CAR.x + 2], [2, 0]]), 0, track(near, [[0, 0], [1, CAR.z - 1], [2, 0]])).multiplyScalar(1 - back); sun.position.copy(sun.target.position).add(v3.set(-24, 20, 13)); sun.target.updateMatrixWorld()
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
  let finest = 1, detail = 1, slow = 0, rest = 0
  function sharpen(k) {
    if (ratio === finest * k) return
    ratio = finest * k
    const w = Math.floor(W * ratio), h = Math.floor(H * ratio); if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    film.setSize(w, h); lens.px.value.set(1 / (W * ratio), 1 / (H * ratio))
  }
  function measure() {
    const rect = canvas.getBoundingClientRect(), wide = wideScreen.matches, px = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0
    strip = px(story, "--row")
    // On phones each section has its own stage height, lower still if its words need the room. All are cleared, then all read,
    // then all set, because going back and forth makes the browser lay the page out again each time
    const owners = parts.map((p, i) => (i ? p : story)); for (const el of owners) el.style.removeProperty("--stage")
    const heights = wide ? parts.map(() => 0) : owners.map((el, i) => { const screen = px(el, "--screen") || innerHeight; return Math.round(min(px(el, "--stage"), max(screen * 0.3, screen - blocks[i].offsetHeight - (i ? 44 : 32)))) })
    if (!wide) owners.forEach((el, i) => el.style.setProperty("--stage", `${heights[i]}px`))
    lowEdge = [[0, heights[0]], [0.55, heights[1]], ...heights.slice(1).map((h, i) => [i + 1, h])]
    if (rect.width && rect.height && (rect.width !== W || rect.height !== H)) {
      W = rect.width; H = rect.height; finest = sharpest(W, H)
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
  let ready = false, q = 0, running = false, last = 0, told = -1
  function wake() {
    if (running || !ready) return // drawing before the shaders are ready would stop the page while they finish
    clearTimeout(rest)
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
    if (moving || spin.held) sharpen(detail)
    pose(q, moving); draw(moving)
    if (wideScreen.matches) { const t = turnBox.getBoundingClientRect(); turnBox.classList.toggle("is-away", blocks.some((b) => { const r = b.getBoundingClientRect(); return r.right > t.left && r.top < t.bottom + 12 && r.bottom > t.top - 12 })) }
    if (moving) requestAnimationFrame(frame)
    else {
      running = false
      // Changing sharpness costs a frame, so it waits until the scrolling has really stopped
      if (ratio !== finest && !spin.held) rest = setTimeout(() => { if (!running && !signal.aborted) { sharpen(1); pose(q); draw() } }, 200)
    }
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
  listen(canvas, "focus", () => stage.style.setProperty("--vis", `${lastVis}px`))
  listen(canvas, "webglcontextlost", () => { story.classList.remove("is-3d"); canvas.style.display = "none"; showTo(0) })
  listen(canvas, "webglcontextrestored", () => { story.classList.add("is-3d"); canvas.style.display = ""; lastVis = 0; stale = true; wake() })

  const theme = new MutationObserver(setLook); theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] })
  listen(still, "change", wake)
  const sizes = new ResizeObserver(measure); sizes.observe(document.body); sizes.observe(canvas)
  listen(window, "resize", measure)
  await pace()
  setLook(); await pace(); measure(); await pace()
  // Gets every scene ready before any is shown, so nothing stutters on the first scroll
  await pace()
  // Shadows, the lens and the pins too: a program first met while drawing stops the page until it is ready
  const casters = new THREE.Scene(), plain = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  scene.traverse((o) => {
    if (!o.castShadow || !o.isMesh) return
    const m = o.clone(false); m.material = o.customDepthMaterial ??= plain; m.material.side = o.material.side === THREE.DoubleSide ? THREE.DoubleSide : THREE.BackSide; casters.add(m)
  })
  const materials = new Set()
  const prepare = async (from, into = from) => { const list = []; from.traverse((o) => o.material && list.push(o)); for (const o of list) { for (const m of renderer.compile(o, camera, into)) materials.add(m); await pace() } }
  renderer.setRenderTarget(film); await prepare(scene); await prepare(casters, scene)
  renderer.setRenderTarget(null); await prepare(lensScene); await prepare(pins)
  // The graphics chip makes the programs by itself. Then what the first drawing would do all at once is done a piece at a time
  const program = (m) => renderer.properties.get(m).currentProgram
  while ([...materials].some((m) => !program(m).isReady())) { await new Promise((next) => setTimeout(next, 10)); signal.throwIfAborted() }
  for (const m of materials) { program(m).getUniforms(); program(m).getAttributes(); await pace() }
  for (const t of [...kit.sheets, shine]) { renderer.initTexture(t); await pace() }
  // A few things at a time, each on a layer of its own, so their shapes are handed over in turns as well
  const solid = [], FEW = 5; scene.traverse((o) => o.isMesh && solid.push(o))
  pose(0); hemi.layers.enable(1); sun.layers.enable(1); camera.layers.set(1); renderer.setRenderTarget(film)
  for (let i = 0; i < solid.length; i += FEW) { const few = solid.slice(i, i + FEW); for (const o of few) o.layers.enable(1); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); for (const o of few) o.layers.disable(1); await pace() }
  hemi.layers.disable(1); sun.layers.disable(1); camera.layers.set(0)
  for (const n of [0, 2, 4]) { pose(n); await pace(); draw(); await pace() }
  place = q = where(); pose(q); draw() // fails here, not later, if this device can't draw it
  ready = true; showTo(lastVis)

  return () => { theme.disconnect(); sizes.disconnect(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove() }
}
