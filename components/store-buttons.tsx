import Link from "next/link"
import { Smartphone } from "lucide-react"
import { storeButtons } from "@/lib/store"

// The two store buttons. The visible words are the accessible name, so before launch they say "coming soon" aloud too.
export function StoreButtons() {
  return (
    <ul className="stores">
      {storeButtons().map(({ lead, name, href }) => {
        const words = (
          <>
            <Smartphone className="store__icon" aria-hidden="true" />
            <span className="store__lead">{lead}</span> <span className="store__name">{name}</span>
          </>
        )
        return (
          <li key={name}>
            {href === null ? <span className="store store--off">{words}</span>
              : href.startsWith("/") ? <Link className="store" href={href}>{words}</Link>
              : <a className="store" href={href}>{words}</a>}
          </li>
        )
      })}
    </ul>
  )
}
