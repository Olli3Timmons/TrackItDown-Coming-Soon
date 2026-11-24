import Image from "next/image"
import Link from "next/link"
import { CONTACT_EMAIL } from "@/lib/site"

const columns = [
  {
    title: "TrackItDown",
    links: [
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#safety", label: "Safety" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: `mailto:${CONTACT_EMAIL}`, label: "Contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
]

// Columns after MotionSites "FAQ CTA" footer; its newsletter column is the safety reminder here
export function Footer() {
  return (
    <footer className="bg-card px-4 pt-16 pb-8 text-sm text-muted-foreground">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_2fr]">
          <div>
            <div className="flex items-center gap-2">
              {/* The mark is white, so it sits on a dark app-icon tile */}
              <span className="flex h-6 w-6 items-center justify-center rounded-[22%] bg-[#1d1d1f]">
                <Image src="/images/logo-mark.svg" alt="" width={15} height={15} />
              </span>
              <span className="font-semibold text-foreground">TrackItDown</span>
            </div>
            <p className="mt-4 max-w-[16rem] leading-relaxed">
              Report stolen vehicles and let people nearby help find them. Coming soon to iPhone and Android.
            </p>
          </div>

          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-semibold text-foreground">{title}</h2>
              <ul className="mt-3">
                {links.map(({ href, label }) => (
                  <li key={label}>
                    <Link href={href} className="inline-block py-1.5 hover:text-foreground hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="font-semibold text-foreground">Stay safe</h2>
            <p className="mt-3 leading-relaxed">
              TrackItDown is independent and not affiliated with any police force. If a crime is happening, call 999.
              Never approach a stolen vehicle.
            </p>
          </div>
        </div>

        {/* TODO(founder): add the registered office address here, required on company websites (Companies Act trading disclosures) */}
        <p className="mt-12 border-t border-border pt-6 text-xs">
          © 2026 Trackitdown Ltd. Registered in England &amp; Wales, company no. 17532660.
        </p>
      </div>
    </footer>
  )
}
