"use client"

import { useEffect, useRef } from "react"
import { AreaArt, MapArt, OwnerArt, SpotterArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { ScrollScene } from "@/components/scroll-scene"
import { StoreButtons } from "@/components/store-buttons"

// The walkthrough: each step's text in a grey block beside its ink drawing. On wide screens the drawing stays pinned and
// swaps as each block crosses the middle; on phones each step is its block then its drawing. The server HTML is complete:
// without script, or with reduced motion, nothing is pinned and each drawing sits beside its block. No words fade.
// Drawings, not app screenshots, until there are some from Android with no money or real places in them (owner, 2026-12-21).
const steps = [
  {
    title: "Report your vehicle",
    text: "Add photos and where it was last seen. You can offer a reward for sightings.",
    Art: OwnerArt,
  },
  {
    title: "People nearby get an alert",
    text: "They see your vehicle, its number plate and any reward.",
    Art: AreaArt,
  },
  {
    title: "Someone spots it",
    text: "A map shows the stolen vehicles around them. They send you a sighting from a safe distance, and can stay anonymous.",
    Art: SpotterArt,
  },
  {
    title: "You hear about it",
    text: "Every sighting appears on a live map you can share with the police. Don’t go to the vehicle yourself.",
    Art: MapArt,
  },
]

export function HowItWorksSection() {
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const ol = list.current
    if (!ol || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const wide = window.matchMedia("(min-width: 60.01rem)")
    const stages = [...ol.querySelectorAll(".chapter__stage")]
    const texts = [...ol.querySelectorAll(".chapter__text")]
    let observer: IntersectionObserver | undefined

    const watch = () => {
      observer?.disconnect()
      ol.classList.toggle("is-live", wide.matches)
      if (!wide.matches) return
      const show = (n: number) => stages.forEach((s, i) => s.classList.toggle("is-on", i === n))
      show(0)
      // The block crossing the middle line wins
      observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => { if (e.isIntersecting) show(texts.indexOf(e.target)) }),
        { rootMargin: "-50% 0px -50% 0px" },
      )
      texts.forEach((t) => observer?.observe(t))
    }

    watch()
    wide.addEventListener("change", watch)
    return () => {
      wide.removeEventListener("change", watch)
      observer?.disconnect()
      ol.classList.remove("is-live")
    }
  }, [])

  return (
    <section className="section" id="how-it-works" aria-labelledby="steps-h">
      <div className="container">
        <div className="head">
          <h2 id="steps-h">From report to sighting</h2>
          <p className="lead">Works anywhere in the UK, including Scotland and Northern Ireland.</p>
          <p className="chapter__note">Example data throughout.</p>
        </div>

        <ol className="chapter" ref={list}>
          {steps.map((s, i) => (
            <li key={s.title} className="chapter__step" style={{ "--row": i + 1 } as React.CSSProperties}>
              <div className="chapter__text">
                {/* The list already numbers the steps for screen readers */}
                <span className="chapter__num num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className="chapter__stage">
                <ScrollScene className="art chapter__art"><s.Art /></ScrollScene>
                <div className="chapter__dots" aria-hidden="true">
                  {steps.map((d, n) => <span key={d.title} className={n === i ? "is-current" : undefined} />)}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="chapter__cta">
          <h3>Look out for your area</h3>
          <StoreButtons />
          <p><SafetyLine /></p>
        </div>
      </div>
    </section>
  )
}
