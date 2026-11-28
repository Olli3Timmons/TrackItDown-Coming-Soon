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

// The questions in three groups, numbered across the page in CSS (public/page.css), so the words and the JSON-LD stay as they are
const groups = [
  { label: "Safety", items: [0, 1, 2] },
  { label: "Rewards and sightings", items: [3, 4, 5] },
  { label: "The app", items: [6, 7] },
]

function FaqGroup({ label, items, className }: { label: string; items: number[]; className: string }) {
  const id = `faq-${label.split(" ")[0].toLowerCase()}`
  return (
    <div className={`faq-group ${className}`} role="group" aria-labelledby={id}>
      <p id={id} className="t-label faq-group__label">{label}</p>
      <div className="faq">
        {items.map((i) => (
          <div key={faqs[i].q} className="faq__item">
            <h3>{faqs[i].q}</h3>
            <p>{faqs[i].a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// faq (taste-skill), every answer open (no accordion), two screens (--h: 2): the head with safety beside rewards, then the
// app questions beside the 999 card. From 1280 each half takes its own screen (the kit's .g2 rows, in public/page.css);
// below that the halves flow, since six answers cannot hold one tablet screen. The card repeats the FAQ's own facts (hidden on a phone).
export function FaqSection() {
  return (
    <section className="section" id="faq" style={{ "--h": 2, "--hm": 2 } as React.CSSProperties} aria-labelledby="faq-h">
      <div className="wrap">
        <div className="group">
          <div className="section-head section-head--split">
            <div>
              <h2 id="faq-h">Questions</h2>
              <p>About safety, rewards and when the app arrives.</p>
            </div>
            <a className="link" href={`mailto:${CONTACT_EMAIL}`}>Email us a question</a>
          </div>
          <div className="grid grid--top">
            <FaqGroup {...groups[0]} className="span-6" />
            <FaqGroup {...groups[1]} className="span-6 start-7" />
          </div>
        </div>
        <div className="grid fill faq-row">
          <FaqGroup {...groups[2]} className="span-6" />
          <aside className="emergency span-6 start-7" aria-label="If your vehicle has just been stolen">
            <div className="emergency__head">
              <p className="emergency__num" aria-hidden="true">999</p>
              <p className="emergency__lead">If your vehicle has just been stolen</p>
            </div>
            {/* The steps of answer 02, in order */}
            <ol className="emergency__steps">
              <li>If the theft is happening now, call 999.</li>
              <li>Otherwise report it to the police on 101 or through your force&rsquo;s website.</li>
              <li>Get a crime reference number.</li>
              <li>Tell your insurer.</li>
              <li>Report it on TrackItDown so people nearby can look out for it.</li>
            </ol>
          </aside>
        </div>
      </div>
    </section>
  )
}
