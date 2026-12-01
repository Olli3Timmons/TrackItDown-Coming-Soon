// Run with: npm test (Node strips the types from contact.ts)
import { test } from "node:test"
import assert from "node:assert/strict"
import { checkMessage } from "./contact.ts"

const good = { name: "  Sam \n Lee ", email: " sam@example.com ", message: "My car was stolen last night." }

test("a good message comes back trimmed, with the name on one line", () => {
  assert.deepEqual(checkMessage(good), { name: "Sam Lee", email: "sam@example.com", message: "My car was stolen last night." })
})

test("a missing name, a bad address or a too-short or too-long message is refused", () => {
  assert.ok("error" in checkMessage({ ...good, name: "   " }))
  assert.ok("error" in checkMessage({ ...good, email: "not-an-email" }))
  assert.ok("error" in checkMessage({ ...good, email: "a@b.com\nBcc: x@y.com" }))
  assert.ok("error" in checkMessage({ ...good, message: "hi" }))
  assert.ok("error" in checkMessage({ ...good, message: "x".repeat(5001) }))
  assert.ok("error" in checkMessage({}))
})
