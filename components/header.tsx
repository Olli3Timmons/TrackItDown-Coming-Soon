"use client"

import { useEffect, useRef } from "react"
import { LAUNCHED, MAIN_ACTION } from "@/lib/store"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { LogoMark } from "@/components/logo-mark"
import { SectionLink } from "@/components/section-link"

// nav: on phones and tablets, a bar that slides up while you read down and comes back the moment you scroll up. On
// computers, two floating boxes that stay put, get smaller once the page is scrolled and grow back at the top. "/#…" so the links also work from /privacy and /terms.
// Before launch the main action only scrolls to How it works, so it is a link here and the hero keeps the one button;
// at launch the bar gains the "Get the app" button.
const links = [
  ...(LAUNCHED ? [] : [{ href: MAIN_ACTION.href, label: "How it works" }]),
  { href: "/#safety", label: "Safety" },
  { href: "/#faq", label: "FAQ" },
]
const menu = LAUNCHED ? [MAIN_ACTION, ...links] : links

export function Header() {
  const bar = useRef<HTMLElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  // Every colour changes at once, rather than some fading behind the others
  const switchTheme = () => {
    const root = document.documentElement
    root.classList.add("is-switching")
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-switching")))
  }
  // In the bar, or on phones in the menu, where there is room for its words. Both faces are rendered and CSS picks one,
  // so the server and the browser always agree.
  const themeSwitch = (
    <button type="button" className="bar__theme" onClick={switchTheme}>
      <span className="to-dark"><Moon size={20} aria-hidden="true" /><span className="bar__theme-words">Switch to dark mode</span></span>
      <span className="to-light"><Sun size={20} aria-hidden="true" /><span className="bar__theme-words">Switch to light mode</span></span>
    </button>
  )

  // Keeps the phone browser's own bar the same colour as the page
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolvedTheme === "dark" ? "#0f0f0f" : "#fafafa")
  }, [resolvedTheme])

  useEffect(() => {
    let last = window.scrollY
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        bar.current?.classList.toggle("is-small", y > 8)
        const open = bar.current?.querySelector<HTMLDetailsElement>(".bar__menu[open]")
        if (open && y !== last) {
          if (open.contains(document.activeElement)) open.querySelector("summary")?.focus({ preventScroll: true }) // so the keyboard keeps its place
          open.open = false
        }
        // Tucked only past the first screen, going down, and never while something in the bar has focus
        const hide = y > 400 && y > last && !bar.current?.contains(document.activeElement)
        bar.current?.classList.toggle("is-tucked", hide)
        last = y
        ticking = false
      })
    }
    onScroll() // for arriving part-way down a page
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      <a className="skip" href="#top">Skip to content</a>
      <header className="bar" ref={bar}>
        <div className="container bar__row">
          <SectionLink className="wordmark" href="/#top" aria-label="TrackItDown home">
            {/* The client's mark is white, so it sits on a dark app-icon tile */}
            <span className="wordmark__tile" aria-hidden="true">
              <LogoMark />
            </span>
            <span>TrackItDown</span>
          </SectionLink>
          <div className="bar__side">
            <nav className="bar__links" aria-label="Main">
              {links.map(({ href, label }) => (
                <SectionLink key={href} className="bar__link" href={href}>{label}</SectionLink>
              ))}
            </nav>
            {LAUNCHED && <Link className="btn btn--small bar__action" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</Link>}
            {themeSwitch}
            {/* Under 60rem the links fold into a native disclosure, so the menu works without script */}
            <details className="bar__menu">
              <summary aria-label="Menu">
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </summary>
              <nav aria-label="Main, small screens">
                {menu.map(({ href, label }) => (
                  <SectionLink key={href} href={href} onClick={(e) => { e.currentTarget.closest("details")?.removeAttribute("open") }}>{label}</SectionLink>
                ))}
                {themeSwitch}
              </nav>
            </details>
          </div>
        </div>
      </header>
    </>
  )
}
