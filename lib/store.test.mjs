// Run with: npm test (Node strips the types from store.ts)
import { test } from "node:test"
import assert from "node:assert/strict"
import { storeFor, storeButtons, platformsFor, STORE_URLS, LAUNCHED, MAIN_ACTION } from "./store.ts"

const urls = { ios: "https://apps.apple.com/app/id1", android: "https://play.google.com/store/apps/details?id=x" }
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36"
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"

test("each phone goes to its own store, a desktop to neither", () => {
  assert.equal(storeFor(IPHONE, urls), urls.ios)
  assert.equal(storeFor(ANDROID, urls), urls.android)
  assert.equal(storeFor(DESKTOP, urls), null)
})

test("a store that is not live sends nobody anywhere", () => {
  assert.equal(storeFor(IPHONE, { ios: null, android: urls.android }), null)
  assert.equal(storeFor(ANDROID, { ios: urls.ios, android: null }), null)
})

test("before launch the main action stays on the page and names no store", () => {
  if (STORE_URLS.ios || STORE_URLS.android) return
  assert.equal(LAUNCHED, false)
  assert.deepEqual(MAIN_ACTION, { label: "See how it works", href: "/#how-it-works" })
})

test("store buttons: coming soon to /download, then straight to the store; an unlisted one stops linking", () => {
  const soon = storeButtons({ ios: null, android: null })
  assert.deepEqual(soon.map((b) => b.href), ["/download", "/download"])
  assert.ok(soon.every((b) => b.lead.startsWith("Coming soon")))
  assert.deepEqual(storeButtons(urls).map((b) => b.href), [urls.ios, urls.android]) // Apple's rules put its badge first
  const [ios, android] = storeButtons({ ios: null, android: urls.android })
  assert.equal(android.href, urls.android)
  assert.deepEqual([ios.phone, ios.href], ["iPhone", null])
})

test("headlines name only the stores that are live, and both before launch", () => {
  assert.equal(platformsFor({ ios: null, android: null }), "iPhone and Android")
  assert.equal(platformsFor({ ios: urls.ios, android: null }), "iPhone")
  assert.equal(platformsFor({ ios: null, android: urls.android }), "Android")
  assert.equal(platformsFor(urls), "iPhone and Android")
})
