import Link from "next/link"
import { OwnerArt, SpotterArt } from "@/components/feature-art"
import { ScrollScene } from "@/components/scroll-scene"
import { StoreButtons } from "@/components/store-buttons"

// The two people the app serves, each headed by a drawing that plays with scrolling. The page's one light band.
// No prices, fees or money figures on the site (owner's call, 2026-12-14): the app's terms carry them.
const sides = [
  {
    title: "Your vehicle was stolen",
    Art: OwnerArt,
    steps: [
      "Report it to the police first and get a crime reference number.",
      "List it with photos and where it was last seen.",
      "Pass each sighting to the police. Don’t go there yourself.",
      "If a sighting gets your vehicle back, you choose which one to credit.",
    ],
    more: { href: "/stolen-car", label: "What to do first if your car is stolen" },
  },
  {
    title: "You’ve spotted one",
    Art: SpotterArt,
    steps: [
      "Stay where you’re safe. Never approach or follow the vehicle, or confront anyone.",
      "Send a photo with where and when you saw it, but only if you can take one safely.",
      "If the owner offered a reward and credits your sighting, you can be paid from it.",
      "To be paid, you pass identity checks with Stripe, our payment provider.",
    ],
    more: { href: "/stolen-vehicle-alerts", label: "How stolen vehicle alerts work" },
  },
]

// data-nosnippet: Google was quoting the payment step as the search text for the whole site (2026-12-23)
export function RewardsSection() {
  return (
    <section className="section section--band" id="rewards" aria-labelledby="rewards-h" data-nosnippet>
      <div className="container">
        <div className="head">
          <h2 id="rewards-h">Whichever side you’re on</h2>
          <p className="lead">One person has lost a vehicle. Someone else might drive past it.</p>
        </div>

        <div className="sides">
          {sides.map((side) => (
            <div key={side.title} className="side">
              <ScrollScene className="art side__art"><side.Art /></ScrollScene>
              <h3>{side.title}</h3>
              <ol>
                {side.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              {side.more && <p className="side__more"><Link className="link" href={side.more.href}>{side.more.label}</Link></p>}
            </div>
          ))}
        </div>
        <div className="section__cta"><StoreButtons /></div>
      </div>
    </section>
  )
}
