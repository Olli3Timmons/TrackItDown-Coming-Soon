"use client"

import { useEffect, useRef, type ReactNode } from "react"

// How long a mouse-hover replay takes: the length of the longest drawing's timeline in app/feature-art.css
const REPLAY_MS = 3200

// Every drawing on the page shares one frame: all of them measure first, then all of them move. Taking turns would make
// the browser lay the page out again for each one.
type Scene = { target: () => number; move: (now: number, target: number) => boolean }
const due = new Set<Scene>()
let frame = 0
const run = (now: number) => {
  const scenes = [...due].map((scene) => ({ scene, target: scene.target() }))
  for (const { scene, target } of scenes) if (scene.move(now, target)) due.delete(scene)
  frame = due.size ? requestAnimationFrame(run) : 0
}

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
    // Returns true once the drawing has caught up
    const move = (now: number, t: number) => {
      const was = p
      if (replay) p = clamp((now - replay) / REPLAY_MS)
      else p = p < 0 || Math.abs(t - p) < 0.002 ? t : p + (t - p) * 0.14
      if (p !== was) el.style.setProperty("--p", p.toFixed(4))
      if (was < 0) el.classList.add("scrub")
      return p === (replay ? 1 : t)
    }
    const scene = { target, move }
    const wake = () => {
      due.add(scene)
      if (!frame) frame = requestAnimationFrame(run)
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
    wake()
    // capture: the phone swipe row scrolls inside the page
    addEventListener("scroll", wake, { passive: true, capture: true })
    addEventListener("resize", wake)
    host?.addEventListener("pointerenter", enter)
    host?.addEventListener("pointerleave", leave)
    return () => {
      due.delete(scene)
      removeEventListener("scroll", wake, { capture: true })
      removeEventListener("resize", wake)
      host?.removeEventListener("pointerenter", enter)
      host?.removeEventListener("pointerleave", leave)
      el.classList.remove("scrub")
    }
  }, [replayOn])

  return <div ref={ref} className={className} aria-hidden="true">{children}</div>
}
