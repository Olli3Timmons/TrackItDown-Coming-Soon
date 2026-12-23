import { AnonArt, AreaArt, ChatArt, RoughArt } from "@/components/feature-art"
import { FeaturesStage } from "@/components/features-stage"
import { ScrollScene } from "@/components/scroll-scene"

// What else the app does (owner's pick of three layouts, 2026-12-23): the words pass while a 3D model of each holds still
// beside them. Each fact comes from the app's terms and privacy pages (public/app/*.html) or the FAQ: change them together.
// The models are in feature-models.js, in this order. The app does use the phone's location, with permission, so never say
// or suggest here that it doesn't.
const features = [
  { title: "Message each other", text: "Owners and spotters can send messages in the app, and you can block anyone who messages you.", Art: ChatArt },
  { title: "Choose your alert area", text: "Pick where you want to hear about stolen vehicles. Its centre is rounded to about a kilometre before it’s stored.", Art: AreaArt },
  { title: "Others see a rough location", text: "Where a vehicle was last seen is shown to about a kilometre, unless you say it was taken from a street or car park.", Art: RoughArt },
  { title: "Stay anonymous", text: "Turn on anonymous mode and the owner sees your sighting, not who sent it.", Art: AnonArt },
]

export function FeaturesSection() {
  return (
    <section className="section section--well" id="features" aria-labelledby="features-h">
      <div className="container">
        <div className="head features__head">
          <h2 id="features-h">More in the app</h2>
          <p className="lead">Built so people can help without giving much away.</p>
        </div>
        <div className="walk">
          <FeaturesStage />
          {/* role="list": Safari drops list semantics when the bullets are removed */}
          <ul className="walk__list" role="list">
            {features.map(({ title, text, Art }) => (
              <li key={title} className="walk__part">
                <div className="walk__art"><ScrollScene className="ink" length={3200}><Art /></ScrollScene></div>
                <div className="walk__words"><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
