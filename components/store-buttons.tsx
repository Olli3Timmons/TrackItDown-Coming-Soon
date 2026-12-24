import Image from "next/image"
import Link from "next/link"
import { Smartphone } from "lucide-react"
import { storeButtons } from "@/lib/store"

// Google’s own badge, unaltered (public/images/badges), as its brand rules require. It links only to the listing.
function GooglePlayBadge({ href, first }: { href: string; first?: boolean }) {
  return (
    <a className="store-badge" href={href}>
      <Image src="/images/badges/google-play-en.png" alt="Get it on Google Play" width={646} height={250} unoptimized preload={first} />
    </a>
  )
}

// The live stores as buttons, then a matching one for a phone the app hasn't reached (owner, 2026-12-23). That one isn't a
// link, because there is nowhere to go yet, and it is our own design: Apple licenses its logo and badge only for listed
// apps. Before launch both are buttons to /download. `first` is for the ones on the opening screen: their badge loads early.
// `live` leaves out a store that isn't open yet, where the words beside it already say so.
export function StoreButtons({ first, live }: { first?: boolean; live?: boolean }) {
  const stores = storeButtons().filter(({ href }) => href || !live)
  return (
    <div className="stores">
      <ul className="stores__list">
        {stores.map(({ lead, name, phone, href }) => {
          const words = (
            <>
              <Smartphone className="store__icon" aria-hidden="true" />
              <span className="store__lead">{href ? lead : "Coming soon on"}</span> <span className="store__name">{href ? name : phone}</span>
            </>
          )
          return (
            <li key={name}>
              {!href ? <span className="store">{words}</span>
                : name === "Google Play" && href.startsWith("http") ? <GooglePlayBadge href={href} first={first} />
                : href.startsWith("/") ? <Link className="store" href={href}>{words}</Link>
                : <a className="store" href={href}>{words}</a>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
