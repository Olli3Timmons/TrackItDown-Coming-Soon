// Works out the 3D town's shapes and saves them for the browser: node scripts/bake-town.mjs
// Run it after changing components/town-shapes.js, town-parts.js, town-plan.js or town-pack.js.
import { writeFileSync } from "node:fs"
import { gzipSync } from "node:zlib"
import { townShapes } from "../components/town-shapes.js"
import { pack } from "../components/town-pack.js"

const file = gzipSync(pack(townShapes()), { level: 9 })
writeFileSync(new URL("../public/town/shapes.bin", import.meta.url), file)
console.log(`public/town/shapes.bin, ${Math.round(file.length / 1024)} KB`)
