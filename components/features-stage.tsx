"use client"

import { useEffect, useRef } from "react"

// The 3D models' place in "More in the app". They are fetched when the section is a screen or two away, and each step's ink
// drawing shows until they are ready. If they can't run, the drawings stay (`is-flat`).
export function FeaturesStage() {
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = track.current?.closest<HTMLElement>(".walk")
    if (!section) return
    const page = new AbortController()
    let stop: (() => void) | undefined
    const near = new IntersectionObserver(async (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return // a quick jump down the page reports "away" and "near" together
      near.disconnect()
      try {
        const { startFeatures } = await import("@/components/feature-models")
        page.signal.throwIfAborted()
        stop = await startFeatures(section, page.signal)
        section.classList.add("is-3d")
      } catch {
        section.querySelector("canvas")?.remove()
        if (!page.signal.aborted) section.classList.add("is-flat")
      }
    }, { rootMargin: "150% 0px" })
    near.observe(section)
    return () => {
      near.disconnect()
      page.abort()
      stop?.()
      section.classList.remove("is-3d", "is-flat")
    }
  }, [])

  return <div className="walk__track" ref={track}><div className="walk__stage" /></div>
}
