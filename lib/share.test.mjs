// Run with: npm test (Node strips the types from share.ts)
import { test } from "node:test"
import assert from "node:assert/strict"
import { share } from "./share.ts"

test("share puts the page's own title and description in both preview formats", () => {
  const s = share("A title", "A description")
  assert.equal(s.openGraph.title, "A title")
  assert.equal(s.twitter.title, "A title")
  assert.equal(s.openGraph.description, "A description")
  assert.equal(s.twitter.description, "A description")
})

test("share keeps the site-wide fields and defaults to a website", () => {
  const s = share("T", "D")
  assert.equal(s.openGraph.type, "website")
  assert.equal(s.openGraph.locale, "en_GB")
  assert.equal(s.openGraph.siteName, "Trackitdown")
  assert.equal(s.openGraph.url, "./")
  assert.equal(s.twitter.card, "summary_large_image")
})

test("share names the preview picture for both formats", () => {
  const s = share("T", "D")
  assert.equal(s.openGraph.images[0].url, "/opengraph-image")
  assert.deepEqual(s.twitter.images, ["/opengraph-image"])
})

test("share can mark a page as an article", () => {
  assert.equal(share("T", "D", "article").openGraph.type, "article")
})
