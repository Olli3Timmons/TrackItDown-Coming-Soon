import * as THREE from "three"
import * as parts from "./town-parts.js"
import { seeded } from "./town-plan.js"

const { PI, sin, cos, abs, min, max, hypot } = Math, { carBody, wheelAt } = parts

// One shape from several with their corners already shared
const join = (geos) => {
  const out = new THREE.BufferGeometry(), all = (name) => { const l = geos.map((g) => g.attributes[name].array), x = new Float32Array(l.reduce((n, a) => n + a.length, 0)); let o = 0; for (const a of l) { x.set(a, o); o += a.length } return new THREE.BufferAttribute(x, 3) }
  const index = new Uint32Array(geos.reduce((n, g) => n + (g.index ?? g.attributes.position).count, 0)); let first = 0, o = 0
  for (const g of geos) { const points = g.attributes.position.count, corners = g.index?.count ?? points; for (let i = 0; i < corners; i++) index[o++] = first + (g.index ? g.index.array[i] : i); first += points }
  out.setAttribute("position", all("position")); out.setAttribute("normal", all("normal")); out.setIndex(new THREE.BufferAttribute(index, 1)); return out
}

// What the 3D scenes are made of: shapes, materials, homes, trees and the car. Shared by the town at the top of the home
// page (town-scene.js) and the models in "More in the app" (feature-models.js).
export function townKit(renderer, scene, shapes) {
  const sheets = [] // every picture drawn here, to hand to the graphics chip ahead of time
  const sheet = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); sheets.push(t); return t }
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
    mat.customProgramCacheKey = () => `town${ground}${ground && north}${wall}${glass}${pane}${rise}${up}`
    return mat
  }
  const made = {} // parts that look the same share one material, which saves a phone a lot of work
  const std = (name, opts = {}, kind) => (made[name + JSON.stringify([opts, kind])] ??= mint(name, opts, kind))
  const mint = (name, opts, kind) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.92, ...opts }); (paint[name] ??= []).push(m); return kind ? town(m, kind) : m }
  const add = (geo, mat, { cast = false, receive = true, parent = scene } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false; parent.add(m); return m }

  async function makeCar(pace) {
    /* ---------- the car: white, no badge, blank plates. One smooth body in metres, nose towards +x, with its glass, lines and lamps drawn on ---------- */
    const car = new THREE.Group(); 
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
    await pace()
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
    for (const [shape, name, opts, decals] of [
      [carBody, "car", { roughness: 0.3 }, true],
      [() => shapes["car-tyres"], "tyre", { roughness: 0.8, side: THREE.DoubleSide }],
      [() => join(wheelAt(shapes["car-rim"])), "rim", { roughness: 0.35, metalness: 0.6 }],
      [() => shapes["car-mirrors"], "car", { roughness: 0.35 }],
    ]) {
      const geo = shape(), mat = std(name, { transparent: true, ...opts })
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
      await pace()
    }
    // A soft pool of shade right under the car
    const under = add(new THREE.PlaneGeometry(5.2, 3).rotateX(-PI / 2).translate(0, 0.03, 0), new THREE.MeshBasicMaterial({ map: blob(260, 150, 30, 34), transparent: true, depthWrite: false }), { receive: false, parent: car })
    return { car, under, uGone }
  }

  return { PI, sin, cos, abs, min, max, hypot, ...parts, rnd: seeded(), sheet, sheets, blob, paint, u, town, rising, std, add, crown: shapes.crown, trunk: shapes.trunk, makeCar }
}
