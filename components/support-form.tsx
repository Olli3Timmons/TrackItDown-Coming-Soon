"use client"

import { useActionState, useRef } from "react"
import Link from "next/link"
import { sendSupportMessage, type SendState } from "@/app/support/actions"
import { LIMITS } from "@/lib/contact"

// The "Email us" button and the form it opens, in a native <dialog> (focus trap, Escape to close, no library).
// The message goes to the server action, which emails it on; no address appears on the page.
export function SupportForm() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, send, pending] = useActionState<SendState, FormData>(sendSupportMessage, { status: "idle" })
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" className="btn btn--primary" onClick={() => dialog.current?.showModal()}>Email us</button>
      <dialog ref={dialog} className="contact" aria-labelledby="contact-h">
        <div className="contact__head">
          <h2 id="contact-h">Email us</h2>
          <button type="button" className="contact__close" aria-label="Close" onClick={close}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>

        {state.status === "sent" ? (
          <div className="contact__done" role="status">
            <p>Thanks, your message has been sent. We&rsquo;ll reply to the email address you gave us.</p>
            <button type="button" className="btn" onClick={close}>Close</button>
          </div>
        ) : (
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
        )}
      </dialog>
    </>
  )
}
