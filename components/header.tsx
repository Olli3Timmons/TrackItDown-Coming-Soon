"use client"

import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"

// "/#…" so the links also work from /privacy and /terms
const links = [
  { href: "/#safety", label: "Safety" },
  { href: "/#faq", label: "FAQ" },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [overDark, setOverDark] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
      // Switch to dark glass while the bar sits over a dark section
      setOverDark(!!document.elementFromPoint(innerWidth / 2, 56)?.closest(".band-dark"))
    }
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Translucent "glass" bar: the only glass on the page
  return (
    <header
      role="banner"
      className={`sticky top-0 z-50 w-full border-b px-4 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 ${
        overDark ? "band-dark " : ""
      }${scrolled ? "border-border/70 bg-background/70" : "border-transparent bg-background/0"}`}
    >
      {/* Logo | links | action, after MotionSites "Atlas Nav" (without its dropdowns). Links hide on phones; the footer repeats them. */}
      <div className="mx-auto grid h-12 w-full max-w-5xl grid-cols-[1fr_auto] items-center sm:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="TrackItDown home" className="flex items-center gap-2 justify-self-start text-foreground">
          {/* The mark is white, so it sits on a dark app-icon tile */}
          <span className="flex h-7 w-7 items-center justify-center rounded-[22%] bg-[#1d1d1f]">
            <Image src="/images/logo-mark.svg" alt="" width={18} height={18} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">TrackItDown</span>
        </Link>

        <nav aria-label="Main" className="hidden sm:block">
          <ul className="flex items-center gap-7">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="py-3 text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          href="/#how-it-works"
          className="relative inline-flex items-center justify-self-end rounded-full bg-primary px-3.5 py-1 text-xs font-medium text-primary-foreground transition-opacity duration-300 before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[''] hover:opacity-85"
        >
          How it works
        </Link>
      </div>
    </header>
  )
}
