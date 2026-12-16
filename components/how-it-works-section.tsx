"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"

// The walkthrough: each step's text in a grey block beside its app screen, with labels naming parts of the screen. On
// wide screens one phone stays pinned and swaps as each block crosses the middle; on phones each step is its block then
// its screen. The server HTML is complete: without script, or with reduced motion, the wide layout slides each stage
// over the last (CSS sticky). Nothing covers the screen and no words fade.
// The screens are public/images/app/step-N.webp, real app screenshots (880 x 1912) holding example data. Replace one by
// overwriting its file, and keep its alt text and labels in step with what the screen shows.
// A label is [side of the phone, how far down the screenshot (0 to 1), words].
const steps: { title: string; text: string; alt: string; labels: ["left" | "right", number, string][] }[] = [
  {
    title: "Report your vehicle",
    text: "Add photos and where it was last seen. You can offer a reward for sightings.",
    alt: "The app's Set a reward screen",
    labels: [["right", 0.096, "Progress through the report"], ["left", 0.33, "A reward, if you want to offer one"], ["right", 0.93, "On to the next step"]],
  },
  {
    title: "People nearby get an alert",
    text: "They see your vehicle, its number plate and any reward.",
    alt: "The app's list of stolen vehicles nearby, each with a photo, number plate and reward",
    labels: [["left", 0.107, "Search by plate, make or model"], ["right", 0.17, "How far to search"], ["left", 0.485, "Number plate"], ["right", 0.94, "Report a theft"]],
  },
  {
    title: "Someone spots it",
    text: "A map shows the stolen vehicles around them. They send you a sighting from a safe distance, and can stay anonymous.",
    alt: "The app's map of stolen vehicles in an area, marked by reward",
    labels: [["right", 0.107, "Search the map"], ["left", 0.35, "Stolen vehicles around you"], ["right", 0.88, "How many are in this area"]],
  },
  {
    title: "You hear about it",
    text: "Every sighting appears on a live map you can share with the police. Don’t go to the vehicle yourself.",
    alt: "The app's inbox, with notifications that someone spotted your vehicle",
    labels: [["right", 0.157, "Your notifications"], ["left", 0.33, "Each sighting as it comes in"], ["right", 0.435, "A reminder not to approach"]],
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
      const pinned = wide.matches
      const targets = pinned ? texts : stages
      const show = (n: number) => stages.forEach((s, i) => s.classList.toggle("is-on", i === n))
      show(pinned ? 0 : -1)
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const i = targets.indexOf(entry.target)
            if (pinned) show(i)
            else stages[i].classList.add("is-on")
          }
        },
        // Pinned: the block crossing the middle line wins. Stacked: a screen arrives once a third of its stage shows.
        pinned ? { rootMargin: "-50% 0px -50% 0px" } : { threshold: 0.35 },
      )
      targets.forEach((t) => observer?.observe(t))
      ol.classList.add("is-live")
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
          <p className="chapter__note">Screens show example data.</p>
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
                <div className="shot">
                  <div className="screen" data-slot={`step-${i + 1}`} data-kind="product" data-alt={s.alt}>
                    <Image src={`/images/app/step-${i + 1}.webp`} alt={s.alt} width={880} height={1912} />
                  </div>
                  {/* role="list": Safari drops list semantics when the bullets are removed */}
                  <ul className="callouts" role="list">
                    {s.labels.map(([side, at, text]) => (
                      <li key={text} className={`callout callout--${side}`} style={{ "--at": at } as React.CSSProperties}>{text}</li>
                    ))}
                  </ul>
                </div>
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
