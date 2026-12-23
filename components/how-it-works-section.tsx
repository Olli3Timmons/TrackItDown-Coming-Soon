import { step } from "@/components/feature-art"
import { ScrollScene } from "@/components/scroll-scene"
import { AcrossScene, GapScene, WindowScene } from "@/components/street-art"
import { Pin, Town } from "@/components/town-map"

// The walkthrough: one made-up theft through one night, four moments that carry on from the hero's alert, edge to edge in
// the dark (owner's pick, 2026-12-22). Nothing is pinned. Drawings, not app screenshots, until there are some from
// Android with no money or real places in them (owner, 2026-12-21).
const moments = [
  { time: "22:05", title: "You report it", text: "Tell the police first. Then add photos and where it was last seen. You can offer a reward for sightings.", Art: GapScene },
  { time: "22:06", title: "People nearby get an alert", text: "They see your vehicle, its number plate and any reward.", Art: WindowScene },
  { time: "22:15", title: "Someone sees it", text: "They send you a sighting from where they’re safe, and can stay anonymous.", Art: AcrossScene },
  { time: "22:16", title: "It’s on your map", text: "Every sighting appears there, and you can share the map with the police. Don’t go to the vehicle yourself." },
]

// The thread from one time to the next: an ink line that wanders a few pixels either side of the margin and back. It is
// stretched to fit, so its line width is held in app/globals.css (owner's pick of the line options, 2026-12-23).
const THREAD = "M8 0C14 6.7 14 13.3 8 20S2 33.3 8 40S14 53.3 8 60S2 73.3 8 80S14 93.3 8 100"

export function HowItWorksSection() {
  return (
    <section className="section section--band night" id="how-it-works" aria-labelledby="steps-h">
      <div className="container night__head">
        <h2 id="steps-h">From report to sighting</h2>
        <p>One example evening. The times and details are made up.</p>
      </div>
      {/* role="list": Safari drops list semantics when the numbers are removed */}
      <ol className="night__list" role="list">
        {moments.map(({ time, title, text, Art }, i) => (
          <li key={time}>
            {i < moments.length - 1 && (
              <svg className="night__thread" viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true">
                <path d={THREAD} />
              </svg>
            )}
            <span className="night__ring" aria-hidden="true" />
            <div className="container moment">
              <p className="moment__time">{time}</p>
              <div className="moment__words"><h3>{title}</h3><p>{text}</p></div>
            </div>
            {Art ? <ScrollScene className="ink ink--wide"><Art /></ScrollScene> : (
              <ScrollScene className="night__town">
                <Town id="steps">
                  <g className="s-pop" style={step(0.2, 0.16)}><Pin x={236} y={190} w={132}>Last seen 21:40</Pin></g>
                  <g className="s-pop" style={step(0.6, 0.2)}><Pin x={372} y={120} w={136} seen>Sighting, 22:15</Pin></g>
                </Town>
              </ScrollScene>
            )}
          </li>
        ))}
      </ol>
      <p className="container night__uk">Works anywhere in the UK, including Scotland and Northern Ireland.</p>
    </section>
  )
}
