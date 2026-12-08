
import { AppArt, RewardArt, SafetyArt } from "@/components/feature-art"
import { ScrollScene } from "@/components/scroll-scene"

// Facts only (see the founder-confirmed list); unknowns say so honestly and carry a TODO.
// Also feeds the FAQPage JSON-LD in app/page.tsx, so the markup always matches what's on screen.
// "Where does TrackItDown work?" moved to the How it works intro, leaving eight (the taste-skill FAQ takes 5 to 8).
export const faqs = [
  {
    q: "Is the TrackItDown app connected to the police?",
    a: "No. TrackItDown is independent and isn't connected to any police force. Always report a theft to the police first.",
  },
  {
    q: "My vehicle has just been stolen. What should I do first?",
    a: "If the theft is happening now, call 999. If not, report it to the police on 101 or on your force's website, and get a crime reference number. Then tell your insurer and report it on TrackItDown so people nearby can look out for it.",
  },
  {
    q: "I think I've spotted a stolen vehicle. Should I approach it?",
    a: "Never. Note where and when you saw it, from a safe distance, and report the sighting in the app.",
  },
  {
    q: "How do rewards for sightings work?",
    // Money facts come from the app's terms (public/app/terms.html): change both together
    a: "To list a vehicle you either offer a cash reward of £100 to £10,000, or pay a £5 listing fee for 15 days. When you pay either one, we add a platform fee of 1.5% plus 20p, which is 28p on the listing fee. The listing fee isn't refunded, and the platform fee only comes back if we refund everything you paid. A reward is paid up front and held by our payment provider, and its listing lasts 15 days, or 30 days with £250 or more. If a sighting leads to your vehicle being recovered, you credit it, that person gets 95% and we keep 5%. A reward nobody earns is refunded minus our 5%. Rewards are for information only, so never approach a vehicle or confront anyone to earn one. The app's terms, at trackitdown.co.uk/app/terms, have the full details.",
  },
  {
    q: "Can I report a sighting anonymously?",
    a: "Yes. Turn on anonymous mode in the app's settings, or switch it on when you send a sighting, and the owner sees your sighting, not who sent it.",
  },
  {
    q: "How do sightings reach the police?",
    // TODO(founder): confirm the app never sends anything to the police itself
    a: "TrackItDown doesn't send reports to the police. Sightings appear on the owner's map, and the owner can share them with the police.",
  },
  {
    q: "What data will the app collect?",
    // TODO(founder): summarise the app privacy policy (location use, retention) once written
    a: "The app's privacy policy, at trackitdown.co.uk/app/privacy, explains what it collects and how it uses your location. This website only asks for your details if you send us a message.",
  },
  {
    q: "When will the app be available?",
    // TODO(founder): launch date and whether the app is free, once known
    a: "It's coming soon to iPhone and Android. We don't have a launch date yet.",
  },
]

// The questions in three groups, each with its drawing; the words and the JSON-LD stay as they are
const groups = [
  { label: "Safety", items: [0, 1, 2], Art: SafetyArt },
  { label: "Rewards and sightings", items: [3, 4, 5], Art: RewardArt },
  { label: "The app", items: [6, 7], Art: AppArt },
]

// The head (title and one line), then each group: its name and drawing on the left, its answers on the right. The left
// side holds still while a long group scrolls past. Every answer is always visible.
export function FaqSection() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-h">
      <div className="container">
        <div className="head faq__head">
          <h2 id="faq-h">FAQ</h2>
          <p className="lead">About safety, rewards and when the app arrives.</p>
        </div>
        {groups.map(({ label, items, Art }) => (
          <div key={label} className="faq__group" role="group" aria-labelledby={`faq-${items[0]}`}>
            <div className="faq__side">
              <h3 id={`faq-${items[0]}`} className="faq__label">{label}</h3>
              <ScrollScene className="art faq__art"><Art /></ScrollScene>
            </div>
            <ul className="faq__cards">
              {items.map((i) => (
                <li key={faqs[i].q} className="faq__card">
                  <h4>{faqs[i].q}</h4>
                  <p>{faqs[i].a}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
