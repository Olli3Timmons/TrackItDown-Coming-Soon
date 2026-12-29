import type { MetadataRoute } from "next"
import { LAUNCHED } from "@/lib/store"

// /download joins once it links to the stores (before launch it is noindex)
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/stolen-car", "/prevent-car-theft", "/stolen-vehicle-alerts", "/report-a-sighting", "/check-if-a-car-is-stolen", "/privacy", "/support", "/app/privacy", "/app/terms", "/app/safety", ...(LAUNCHED ? ["/download"] : [])]
  // lastModified only where a date is kept on purpose: the advice pages' "we checked this page" dates (same as
  // dateModified in each page). Other pages get none rather than a guess.
  const checked: Record<string, string> = { "/stolen-car": "2026-12-29", "/prevent-car-theft": "2026-12-11", "/check-if-a-car-is-stolen": "2026-12-29" }
  return pages.map((p) => ({ url: `https://www.trackitdown.co.uk${p}`, ...(checked[p] && { lastModified: checked[p] }) }))
}
