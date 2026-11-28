import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // components/ui is the unused shadcn kit, kept as generated; public/assets is the taste-skill kit, copied unchanged
  globalIgnores([".next/**", "node_modules/**", "next-env.d.ts", "components/ui/**", "assets-incoming/**", "public/assets/**"]),
])
