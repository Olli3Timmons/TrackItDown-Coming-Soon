"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"

// The walkthrough: each step's text beside its stage (the app screen and the card that moment produces). On wide screens
// one phone stays pinned and cross-fades as each text crosses the middle; on phones the stages stack and each plays once
// as it arrives. The server HTML is complete: without script, or with reduced motion, every card is simply drawn and the
// wide layout slides each stage over the last (CSS sticky).
// The screens are public/images/app/step-N.webp, real app screenshots (880 x 1912) holding example data. Replace one by
// overwriting its file, and keep its card and alt text in step with what the screen shows.
const steps = [
  {
    key: "report",
    title: "Report your vehicle",
    text: "Add photos and where it was last seen. Offer a reward of £100 to £10,000, plus a platform fee of 1.5% and 20p, or pay £5.28 to list it for 15 days.",
    alt: "The app's Set a reward screen, set to £500",
  },
  {
    key: "alert",
    title: "People nearby get an alert",
    text: "They see your vehicle, its number plate and any reward.",
    alt: "The app's list of stolen vehicles nearby, each with a photo, number plate and reward",
  },
  {
    key: "sighting",
    title: "Someone spots it",
    text: "A map shows the stolen vehicles around them. They send you a sighting from a safe distance, and can stay anonymous.",
    alt: "The app's map of stolen vehicles in an area, marked by reward",
  },
  {
    key: "inbox",
    title: "You hear about it",
    text: "Every sighting appears on a live map you can share with the police. Don’t go to the vehicle yourself.",
    alt: "The app's inbox, with notifications that someone spotted your vehicle",
  },
]

function StepCard({ step }: { step: string }) {
  if (step === "report")
    return (
      <div className="entry">
        <div className="entry__head"><span>New report</span></div>
        <dl className="entry__cells entry__cells--stack">
          <div><dt>Photos</dt><dd>3 added</dd></div>
          <div><dt>Last known location</dt><dd>Pinned on the map</dd></div>
          <div><dt>Reward</dt><dd className="num">£500</dd></div>
        </dl>
      </div>
    )
  if (step === "alert")
    return (
      <div className="entry entry--note">
        <p className="entry__app">TrackItDown</p>
        <p className="entry__title">Stolen vehicle reported near you</p>
        <p>Grey estate, last seen at <span className="num">21:40</span>. Seen it? Report a sighting.</p>
      </div>
    )
  if (step === "sighting")
    return (
      <div className="entry">
        <div className="entry__head"><span>Report a sighting</span></div>
        <dl className="entry__cells entry__cells--stack">
          <div><dt>Where you saw it</dt><dd>Pinned on the map</dd></div>
          <div><dt>When you saw it</dt><dd>Today, <span className="num">22:15</span></dd></div>
        </dl>
        <div className="sighting__switch">
          <span>Anonymous mode</span>
          {/* A picture of the setting; the working one is in Safety */}
          <span className="switch is-checked"><span className="switch__knob" /></span>
        </div>
      </div>
    )
  return (
    <div className="entry">
      <div className="entry__head"><span>Sightings</span><span className="num">3</span></div>
      <ul className="entry__rows">
        <li><span className="num">22:15</span> Parked up</li>
        <li><span className="num">22:48</span> Heading east</li>
        <li><span className="num">23:05</span> By the river</li>
      </ul>
      <p className="entry__foot">Share them with the police</p>
    </div>
  )
}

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
        // Pinned: the text crossing the middle line wins. Stacked: a stage plays once a third of it shows.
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
            <li key={s.key} className="chapter__step" style={{ "--row": i + 1 } as React.CSSProperties}>
              <div className="chapter__text">
                {/* The list already numbers the steps for screen readers */}
                <span className="chapter__num num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className={`chapter__stage chapter__stage--${s.key}`}>
                <div className="screen" data-slot={`step-${i + 1}`} data-kind="product" data-alt={s.alt}>
                  <Image src={`/images/app/step-${i + 1}.webp`} alt={s.alt} width={880} height={1912} />
                </div>
                <div className={`moment__card moment__card--${s.key}`} aria-hidden="true"><StepCard step={s.key} /></div>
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
