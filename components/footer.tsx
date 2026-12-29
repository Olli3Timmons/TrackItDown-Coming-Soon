import { LAUNCHED, platformsFor } from "@/lib/store"
import { LogoMark } from "@/components/logo-mark"
import { StoreButtons } from "@/components/store-buttons"
import { SectionLink } from "@/components/section-link"
import { SafetyLine } from "@/components/safety-line"

// The close and the footer, on every page (/download and /support hide the close: see globals.css). The close is the job
// (try): the platforms and the store buttons. Then the links and the legal line. "/#…" so the links also work from the
// other pages.
const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#safety", label: "Safety rules" },
  { href: "/#faq", label: "FAQ" },
  { href: "/stolen-car", label: "Car stolen?" },
  { href: "/prevent-car-theft", label: "Prevent theft" },
  { href: "/stolen-vehicle-alerts", label: "Stolen vehicle alerts" },
  { href: "/report-a-sighting", label: "Report a sighting" },
  { href: "/check-if-a-car-is-stolen", label: "Check a car" },
  { href: "/about", label: "About" },
  { href: "/support", label: "Support" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
]

export function Footer() {
  return (
    <footer id="contact">
      <section className="close" aria-labelledby="close-h">
        <div className="container close__text">
          <h2 id="close-h">{LAUNCHED ? `Get TrackItDown on ${platformsFor()}` : `TrackItDown is coming to ${platformsFor()}`}</h2>
          <p className="close__lead">When a vehicle is stolen near you, you&rsquo;ll get an alert. Seen it? Send the owner a sighting.</p>
          <p className="close__safety"><SafetyLine /></p>
          <StoreButtons />
        </div>
      </section>

      <div className="container letter">
        <div className="letter__links">
          <div className="letter__brand">
            <SectionLink className="wordmark" href="/#top" aria-label="TrackItDown home">
              <span className="wordmark__tile" aria-hidden="true"><LogoMark /></span>
              <span>TrackItDown</span>
            </SectionLink>
            <p>Stolen vehicle reports, shared with people nearby</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              {links.map(({ href, label }) => <li key={label}><SectionLink href={href}>{label}</SectionLink></li>)}
            </ul>
          </nav>
          <p className="letter__stay">Independent, not connected to any police force.</p>
        </div>

        {/* The company number is a legal requirement on UK company websites.
            TODO(founder): add the registered office address here too (Companies Act trading disclosures). */}
        <p className="letter__legal">&copy; 2026 Trackitdown Ltd. Registered in England &amp; Wales, company no. 17532660.</p>
      </div>
    </footer>
  )
}
