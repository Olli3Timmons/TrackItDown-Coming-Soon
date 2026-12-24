import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { townShapes } from "../components/town-shapes.js"
import { pack, unpack } from "../components/town-pack.js"

const shapes = townShapes()

test("the saved shapes match the code (if not, run: node scripts/bake-town.mjs)", () => {
  const saved = gunzipSync(readFileSync(new URL("../public/town/shapes.bin", import.meta.url)))
  assert.ok(saved.equals(pack(shapes)))
})

test("shapes come out of the file as they went in", () => {
  const back = unpack(pack(shapes).buffer)
  assert.deepEqual(Object.keys(back), Object.keys(shapes))
  for (const [name, geo] of Object.entries(shapes)) {
    const was = geo.attributes.position.array, order = geo.index?.array, now = back[name].attributes.position.array, tri = back[name].index.array
    assert.equal(tri.length, order?.length ?? was.length / 3, name)
    tri.forEach((point, i) => { for (const a of [0, 1, 2]) assert.ok(Math.abs(was[(order ? order[i] : i) * 3 + a] - now[point * 3 + a]) < 0.0003, name) })
  }
})
