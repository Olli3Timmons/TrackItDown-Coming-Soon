"use client"

import { Fragment, useState, type CSSProperties } from "react"

const INDEPENDENCE = "TrackItDown is independent. It isn’t connected to any police force."

// The rules as a Do list and a Don't list, taken from the app's safety page (public/app/safety.html), and beside them
// the app's sighting form with a working anonymous switch, so a visitor sees what the owner would see. Nothing is sent:
// it is a preview of the setting, not a form.
const lists = [
  {
    key: "do",
    head: "Do",
    rules: [
      "Report a theft to the police first. If a crime is happening, call 999.",
      "Report sightings from where you’re already safely standing or passing.",
      "Photograph the vehicle, not people.",
      "Say if you’re not sure it’s the one.",
      "Turn on anonymous mode to keep your name off a sighting.",
    ],
  },
  {
    key: "dont",
    head: "Don’t",
    rules: [
      "Approach or follow the vehicle, or confront anyone.",
      "Try to stop, block or take back a vehicle.",
      "Go onto private property for a closer look.",
      "Post a sighting on social media or in group chats.",
      "Go after a vehicle to earn a reward. Rewards are for sightings.",
    ],
  },
]

export function TrustSection() {
  const [anon, setAnon] = useState(true)

  return (
    <section className="section section--well" id="safety" aria-labelledby="safety-h">
      <div className="container">
        <div className="head safety__head">
          <h2 id="safety-h">Safety comes before any vehicle</h2>
          {/* Writ large; a span per word so each can ink in with scrolling (app/globals.css). It reads as one sentence */}
          <p className="lead statement">
            {INDEPENDENCE.split(" ").map((word, i) => (
              <Fragment key={i}><span style={{ "--i": i } as CSSProperties}>{word}</span>{" "}</Fragment>
            ))}
          </p>
          <a className="link" href="#faq">Read the safety questions</a>
        </div>

        <div className="safety">
        {lists.map((list) => (
          <div key={list.key} className={`safety__list safety__list--${list.key}`}>
            <h3>{list.head}</h3>
            <ul>
              {list.rules.map((rule) => <li key={rule}>{rule}</li>)}
            </ul>
          </div>
        ))}

        <figure className="safety__demo">
          <div className="entry sighting">
            <div className="entry__head"><span>Report a sighting</span></div>
            <dl className="entry__cells entry__cells--stack">
              <div><dt>Where you saw it</dt><dd>Pinned on the map</dd></div>
              <div><dt>When you saw it</dt><dd>Today, <span className="num">22:15</span></dd></div>
              <div><dt>Seen from a safe distance</dt><dd>You never need to go closer</dd></div>
            </dl>
            <div className="sighting__switch">
              <span id="anon-label">Anonymous mode</span>
              <button
                type="button"
                role="switch"
                aria-checked={anon}
                aria-labelledby="anon-label"
                className="switch"
                onClick={() => setAnon(!anon)}
              >
                <span className="switch__knob" />
              </button>
            </div>
            <p className="sighting__preview">
              The owner sees <strong>{anon ? "a sighting, not who sent it" : "your sighting and your name"}</strong>
            </p>
          </div>
          <figcaption>Try it: switch anonymous mode on and off.</figcaption>
        </figure>
        </div>
      </div>
    </section>
  )
}
