"use client"

import { useEffect, useRef } from "react"
import { LAUNCHED, MAIN_ACTION } from "@/lib/store"
import Image from "next/image"
import Link from "next/link"

// nav: a banner over a retracting bar. The banner scrolls away with the page; the bar sticks, slides up while you
// read down and comes back the moment you scroll up. "/#…" so the links also work from /privacy and /terms.
// Before launch the main action only scrolls to How it works, so it is a link here and the hero keeps the one button;
// at launch the bar gains the "Get the app" button.
const links = [
  ...(LAUNCHED ? [] : [{ href: MAIN_ACTION.href, label: "How it works" }]),
  { href: "/#safety", label: "Safety" },
  { href: "/#faq", label: "Questions" },
  { href: "/#contact", label: "Contact" },
]

export function Header() {
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    let last = window.scrollY
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        // Tucked only past the first screen, going down, and never while something in the bar has focus
        const hide = y > 400 && y > last && !bar.current?.contains(document.activeElement)
        bar.current?.classList.toggle("is-tucked", hide)
        last = y
        ticking = false
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      <a className="skip" href="#top">Skip to content</a>
      <div className="banner">
        <div className="container banner__row">
          <p>{LAUNCHED ? "Now on iPhone and Android" : "Coming soon to iPhone and Android"}</p>
          <p className="banner__aside">Independent, not affiliated with any police force</p>
        </div>
      </div>
      <header className="bar" ref={bar}>
        <div className="container bar__row">
          <Link className="wordmark" href="/#top" aria-label="TrackItDown home">
            {/* The client's mark is white, so it sits on a dark app-icon tile */}
            <span className="wordmark__tile" aria-hidden="true">
              <Image src="/images/logo-mark.svg" alt="" width={16} height={16} />
            </span>
            <span>TrackItDown</span>
          </Link>
          <nav className="bar__links" aria-label="Main">
            {links.map(({ href, label }) => (
              <Link key={href} className="bar__link" href={href}>{label}</Link>
            ))}
          </nav>
          {LAUNCHED && <Link className="btn btn--small bar__action" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</Link>}
          {/* Under 60rem the links fold into a native disclosure, so the menu works without script */}
          <details className="bar__menu">
            <summary aria-label="Menu">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </summary>
            <nav aria-label="Main, small screens">
              {links.map(({ href, label }) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </nav>
          </details>
        </div>
      </header>
    </>
  )
}
