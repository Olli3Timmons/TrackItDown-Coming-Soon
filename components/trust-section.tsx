// split-text-left (taste-skill) on the surface band (rhythm surface-pairs). The frame holds the app's sighting form
// (the kit's toggles fragment, rewritten): where and when, from a distance, and the anonymous switch.
const rules = [
  "Report a theft to the police first. If a crime is happening, call 999.",
  "Never approach a stolen vehicle or confront anyone. Watch from a safe distance.",
  "Rewards are for information only. Turn on anonymous mode to keep your name off a sighting.",
]

export function TrustSection() {
  return (
    <section
      className="section ground-surface"
      id="safety"
      aria-labelledby="safety-h"
    >
      <div className="wrap">
        <div className="grid grid--top fill">
          <div className="span-5 safety__text">
            <h2 id="safety-h">Safety rules for every report and sighting</h2>
            <p className="t-lead">TrackItDown is independent and not affiliated with any police force. Your safety comes before any vehicle.</p>
            <ul className="safety__rules">
              {rules.map((r) => <li key={r}>{r}</li>)}
            </ul>
            <a className="link" href="#faq">Read the safety questions</a>
          </div>
          <div className="frame frame--split frame--lit frame--fill span-6 start-7" role="img" aria-label="Reporting a sighting in the TrackItDown app: where and when you saw it, with anonymous mode on">
            <div className="stage stage--fade-b">
              <div className="at-corner fit sighting-form" aria-hidden="true">
                <div className="ui ui-panel ui-toggles" data-ui="toggles">
                  <div className="ui-head">
                    <svg className="ui-icon ui-toggles__ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z" /><path d="m5.8 8 1.6 1.6 3-3.2" /></svg>
                    <div className="ui-title">Report a sighting</div>
                    <span className="ui-spacer" />
                  </div>
                  <ul className="ui-toggles__list">
                    <li className="ui-tg"><span className="ui-tg__text"><span className="ui-tg__label">Where you saw it</span><span className="ui-tg__sub">Pinned on the map</span></span></li>
                    <li className="ui-tg"><span className="ui-tg__text"><span className="ui-tg__label">When you saw it</span><span className="ui-tg__sub">Today</span></span></li>
                    <li className="ui-tg"><span className="ui-tg__text"><span className="ui-tg__label">Seen from a safe distance</span><span className="ui-tg__sub">You never need to go closer</span></span></li>
                    <li className="ui-tg">
                      <span className="ui-tg__text"><span className="ui-tg__label">Anonymous mode</span><span className="ui-tg__sub">Your name stays off the sighting</span></span>
                      <span className="ui-switch is-on"><i /></span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
