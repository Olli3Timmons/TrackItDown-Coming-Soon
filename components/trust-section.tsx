"use client"

import { useState } from "react"

// Split: the safety rules as ruled rows on five columns; on seven, the app's sighting form with a working anonymous
// switch, so a visitor sees what the owner would see. Nothing is sent: it is a preview of the setting, not a form.
const rules = [
  "Report a theft to the police first. If a crime is happening, call 999.",
  "Never approach a stolen vehicle or confront anyone. Watch from a safe distance.",
  "Rewards are for information only. Turn on anonymous mode to keep your name off a sighting.",
]

export function TrustSection() {
  const [anon, setAnon] = useState(true)

  return (
    <section className="section section--well" id="safety" aria-labelledby="safety-h">
      <div className="container split">
        <div className="split__text">
          <h2 id="safety-h">Safety comes before any vehicle</h2>
          <p className="lead">TrackItDown is independent and not affiliated with any police force.</p>
          <ol className="rules">
            {rules.map((r) => <li key={r}>{r}</li>)}
          </ol>
          <a className="link" href="#faq">Read the safety questions</a>
        </div>

        <figure className="split__visual">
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
          <figcaption>Try the switch: anonymous mode keeps your name off a sighting.</figcaption>
        </figure>
      </div>
    </section>
  )
}
