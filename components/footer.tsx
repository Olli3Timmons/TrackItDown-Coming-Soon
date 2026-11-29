import { LAUNCHED, MAIN_ACTION } from "@/lib/store"
import Image from "next/image"
import Link from "next/link"
import { Arrow, SafetyLine } from "@/components/arrow"
import { CONTACT_EMAIL } from "@/lib/site"

// footer.closing (taste-skill): one last screen. Row 1 the close (close-word: the safety rules, then the name set
// large); row 2 footer-columns. "/#…" so the links also work from /privacy and /terms.
const columns = [
  { title: "App", links: [{ href: "/#how-it-works", label: "How it works" }, { href: "/#safety", label: "Safety rules" }] },
  { title: "Help", links: [{ href: "/#faq", label: "Questions" }, { href: `mailto:${CONTACT_EMAIL}`, label: "Email us" }] },
  { title: "Legal", links: [{ href: "/privacy", label: "Privacy" }, { href: "/terms", label: "Terms" }] },
]

export function Footer() {
  return (
    <footer className="footer closing g2m" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        {/* close-word (taste-skill, a software close): the h2 and the safety line, then the name set across the .wrap.
            Before launch there is no button here (the founder dropped "See how it works", which only scrolled back up);
            at launch the download button returns on the head row. The missing button is waived in .taste-skill/waivers.json. */}
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">{LAUNCHED ? "Get TrackItDown on iPhone and Android" : "TrackItDown is coming to iPhone and Android"}</h2>
              <p className="t-lead"><SafetyLine /></p>
            </div>
            {LAUNCHED && (
              <Link className="btn btn--primary" href={MAIN_ACTION.href}>{MAIN_ACTION.label}<Arrow /></Link>
            )}
          </div>
          <p className="close__word" aria-hidden="true">TrackItDown</p>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <Link className="nav__logo" href="/#top" aria-label="TrackItDown home">
                <span className="logo-tile" aria-hidden="true"><Image src="/images/logo-mark.svg" alt="" width={16} height={16} /></span>
                TrackItDown
              </Link>
              <p className="footer__lede">Stolen vehicle reports, shared with people nearby</p>
            </div>
            {columns.map(({ title, links }) => (
              <div key={title} className="span-2 footer__col">
                <h3>{title}</h3>
                <ul>
                  {links.map(({ href, label }) => <li key={label}><Link href={href}>{label}</Link></li>)}
                </ul>
              </div>
            ))}
            <div className="span-2 footer__col">
              <h3>Stay safe</h3>
              <p>Independent, not affiliated with any police force. If a crime is happening, call 999.</p>
            </div>
          </div>
          {/* The company number is a legal requirement on UK company websites (waived in .taste-skill/waivers.json).
              TODO(founder): add the registered office address here too (Companies Act trading disclosures). */}
          <div className="footer__legal">
            <span>&copy; 2026 Trackitdown Ltd. Registered in England &amp; Wales, company no. 17532660.</span>
            <div className="socials" />
          </div>
        </div>
      </div>
    </footer>
  )
}
