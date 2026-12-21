import Image from "next/image"
import Link from "next/link"
import { Smartphone } from "lucide-react"
import { storeButtons } from "@/lib/store"

// Google’s own badge, unaltered (public/images/badges), as its brand rules require. It links only to the listing.
function GooglePlayBadge({ href }: { href: string }) {
  return (
    <a className="store-badge" href={href}>
      <Image src="/images/badges/google-play-en.png" alt="Get it on Google Play" width={646} height={250} unoptimized />
    </a>
  )
}

// The live stores as buttons, then a plain line for a phone the app hasn't reached: a button nobody can tap only gets in
// the way. Before launch both are buttons to /download, and their words say "coming soon" aloud too.
export function StoreButtons() {
  const stores = storeButtons()
  return (
    <div className="stores">
      <ul className="stores__list">
        {stores.map(({ lead, name, href }) => {
          if (!href) return null
          const words = (
            <>
              <Smartphone className="store__icon" aria-hidden="true" />
              <span className="store__lead">{lead}</span> <span className="store__name">{name}</span>
            </>
          )
          return (
            <li key={name}>
              {name === "Google Play" && href.startsWith("http") ? <GooglePlayBadge href={href} />
                : href.startsWith("/") ? <Link className="store" href={href}>{words}</Link>
                : <a className="store" href={href}>{words}</a>}
            </li>
          )
        })}
      </ul>
      {stores.map(({ phone, href }) => !href && <p key={phone} className="stores__soon">Coming to {phone}. No date yet.</p>)}
    </div>
  )
}
