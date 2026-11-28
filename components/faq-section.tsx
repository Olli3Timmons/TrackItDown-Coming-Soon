import { CONTACT_EMAIL } from "@/lib/site"

// Facts only (see the founder-confirmed list); unknowns say so honestly and carry a TODO.
// Also feeds the FAQPage JSON-LD in app/page.tsx, so the markup always matches what's on screen.
// "Where does TrackItDown work?" moved to the How it works intro, leaving eight (the taste-skill FAQ takes 5 to 8).
export const faqs = [
  {
    q: "Is the TrackItDown app connected to the police?",
    a: "No. TrackItDown is independent and not affiliated with any police force. Always report a theft to the police first.",
  },
  {
    q: "My vehicle has just been stolen. What should I do first?",
    a: "If the theft is happening now, call 999. Otherwise report it to the police on 101 or through your force's website and get a crime reference number. Then tell your insurer, and report it on TrackItDown so people nearby can look out for it.",
  },
  {
    q: "I think I've spotted a stolen vehicle. Should I approach it?",
    a: "Never. Note where and when you saw it from a safe distance and report the sighting in the app. If a crime is happening, call 999.",
  },
  {
    q: "How do rewards for sightings work?",
    // TODO(founder): how and when rewards are paid, then replace the last sentence
    a: "Owners can choose to offer a cash reward for information that helps find their vehicle. Rewards are for information only: never approach a vehicle or confront anyone to earn one. We'll explain how rewards are paid before the app launches.",
  },
  {
    q: "Can I report a sighting anonymously?",
    a: "Yes. Turn on anonymous mode in the app's settings and the owner sees your sighting, not who sent it.",
  },
  {
    q: "How do sightings reach the police?",
    // TODO(founder): confirm the app never sends anything to the police itself
    a: "TrackItDown doesn't pass reports to the police. Sightings appear on the owner's map, and the owner can share them with the police.",
  },
  {
    q: "What data will the app collect?",
    // TODO(founder): summarise the app privacy policy (location use, retention) once written
    a: "The app will have its own privacy policy, published before launch, explaining what it collects and how location is used. This website doesn't ask for any personal details.",
  },
  {
    q: "When will the app be available?",
    // TODO(founder): launch date and whether the app is free, once known
    a: "It's coming soon to iPhone and Android. We don't have a launch date yet.",
  },
]

// faq (taste-skill), every answer open (no accordion): the head row, then the eight answers in two columns,
// so the section holds one screen at 1440 (on the page's split, eight answers ran to 1.5 screens)
export function FaqSection() {
  return (
    <section className="section" id="faq" style={{ "--hm": 2 } as React.CSSProperties} aria-labelledby="faq-h">
      <div className="wrap">
        <div className="section-head section-head--split">
          <div>
            <h2 id="faq-h">Questions</h2>
            <p>About safety, rewards and when the app arrives.</p>
          </div>
          <a className="link" href={`mailto:${CONTACT_EMAIL}`}>Email us a question</a>
        </div>
        <div className="grid">
          <div className="faq faq--cols span-12">
            {faqs.map(({ q, a }) => (
              <div key={q} className="faq__item">
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
