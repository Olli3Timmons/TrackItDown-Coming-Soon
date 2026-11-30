import { LAUNCHED, MAIN_ACTION, platformsFor } from "@/lib/store"
import Image from "next/image"
import Link from "next/link"
import { SafetyLine } from "@/components/safety-line"
import { CONTACT_EMAIL } from "@/lib/site"

// The close and the footer, shared with /download, /privacy and /terms. The close is the job (try): an ink band with
// the platforms and the app's last screen (public/images/app/hero.webp, a placeholder until the real screenshot lands);
// at launch the download button returns beside the head. Then footer: letter close, the founder's note signed, the links
// and the legal line. "/#…" so the links also work from the other pages.
const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#safety", label: "Safety rules" },
  { href: "/#faq", label: "FAQ" },
  { href: `mailto:${CONTACT_EMAIL}`, label: "Email us" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
]

export function Footer() {
  return (
    <footer id="contact">
      {/* The founder's note opens the close, signed, so the ink band is the last thing before the links */}
      <div className="container letter__open">
        <figure className="letter__note">
          {/* Two tones: the reason he built it at full ink, the rest quieter; the opening mark hangs in the margin */}
          <blockquote>
            <p>
              <span className="letter__mark">&ldquo;</span><span className="letter__lead">I started TrackItDown after my own car
              was stolen.</span>{" "}I know how helpless it feels, and how much faster recovery could be if communities worked
              together.&rdquo;
            </p>
          </blockquote>
          <figcaption>
            {/* The app's mark stands in for a photo: none has been supplied */}
            <span className="wordmark__tile" aria-hidden="true"><Image src="/images/logo-mark.svg" alt="" width={16} height={16} /></span>
            <span className="letter__by"><strong>Oliver</strong><span>Founder of TrackItDown</span></span>
          </figcaption>
        </figure>
      </div>

      <section className="close" aria-labelledby="close-h">
        <div className="container close__grid">
          <div className="close__text">
            <h2 id="close-h">{LAUNCHED ? `Get TrackItDown on ${platformsFor()}` : `TrackItDown is coming to ${platformsFor()}`}</h2>
            <p className="close__safety"><SafetyLine /></p>
            {LAUNCHED && (
              <Link className="btn btn--primary" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</Link>
            )}
          </div>
          <div className="screen close__screen" data-slot="close" data-kind="product" data-alt="The TrackItDown app's home screen">
            <Image src="/images/app/hero.webp" alt="The TrackItDown app's home screen" width={600} height={1172} />
          </div>
        </div>
      </section>

      <div className="container letter">
        <div className="letter__links">
          <div className="letter__brand">
            <Link className="wordmark" href="/#top" aria-label="TrackItDown home">
              <span className="wordmark__tile" aria-hidden="true"><Image src="/images/logo-mark.svg" alt="" width={16} height={16} /></span>
              <span>TrackItDown</span>
            </Link>
            <p>Stolen vehicle reports, shared with people nearby</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              {links.map(({ href, label }) => <li key={label}><Link href={href}>{label}</Link></li>)}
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
