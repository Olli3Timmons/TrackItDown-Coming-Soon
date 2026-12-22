const INDEPENDENCE = "TrackItDown is independent. It isn’t connected to any police force."

// The rules as a Do list and a Don't list, taken from the app's safety page (public/app/safety.html)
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
  return (
    <section className="section section--well" id="safety" aria-labelledby="safety-h">
      <div className="container">
        <div className="head safety__head">
          <h2 id="safety-h">Safety comes before any vehicle</h2>
          <p className="lead statement">{INDEPENDENCE}</p>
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
        </div>
      </div>
    </section>
  )
}
