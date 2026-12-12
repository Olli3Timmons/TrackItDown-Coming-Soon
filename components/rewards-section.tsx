import Link from "next/link"
import { OwnerArt, SpotterArt } from "@/components/feature-art"
import { ScrollScene } from "@/components/scroll-scene"

// The two people the app serves, each headed by a drawing that plays with scrolling, then one reward worked through.
// The page's one light band.
// Money facts come from the app's terms (public/app/terms.html): change both together.
// £500 reward: platform fee 1.5% + 20p = £7.70; 95% = £475; our 5% = £25. Listing fee £5 + 28p.
const sides = [
  {
    title: "Your vehicle was stolen",
    Art: OwnerArt,
    steps: [
      "Report it to the police first and get a crime reference number.",
      "List it with photos, where it was last seen, and a reward or the listing fee.",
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
      "Send where and when you saw it. Add a photo only if you can take one safely.",
      "If the owner credits your sighting, you get 95% of any reward.",
      "To be paid, you pass identity checks with Stripe, our payment provider.",
    ],
  },
]

const outcomes = [
  { when: "A sighting gets it back", rows: [["The spotter gets", "£475"], ["We keep", "£25"]] },
  { when: "Nobody earns it", rows: [["You get back", "£475"], ["We keep", "£25"]] },
]

export function RewardsSection() {
  return (
    <section className="section section--band" id="rewards" aria-labelledby="rewards-h">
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

        <div className="money">
          <div className="money__pay">
            <h3>A £500 reward, worked through</h3>
            <p className="money__total num">£507.70</p>
            <p>What you pay: the £500 reward plus a £7.70 platform fee.</p>
          </div>
          {outcomes.map((o) => (
            <div key={o.when} className="money__case">
              <h4>{o.when}</h4>
              <dl>
                {o.rows.map(([label, amount]) => (
                  <div key={label}><dt>{label}</dt><dd className="num">{amount}</dd></div>
                ))}
              </dl>
            </div>
          ))}
          <p className="money__note">
            The platform fee isn’t normally refunded. Without a reward, listing costs £5.28 for 15 days (£5 plus a 28p
            platform fee) and isn’t refunded. Rewards are for sightings. Never go after a vehicle to earn one. <a className="link" href="/app/terms">Read the full terms</a>.
          </p>
        </div>
      </div>
    </section>
  )
}
