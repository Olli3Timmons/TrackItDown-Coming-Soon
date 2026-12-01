// Checks a support-form message on the server before it is sent: trims it, caps the lengths and wants an address to
// reply to. Returns the clean fields, or the one line to show the visitor.
export const LIMITS = { name: 100, email: 200, message: 5000 }

export function checkMessage(input: Record<string, unknown>) {
  const name = String(input.name ?? "").trim().replace(/\s+/g, " ")
  const email = String(input.email ?? "").trim()
  const message = String(input.message ?? "").trim()

  if (!name || name.length > LIMITS.name) return { error: "Please enter your name." }
  if (email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address so we can reply." }
  }
  if (message.length < 10) return { error: "Please tell us a little more about how we can help." }
  if (message.length > LIMITS.message) return { error: "Please keep your message under 5,000 characters." }
  return { name, email, message }
}
