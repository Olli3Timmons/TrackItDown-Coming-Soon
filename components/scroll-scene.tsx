"use client"

import { useEffect, useRef, type ReactNode } from "react"

// Every drawing on the page shares one frame: all of them measure first, then all of them move. Taking turns would make
// the browser lay the page out again for each one.
type Scene = { target: () => number; move: (target: number) => boolean }
const due = new Set<Scene>()
let frame = 0
const run = () => {
  const scenes = [...due].map((scene) => ({ scene, target: scene.target() }))
  for (const { scene, target } of scenes) if (scene.move(target)) due.delete(scene)
  frame = due.size ? requestAnimationFrame(run) : 0
}

// Plays a drawing in step with scrolling: forwards as it rises up the screen and back again on the way out, eased a little
// so it settles rather than jerks. Its parts are paused animations in app/feature-art.css, on one timeline `length`
// milliseconds long, and this winds each one directly. (A CSS variable would restyle every part on every frame.)
// Without script, or with reduced motion, nothing is held back and the finished drawing shows.
export function ScrollScene({ className, length = 1000, children }: { className: string; length?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let p = -1
    let parts: { play: Animation; from: number; to: number }[] = []
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    // Starts as the drawing's top nears the bottom of the window, ends when it reaches the middle. Below 0 means hidden.
    const target = () => {
      const { top, height } = el.getBoundingClientRect()
      if (!height || top > innerHeight * 2) return -1 // still far off: starting it now would only slow the page's first moments
      const start = innerHeight * 0.92
      const end = innerHeight * 0.5 - height / 2
      return clamp((start - top) / (start - end))
    }
    // Returns true once the drawing has caught up
    const move = (t: number) => {
      if (t < 0) return true
      const was = p
      p = p < 0 || Math.abs(t - p) < 0.002 ? t : p + (t - p) * 0.14
      if (p === 1) {
        // A finished drawing needs no animations. Without them its lines are crisper, and the page has less to do
        el.classList.remove("scrub")
        parts = []
        return true
      }
      // Hiding a drawing ends its animations, so they are found again when it comes back
      const fresh = !parts.length || parts[0].play.playState === "idle"
      if (fresh) {
        el.classList.add("scrub")
        parts = el.getAnimations({ subtree: true }).map((play) => {
          const { delay = 0, endTime = 0 } = play.effect?.getComputedTiming() ?? {}
          return { play, from: delay, to: Number(endTime) }
        })
      }
      // Only the few parts that are under way at this moment need winding
      const [low, high] = [Math.min(was, p) * length, Math.max(was, p) * length]
      if (fresh || p !== was) for (const { play, from, to } of parts) if (fresh || (high > from && low < to)) play.currentTime = p * length
      return p === t
    }
    const scene = { target, move }
    const wake = () => {
      due.add(scene)
      if (!frame) frame = requestAnimationFrame(run)
    }
    wake()
    addEventListener("scroll", wake, { passive: true })
    addEventListener("resize", wake)
    return () => {
      due.delete(scene)
      removeEventListener("scroll", wake)
      removeEventListener("resize", wake)
      el.classList.remove("scrub")
    }
  }, [length])

  return <div ref={ref} className={className} aria-hidden="true">{children}</div>
}
