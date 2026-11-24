"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { PhoneFrame } from "@/components/phone-frame"
import { Reveal } from "@/components/reveal"

const steps = [
  {
    title: "Report your vehicle",
    description: "Submit a detailed report with photos and last known location in under 60 seconds, and offer a reward if you choose.",
    image: "/images/app/step-1.webp",
    alt: "Reporting a stolen vehicle in the TrackItDown app",
  },
  {
    title: "Community gets alerted",
    description: "Nearby members receive instant alerts and can safely report sightings, anonymously if they choose.",
    image: "/images/app/step-2.webp",
    alt: "Stolen vehicles reported near you in the TrackItDown app",
  },
  {
    title: "Track & recover",
    description: "Sightings appear on a live map. Share them with the police to help them recover it.",
    image: "/images/app/step-3.webp",
    alt: "Sighting updates in the TrackItDown app",
  },
]

// Pinned scroll story on md+ with motion allowed; otherwise each step shows its own phone in a plain list.
// The steps are rendered once either way, so crawlers and reader mode don't see them twice.
const PINNED = "(min-width: 768px) and (prefers-reduced-motion: no-preference)"

export function HowItWorksSection() {
  const [step, setStep] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)

  // shortcut: snaps between steps (floor of scroll progress); swap for damped interpolation if it feels steppy
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = trackRef.current
        if (!el || !matchMedia(PINNED).matches) return
        const r = el.getBoundingClientRect()
        const progress = -r.top / (r.height - innerHeight)
        setStep(Math.min(steps.length - 1, Math.max(0, Math.floor(progress * steps.length))))
      })
    }
    onScroll()
    addEventListener("scroll", onScroll, { passive: true })
    return () => {
      removeEventListener("scroll", onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section id="how-it-works" className="band-dark scroll-mt-12 px-4">
      <div className="mx-auto max-w-5xl pt-24 text-center sm:pt-32">
        <Reveal>
          <h2 className="text-4xl font-semibold tracking-[-0.02em] text-balance sm:text-6xl">How TrackItDown works</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground sm:text-xl">From stolen to spotted, in three steps.</p>
        </Reveal>
      </div>

      <div ref={trackRef} className="relative md:motion-safe:h-[300vh]">
        <div className="mx-auto max-w-5xl py-20 md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:grid md:motion-safe:h-screen md:motion-safe:grid-cols-2 md:motion-safe:items-center md:motion-safe:gap-12 md:motion-safe:py-0 md:motion-safe:pt-12">
          {/* Pinned layout only. Decorative: the active step's own text says what it shows.
              Phone on the left so this doesn't repeat the hero's text-left, phone-right layout. */}
          <div aria-hidden="true" className="hidden md:motion-safe:block">
            <PhoneFrame alt="" className="mx-auto h-[min(72vh,660px)] w-auto">
              {steps.map((s, i) => (
                <Image
                  key={s.image}
                  src={s.image}
                  alt=""
                  fill
                  sizes="340px"
                  className={`object-cover object-top transition-opacity duration-500 ${i === step ? "opacity-100" : "opacity-0"}`}
                />
              ))}
            </PhoneFrame>
          </div>

          <ol className="grid gap-16 md:grid-cols-3 md:gap-10 md:motion-safe:block md:motion-safe:space-y-10">
            {steps.map((s, i) => (
              <li
                key={s.title}
                aria-current={i === step ? "step" : undefined}
                // Inactive steps dim to 75%, the lowest that keeps muted text above 4.5:1 on black
                className={`flex flex-col items-center text-center transition-opacity duration-500 md:motion-safe:block md:motion-safe:text-left ${
                  i === step ? "" : "md:motion-safe:opacity-75"
                }`}
              >
                <PhoneFrame src={s.image} alt={s.alt} className="mb-8 w-[240px] md:motion-safe:hidden" />
                <span className={`text-sm font-semibold ${i === step ? "md:motion-safe:text-link" : ""} text-muted-foreground`}>Step {i + 1}</span>
                <h3 className="mt-1 text-xl font-semibold tracking-tight md:motion-safe:text-2xl lg:motion-safe:text-3xl">{s.title}</h3>
                <p className="mt-2 max-w-xs leading-relaxed text-muted-foreground md:motion-safe:max-w-sm md:motion-safe:text-lg">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
