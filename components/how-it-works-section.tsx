"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { AreaArt, OwnerArt, SpotterArt } from "@/components/feature-art"
import { SafetyLine } from "@/components/safety-line"
import { ScrollScene } from "@/components/scroll-scene"
import { StoreButtons } from "@/components/store-buttons"

// The walkthrough: each step's text in a grey block beside its picture. On wide screens the picture stays pinned and swaps
// as each block crosses the middle; on phones each step is its block then its picture. The server HTML is complete:
// without script, or with reduced motion, nothing is pinned and each picture sits beside its block. No words fade.
// A picture is an ink drawing (Art), or an app screen: public/images/app/step-N.webp, a real screenshot (880 x 1912)
// holding example data, with labels naming its parts. Steps 1 to 3 are drawings until there are screenshots with no money
// or real places in them (owner, 2026-12-21). To add one, save the file and swap Art for its alt text and labels.
// A label is [side of the phone, how far down the screenshot (0 to 1), words].
type Screen = { alt: string; labels: ["left" | "right", number, string][] }
const steps: { title: string; text: string; Art?: () => React.ReactNode; screen?: Screen }[] = [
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
    screen: {
      alt: "The app's inbox, with notifications that someone spotted your vehicle",
      labels: [["right", 0.157, "Your notifications"], ["left", 0.33, "Each sighting as it comes in"], ["right", 0.435, "A reminder not to approach"]],
    },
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
                {s.Art && <ScrollScene className="art chapter__art"><s.Art /></ScrollScene>}
                {s.screen && (
                  <div className="shot">
                    <div className="screen" data-slot={`step-${i + 1}`} data-kind="product" data-alt={s.screen.alt}>
                      <Image src={`/images/app/step-${i + 1}.webp`} alt={s.screen.alt} width={880} height={1912} />
                    </div>
                    {/* role="list": Safari drops list semantics when the bullets are removed */}
                    <ul className="callouts" role="list">
                      {s.screen.labels.map(([side, at, text]) => (
                        <li key={text} className={`callout callout--${side}`} style={{ "--at": at } as React.CSSProperties}>{text}</li>
                      ))}
                    </ul>
                  </div>
                )}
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
