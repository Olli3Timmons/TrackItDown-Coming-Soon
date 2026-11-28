import Image from "next/image"

// steps (taste-skill): three cards, each with its step's app screen on a phone, cut by the panel's foot.
// The screens are placeholders until the real screenshots arrive (same paths, public/images/app/).
const steps = [
  {
    title: "Report your vehicle",
    text: "Add photos and the last known location in under a minute, and offer a reward if you choose.",
    image: "/images/app/step-1.webp",
  },
  {
    title: "Alert nearby members to your vehicle",
    text: "Members near you get an alert and can report a sighting, anonymously if they choose.",
    image: "/images/app/step-2.webp",
  },
  {
    title: "Track the sightings",
    text: "Sightings appear on a live map that you can share with the police.",
    image: "/images/app/step-3.webp",
  },
]

export function HowItWorksSection() {
  return (
    <section className="section" id="how-it-works" style={{ "--hm": 2 } as React.CSSProperties} aria-labelledby="steps-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="steps-h">TrackItDown in 3 steps. <span className="muted">From report to sighting.</span></h2>
          <p>Anywhere in the UK, including Scotland and Northern Ireland.</p>
        </div>
        <div className="grid">
          {steps.map((s, i) => (
            <article key={s.title} className="card card--row card--open">
              <div className="step__text">
                <span className="step-num">{i + 1}</span>
                <h3 className="card__title">{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className="panel">
                <div className="stage stage--fade-b">
                  <div className="at-rise phone-rise">
                    <div className="device">
                      <Image src={s.image} alt={`Step ${i + 1} in the TrackItDown app: ${s.title.toLowerCase()}`} width={600} height={1172} />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
