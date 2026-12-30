// Fails if a redesign has lost something the site must always say. Reads each page as plain HTML, as a visitor without
// JavaScript gets it, from a running site:
//   node scripts/check-must-survive.mjs http://localhost:3000
// The safety words must be in the page's own content (<main>): the footer repeats them, so a loss could hide there.
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "")
const PLAY = "https://play.google.com/store/apps/details?id=com.olliet97.trackitdown"
const APPLE = "https://apps.apple.com/gb/app/trackitdown/id6837738609"
// A computer, because /download sends phones on to their store
const headers = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36" }

const words = (html) =>
  html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&(rsquo|#x27|#39);/g, "'").replace(/’/g, "'").replace(/\s+/g, " ")
const part = (html, tag) => html.match(new RegExp(`<${tag}[ >][\\s\\S]*</${tag}>`))?.[0] ?? ""

const problems = []
const check = (page, ok, what) => { if (!ok) problems.push(`${page}: ${what}`) }

async function get(path) {
  const res = await fetch(base + path, { headers })
  check(path, res.status === 200, `answered ${res.status}`)
  return res.text()
}

const SAFETY = ["/", "/download", "/stolen-car", "/prevent-car-theft", "/stolen-vehicle-alerts", "/report-a-sighting", "/check-if-a-car-is-stolen", "/about", "/support"]
const INDEPENDENT = ["/", "/about", "/support"]

await Promise.all([...SAFETY, "/privacy", "/terms"].map(async (path) => {
  const html = await get(path)
  const main = words(part(html, "main"))
  const footer = words(part(html, "footer"))
  if (SAFETY.includes(path)) {
    check(path, /call 999/i.test(main), "no \"call 999\" in the page's own content")
    check(path, /(never|don't) approach/i.test(main), "no \"never approach\" in the page's own content")
  }
  if (INDEPENDENT.includes(path)) check(path, /independent/i.test(main) && /police/i.test(main), "doesn't say it is independent of the police")
  check(path, /not connected to any police force/i.test(footer), "footer doesn't say it is independent of the police")
  check(path, footer.includes("17532660"), "no company number in the footer")
  // No prices. The one amount allowed is DVLA's own fee on /stolen-car.
  const money = (html.match(/£\s?[\d,]+/g) ?? []).filter((m) => !(path === "/stolen-car" && m === "£80"))
  check(path, !money.length, `shows money: ${[...new Set(money)].join(", ")}`)
  // Store buttons: both stores are live
  check(path, !/coming (soon )?(to|on) |isn't on (iPhone|Android) yet/i.test(words(html)), "says a store is still to come")
  if (path === "/" || path === "/download") {
    check(path, part(html, "main").includes(PLAY), "no link to the Google Play listing")
    check(path, part(html, "main").includes(APPLE), "no link to the App Store listing")
  }
  if (path === "/stolen-car") check(path, main.indexOf("999") < main.indexOf("101"), "mentions 101 before 999")
  if (path === "/support") check(path, html.includes('id="delete-account"'), "no #delete-account section (Google Play links to it)")
}))
await Promise.all(["/app/privacy", "/app/terms", "/app/safety"].map(get))

if (problems.length) {
  console.error(`${problems.length} missing or wrong on ${base}:\n- ${problems.sort().join("\n- ")}`)
  process.exitCode = 1
} else console.log(`Everything that must survive is there on ${base}`)
