"use client"

import { useEffect, useRef } from "react"
import { preload } from "react-dom"
import { ArrowLeft, ArrowRight } from "lucide-react"

// What a visitor does before the 3D is worth loading
const SIGNS = ["scroll", "pointerdown", "pointermove", "touchstart", "wheel", "keydown"] as const

// The 3D town's place in the story. A picture of the opening shows first, so the page is quick to load; the 3D
// (components/town-scene.js) is fetched and built at the visitor's first move, then takes the picture's place. If it can't
// run, the picture stays and the words carry on without it.
export function TownStage() {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const story = stage.current?.closest<HTMLElement>(".story")
    if (!story) return
    const page = new AbortController()
    const waiting = new AbortController()
    let stop: (() => void) | undefined
    const start = async () => {
      if (waiting.signal.aborted) return
      waiting.abort()
      // Fetched alongside the code that uses them, not after it
      preload("/town/shapes.bin", { as: "fetch", crossOrigin: "anonymous" })
      preload("/images/town/studio.webp", { as: "image", crossOrigin: "anonymous" })
      try {
        const { startTown } = await import("@/components/town-scene")
        page.signal.throwIfAborted()
        stop = await startTown(story, page.signal)
        story.classList.add("is-3d")
      } catch {
        story.querySelector("canvas")?.remove()
        if (!page.signal.aborted) story.classList.add("is-flat")
      }
    }
    for (const sign of SIGNS) addEventListener(sign, start, { passive: true, signal: waiting.signal })
    // Arriving part-way down (a link to a section, or the back button)
    if (scrollY > 0) start()
    return () => {
      waiting.abort()
      page.abort()
      stop?.()
      story.classList.remove("is-3d", "is-flat")
    }
  }, [])

  return (
    <div className="story__stage" ref={stage} role="group" aria-label="3D model of a town on a phone">
      <div className="story__view">
        <div className="story__still" role="img" aria-label="A phone with a small town rising out of its screen. The example alert on its lock screen reads: Car stolen in your area. It’s white. Don’t approach it." />
      </div>
      <div className="story__turn">
        <button type="button" className="story__left" aria-label="Turn the phone left"><ArrowLeft size={20} aria-hidden="true" /></button>
        <span>Drag to turn</span>
        <button type="button" className="story__right" aria-label="Turn the phone right"><ArrowRight size={20} aria-hidden="true" /></button>
      </div>
    </div>
  )
}
