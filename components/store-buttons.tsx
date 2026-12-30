import Image from "next/image"
import Link from "next/link"
import { Smartphone } from "lucide-react"
import { storeButtons } from "@/lib/store"

// The stores’ own badges, unaltered (public/images/badges), as their brand rules require. They link only to the listings.
const BADGES: Record<string, { className: string; file: string; width: number; height: number }> = {
  "App Store": { className: "store-badge store-badge--apple", file: "app-store-en.svg", width: 120, height: 40 },
  "Google Play": { className: "store-badge", file: "google-play-en.png", width: 646, height: 250 },
}

function StoreBadge({ name, alt, href, first }: { name: string; alt: string; href: string; first?: boolean }) {
  const { className, file, width, height } = BADGES[name]
  return (
    <a className={className} href={href}>
      <Image src={`/images/badges/${file}`} alt={alt} width={width} height={height} unoptimized preload={first} />
    </a>
  )
}

// The live stores as badges, then a matching button for a phone the app hasn't reached (owner, 2026-12-23). That one isn't
// a link, because there is nowhere to go yet, and it is our own design: the stores license their badges only for listed
// apps. Before launch both are buttons to /download. `first` is for the ones on the opening screen: their badges load early.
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
                : href.startsWith("/") ? <Link className="store" href={href}>{words}</Link>
                : <StoreBadge name={name} alt={`${lead} ${name}`} href={href} first={first} />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
