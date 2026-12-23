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

// Plays a drawing in step with scrolling: --p goes from 0 to 1 as it rises up the screen,
// and back again on the way out, eased a little so it settles rather than jerks. app/feature-art.css turns --p into the
// motion. Without script, or with reduced motion, nothing is held back and the finished drawing shows.
export function ScrollScene({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let p = -1
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    // Starts as the drawing's top nears the bottom of the window, ends when it reaches the middle.
    const target = () => {
      const { top, height } = el.getBoundingClientRect()
      const start = innerHeight * 0.92
      const end = innerHeight * 0.5 - height / 2
      return clamp((start - top) / (start - end))
    }
    // Returns true once the drawing has caught up
    const move = (t: number) => {
      const was = p
      p = p < 0 || Math.abs(t - p) < 0.002 ? t : p + (t - p) * 0.14
      if (p !== was) el.style.setProperty("--p", p.toFixed(4))
      if (was < 0) el.classList.add("scrub")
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
  }, [])

  return <div ref={ref} className={className} aria-hidden="true">{children}</div>
}
