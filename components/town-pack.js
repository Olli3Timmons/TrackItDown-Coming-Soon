import * as THREE from "three"

// Packs shapes into one small file and back. A point shared by several triangles is stored once, which also gives the
// graphics chip less to work out. Places are kept to about half a thousandth of a unit (the screen is 14 wide), and slopes to one in 1,023: finer than
// shows.
// The file is: the length of the list, the list as JSON, then for each shape its positions, normals and triangles, with
// every number stored as its difference from the one before, because small numbers zip better.
const STEP = 0.0005, UP = 1023

export function pack(shapes) {
  const list = [], parts = []
  const diffs = (values, size) => { const out = new Uint16Array(values.length); for (let i = 0; i < values.length; i++) out[i] = values[i] - (i < size ? 0 : values[i - size]); return out }
  for (const [name, geo] of Object.entries(shapes)) {
    const p = geo.attributes.position.array, n = geo.attributes.normal.array, order = geo.index?.array ?? Array.from({ length: p.length / 3 }, (_, i) => i)
    const low = [0, 1, 2].map((a) => { let v = Infinity; for (let i = a; i < p.length; i += 3) v = Math.min(v, p[i]); return v })
    const seen = new Map(), pos = [], nor = [], tri = []
    for (const i of order) {
      const v = [0, 1, 2].map((a) => Math.round((p[i * 3 + a] - low[a]) / STEP)), m = [0, 1, 2].map((a) => Math.round(n[i * 3 + a] * UP)), key = [...v, ...m].join()
      if (!seen.has(key)) { seen.set(key, pos.length / 3); pos.push(...v); nor.push(...m) }
      tri.push(seen.get(key))
    }
    list.push([name, pos.length / 3, tri.length, low]); parts.push(diffs(pos, 3), diffs(nor, 3), diffs(tri, 1))
  }
  let head = JSON.stringify(list); head = new TextEncoder().encode(head + " ".repeat((4 - (head.length % 4)) % 4))
  const out = new Uint8Array(4 + head.length + parts.reduce((n, x) => n + x.byteLength, 0)); new DataView(out.buffer).setUint32(0, head.length, true); out.set(head, 4)
  let at = 4 + head.length; for (const x of parts) { out.set(new Uint8Array(x.buffer), at); at += x.byteLength }
  return out
}

export function unpack(buffer) {
  const length = new DataView(buffer).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length))), out = {}; let at = 4 + length
  const read = (count, size) => { const x = new Uint16Array(buffer, at, count); at += count * 2; for (let i = size; i < count; i++) x[i] += x[i - size]; return x }
  for (const [name, points, corners, low] of list) {
    const p = read(points * 3, 3), n = read(points * 3, 3), pos = new Float32Array(p.length), nor = new Float32Array(p.length), geo = new THREE.BufferGeometry()
    for (let i = 0; i < p.length; i += 3) for (let a = 0; a < 3; a++) { pos[i + a] = low[a] + p[i + a] * STEP; nor[i + a] = ((n[i + a] << 16) >> 16) / UP }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(read(corners, 1), 1)); out[name] = geo
  }
  return out
}
