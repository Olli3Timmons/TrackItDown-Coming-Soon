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
    // No prices or figures here: the app's terms (public/app/terms.html) carry them
    a: "An owner can offer a cash reward when they list a vehicle. If a sighting leads to the vehicle being recovered and the owner credits it, the person who sent it can be paid from the reward, once they pass identity checks with our payment provider. Rewards are for sightings, so never go after a vehicle or confront anyone to earn one. The app's terms, at trackitdown.co.uk/app/terms, have the full details.",
  },
  {
    q: "Can I report a sighting anonymously?",
    a: "You can hide your name from the owner. Choose “Hide my name” when you send a sighting, or in the app's settings. We still know which account sent it.",
  },
  {
    q: "How do sightings reach the police?",
    // TODO(founder): confirm the app never sends anything to the police itself
    a: "TrackItDown doesn't send reports to the police. Sightings appear on the owner's map, and the owner can share them with the police.",
  },
  {
    q: "What data does the app collect?",
    // TODO(founder): summarise the app privacy policy (location use, retention) once written
    a: "The app's privacy policy, at trackitdown.co.uk/app/privacy, explains what it collects and how it uses your location. This website only asks for your details if you send us a message.",
  },
  {
    q: "Where can I get the app?",
    // TODO(founder): iPhone launch date, once known. Never say or imply the app is free (owner, 2026-12-14)
    a: "On Google Play, for Android. It's coming to iPhone, but we don't have a date yet.",
  },
]

// The questions in three groups; the words and the JSON-LD stay as they are
const groups = [
  { label: "Safety", items: [0, 1, 2] },
  { label: "Rewards and sightings", items: [3, 4, 5] },
  { label: "The app", items: [6, 7] },
]

// The page each answer mentions, by its place in the list. The app's own pages are files, not routes, so all of these are
// plain links.
const more: Record<number, { href: string; label: string }> = {
  1: { href: "/stolen-car", label: "What to do first if your car is stolen" },
  3: { href: "/app/terms", label: "Read the app’s terms" },
  4: { href: "/report-a-sighting", label: "How to report a sighting" },
  6: { href: "/app/privacy", label: "Read the app’s privacy policy" },
  7: { href: "/download", label: "Get the app" },
}

// The head, then each group as rows that open to show the answer (native disclosure: works without script)
export function FaqSection() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-h">
      <div className="container faq">
        <div className="head faq__head">
          <h2 id="faq-h">FAQ</h2>
          <p className="lead">About safety, rewards and getting the app.</p>
        </div>
        {groups.map(({ label, items }) => (
          <div key={label} className="faq__group" role="group" aria-labelledby={`faq-${items[0]}`}>
            <h3 id={`faq-${items[0]}`} className="faq__label">{label}</h3>
            <ul className="faq__cards">
              {items.map((i) => (
                <li key={faqs[i].q} className="faq__card">
                  <details className="faq__row">
                    <summary><h4>{faqs[i].q}</h4></summary>
                    <p>{faqs[i].a}</p>
                    {more[i] && <p><a className="link" href={more[i].href}>{more[i].label}</a></p>}
                  </details>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
