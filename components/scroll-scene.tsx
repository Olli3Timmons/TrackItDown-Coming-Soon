"use client"

import { useEffect, useRef, type ReactNode } from "react"

// Plays a drawing in step with scrolling: --p goes from 0 to 1 as it rises up the screen, and back again on the way
// down, eased a little so it settles rather than jerks. app/feature-art.css turns --p into the motion. Without script,
// or with reduced motion, nothing is held back and the finished drawing shows.
export function ScrollScene({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let p = -1
    let frame = 0
    // Starts as the drawing's top nears the bottom of the window, ends when it reaches the middle
    const target = () => {
      const { top, height } = el.getBoundingClientRect()
      const start = innerHeight * 0.92
      const end = innerHeight * 0.5 - height / 2
      return Math.min(1, Math.max(0, (start - top) / (start - end)))
    }
    const tick = () => {
      const t = target()
      p = p < 0 || Math.abs(t - p) < 0.002 ? t : p + (t - p) * 0.14
      el.style.setProperty("--p", p.toFixed(4))
      frame = p === t ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    tick()
    el.classList.add("scrub")
    addEventListener("scroll", wake, { passive: true })
    addEventListener("resize", wake)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("scroll", wake)
      removeEventListener("resize", wake)
      el.classList.remove("scrub")
    }
  }, [])

  return <div ref={ref} className={className} aria-hidden="true">{children}</div>
}
