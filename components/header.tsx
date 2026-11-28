import { MAIN_ACTION } from "@/lib/store"
import Image from "next/image"
import Link from "next/link"

// nav-centre (taste-skill): one fixed, opaque bar; the words centred, the logo on the left line, the main action on
// the right. system.js turns it into a full-screen sheet on a phone. "/#…" so the links also work from /privacy and /terms.
const links = [
  { href: "/#safety", label: "Safety" },
  { href: "/#faq", label: "Questions" },
  { href: "/#contact", label: "Contact" },
]

export function Header() {
  return (
    <header className="nav nav--centre">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Skip to content</a>
        <Link className="nav__logo" href="/#top" aria-label="TrackItDown home">
          {/* The client's mark is white, so it sits on a dark app-icon tile */}
          <span className="logo-tile" aria-hidden="true">
            <Image src="/images/logo-mark.svg" alt="" width={16} height={16} />
          </span>
          <span className="logo-name">TrackItDown</span>
        </Link>
        <nav className="nav__links" aria-label="Main">
          {links.map(({ href, label }) => (
            <div key={href} className="nav__item">
              <Link className="nav__link" href={href}>{label}</Link>
            </div>
          ))}
        </nav>
        <div className="nav__actions">
          <Link className="btn btn--primary" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</Link>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  )
}
