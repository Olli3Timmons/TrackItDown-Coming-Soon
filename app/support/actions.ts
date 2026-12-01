"use server"

import { checkMessage } from "@/lib/contact"

// The inbox lives here on the server only, so the address never reaches the page. Sent through Resend's API with the
// key in RESEND_API_KEY (Vercel env); the from address needs trackitdown.co.uk verified in Resend.
const TO = "ollie@trackitdown.co.uk"
const FROM = "TrackItDown website <support@trackitdown.co.uk>"

export type SendState = {
  status: "idle" | "sent" | "error"
  message?: string
  // What the visitor typed, so a refused message comes back filled in rather than wiped
  values?: { name: string; email: string; message: string }
}

const FAILED = "We couldn't send your message just now. Please try again in a few minutes."

// shortcut: no rate limit, only a hidden honeypot field; add Vercel BotID or a rate limit if spam gets through
export async function sendSupportMessage(_prev: SendState, form: FormData): Promise<SendState> {
  // People never see the hidden field; bots fill it in. Tell them it worked and send nothing.
  if (form.get("website")) return { status: "sent" }

  const values = { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), message: String(form.get("message") ?? "") }
  const checked = checkMessage(values)
  if ("error" in checked) return { status: "error", message: checked.error, values }

  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.error("support form: RESEND_API_KEY is not set")
    return { status: "error", message: FAILED, values }
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: checked.email,
        subject: `Support message from ${checked.name}`,
        // Plain text only, so nothing a visitor types can become markup in the email
        text: `${checked.message}\n\nFrom: ${checked.name} <${checked.email}>\nSent from the support form on trackitdown.co.uk`,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      console.error("support form: Resend refused the email", res.status, await res.text())
      return { status: "error", message: FAILED, values }
    }
  } catch (err) {
    console.error("support form: could not reach Resend", err)
    return { status: "error", message: FAILED, values }
  }
  return { status: "sent" }
}
