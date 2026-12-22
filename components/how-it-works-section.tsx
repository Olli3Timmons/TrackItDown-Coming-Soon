import { AlertArt, ReportArt, SeenArt, step } from "@/components/feature-art"
import { ScrollScene } from "@/components/scroll-scene"
import { Pin, Town } from "@/components/town-map"

// The walkthrough: one made-up theft through one evening, four moments that carry on from the hero's alert. Nothing is
// pinned. Drawings, not app screenshots, until there are some from Android with no money or real places in them (owner,
// 2026-12-21). The last moment has no drawing: it is the owner's map.
const moments = [
  { time: "22:05", title: "You report it", text: "Tell the police first. Then add photos and where it was last seen. You can offer a reward for sightings.", Art: ReportArt },
  { time: "22:06", title: "People nearby get an alert", text: "They see your vehicle, its number plate and any reward.", Art: AlertArt },
  { time: "22:15", title: "Someone sees it", text: "They send you a sighting from where they’re safe, and can stay anonymous.", Art: SeenArt },
  { time: "22:16", title: "It’s on your map", text: "Every sighting appears there, and you can share the map with the police. Don’t go to the vehicle yourself." },
]

export function HowItWorksSection() {
  return (
    <section className="section" id="how-it-works" aria-labelledby="steps-h">
      <div className="container">
        <div className="moments__head">
          <h2 id="steps-h">From report to sighting</h2>
          <p>One example evening. The times and details are made up.</p>
        </div>
        {/* role="list": Safari drops list semantics when the numbers are removed */}
        <ol className="moments" role="list">
          {moments.map(({ time, title, text, Art }) => (
            <li key={time} className="moment">
              <p className="moment__time">{time}</p>
              <div className="moment__words"><h3>{title}</h3><p>{text}</p></div>
              {Art ? <ScrollScene className="ink"><Art /></ScrollScene> : (
                <ScrollScene className="moment__town">
                  <Town id="steps">
                    <g className="s-pop" style={step(0.2, 0.16)}><Pin x={236} y={190} w={132}>Last seen 21:40</Pin></g>
                    <g className="s-pop" style={step(0.6, 0.2)}><Pin x={372} y={120} w={136} seen>Sighting, 22:15</Pin></g>
                  </Town>
                </ScrollScene>
              )}
            </li>
          ))}
        </ol>
        <p className="moments__uk">Works anywhere in the UK, including Scotland and Northern Ireland.</p>
      </div>
    </section>
  )
}
