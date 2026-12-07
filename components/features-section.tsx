
// What else the app does. Each fact comes from the app's terms and privacy pages (public/app/*.html) or the FAQ: change
// them together. The drawings are decorative and hold generic, made-up content: no plates, places or names.
const features = [
  {
    key: "chat",
    title: "Message each other",
    text: "Owners and spotters can send messages in the app, and you can block anyone who messages you.",
    art: (
      <div className="art__chat">
        <span>Was the back window broken?</span>
        <span>No, it looked fine.</span>
      </div>
    ),
  },
  {
    key: "area",
    title: "Choose your alert area",
    text: "Pick where you want to hear about stolen vehicles. Its centre is rounded to about a kilometre before it’s stored.",
    art: <div className="art__rings"><span className="art__chip">Your alert area</span></div>,
  },
  {
    key: "rough",
    title: "Others see a rough location",
    text: "Where a vehicle was last seen is shown to about a kilometre, unless you say it was taken from a street or car park.",
    art: <div className="art__blur"><span className="art__chip">About 1 km</span></div>,
  },
  {
    key: "location",
    title: "No background tracking",
    text: "The app asks for your location only while you’re using it.",
    art: <p className="art__row"><span>Location</span><strong>While using the app</strong></p>,
  },
  {
    key: "anon",
    title: "Stay anonymous",
    text: "Turn on anonymous mode and the owner sees your sighting, not who sent it.",
    art: <p className="art__row"><span>New sighting</span><strong>From: anonymous</strong></p>,
  },
  {
    key: "share",
    title: "One map to share",
    text: "Sightings sit together on your map, which you can share with the police.",
    art: (
      <div className="art__route">
        <span className="art__chip num">22:15</span>
        <span className="art__chip num">22:48</span>
        <span className="art__chip num">23:05</span>
      </div>
    ),
  },
]

export function FeaturesSection() {
  return (
    <section className="section" id="features" aria-labelledby="features-h">
      <div className="container">
        <div className="head">
          <h2 id="features-h">More in the app</h2>
          <p className="lead">Built so people can help without giving much away.</p>
        </div>
        <ul className="features">
          {features.map((f) => (
            <li key={f.key} className="feature">
              <div className={`art art--${f.key}`} aria-hidden="true">{f.art}</div>
              <div className="feature__text">
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
