import { unpack } from "./town-pack.js"

export const SHAPES = "/town/shapes.bin"
let shapes

// The town's shapes, worked out ahead of time (scripts/bake-town.mjs). If the file can't be had, or the browser is too old to
// unzip it, they are worked out here: slower, but the same.
export const loadShapes = () => (shapes ??= (async () => {
  try {
    const file = await fetch(SHAPES)
    if (!file.ok) throw new Error(`${SHAPES}: ${file.status}`)
    return unpack(await new Response(file.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
  } catch {
    return (await import("./town-shapes.js")).townShapes()
  }
})())
