"use client"

import { useActionState } from "react"
import Link from "next/link"
import { sendSupportMessage, type SendState } from "@/app/support/actions"
import { LIMITS } from "@/lib/contact"

// The support form, open on the page so it also works without script (the browser posts it to the same server action).
// The action emails the message on; no address appears on the page.
export function SupportForm() {
  const [state, send, pending] = useActionState<SendState, FormData>(sendSupportMessage, { status: "idle" })

  if (state.status === "sent") {
    return <p role="status">Thanks, your message has been sent. We&rsquo;ll reply to the email address you gave us.</p>
  }

  return (
    <form action={send} className="contact__form">
      <label>
        <span>Your name</span>
        <input name="name" autoComplete="name" required maxLength={LIMITS.name} defaultValue={state.values?.name} />
      </label>
      <label>
        <span>Your email</span>
        <input name="email" type="email" autoComplete="email" required maxLength={LIMITS.email} defaultValue={state.values?.email} />
      </label>
      <label>
        <span>How can we help?</span>
        <textarea name="message" rows={6} required minLength={10} maxLength={LIMITS.message} defaultValue={state.values?.message} />
      </label>
      {/* A field people never see; bots fill it in, and the server then drops the message */}
      <div className="contact__trap" aria-hidden="true">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {state.status === "error" && <p className="contact__error" role="alert">{state.message}</p>}
      <p className="contact__note">
        We use your name and email only to reply. See our <Link className="link" href="/privacy">privacy notice</Link>.
      </p>
      <button type="submit" className="btn btn--primary" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  )
}
