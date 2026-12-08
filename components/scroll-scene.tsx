"use client"

import { useEffect, useRef, type ReactNode } from "react"

// How long a mouse-hover replay takes: the length of the longest drawing's timeline in app/feature-art.css
const REPLAY_MS = 3200

// Plays a drawing in step with scrolling: --p goes from 0 to 1 as it rises up the screen (or is swiped in from the side),
// and back again on the way out, eased a little so it settles rather than jerks. app/feature-art.css turns --p into the
// motion. With `replayOn`, putting the mouse on that ancestor plays it through once more. Without script, or with reduced
// motion, nothing is held back and the finished drawing shows.
export function ScrollScene({ className, replayOn, children }: { className: string; replayOn?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const host = replayOn ? el.closest<HTMLElement>(replayOn) : null
    let p = -1
    let frame = 0
    let replay = 0
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    // Up: starts as the drawing's top nears the bottom of the window, ends when it reaches the middle.
    // Across: for cards waiting off to the side of a swipe row.
    const target = () => {
      const { top, left, width, height } = el.getBoundingClientRect()
      const start = innerHeight * 0.92
      const end = innerHeight * 0.5 - height / 2
      return Math.min(clamp((start - top) / (start - end)), clamp((innerWidth - left) / (width * 0.8)))
    }
    const tick = (now: number) => {
      let done: boolean
      if (replay) {
        p = clamp((now - replay) / REPLAY_MS)
        done = p === 1
      } else {
        const t = target()
        p = p < 0 || Math.abs(t - p) < 0.002 ? t : p + (t - p) * 0.14
        done = p === t
      }
      el.style.setProperty("--p", p.toFixed(4))
      frame = done ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      replay = performance.now()
      wake()
    }
    const leave = () => {
      replay = 0
      wake()
    }
    tick(0)
    el.classList.add("scrub")
    // capture: the phone swipe row scrolls inside the page
    addEventListener("scroll", wake, { passive: true, capture: true })
    addEventListener("resize", wake)
    host?.addEventListener("pointerenter", enter)
    host?.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("scroll", wake, { capture: true })
      removeEventListener("resize", wake)
      host?.removeEventListener("pointerenter", enter)
      host?.removeEventListener("pointerleave", leave)
      el.classList.remove("scrub")
    }
  }, [replayOn])

  return <div ref={ref} className={className} aria-hidden="true">{children}</div>
}
