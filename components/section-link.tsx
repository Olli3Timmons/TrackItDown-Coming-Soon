"use client"

import type { ComponentProps } from "react"
import Link from "next/link"

// A link to a section of the page you're already on scrolls there itself: next/link does nothing on a second click
// (the address already ends in that #section), and stops partway when the address has a ?query, as shared links do.
// Focus stays on the link, which keeps the header bar from tucking away. Links to other pages are left to next/link.
export function SectionLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        onClick?.(e)
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const { hash, pathname } = e.currentTarget
        const target = hash && pathname === location.pathname ? document.querySelector(hash) : null
        if (!target) return
        e.preventDefault()
        if (hash !== location.hash) history.pushState(null, "", hash)
        target.scrollIntoView()
      }}
    />
  )
}
