import type { MetadataRoute } from "next"

// /download is left out on purpose: it sends Android phones, and so Google's phone crawler, on to Google Play
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/stolen-car", "/prevent-car-theft", "/stolen-vehicle-alerts", "/report-a-sighting", "/check-if-a-car-is-stolen", "/privacy", "/support", "/app/privacy", "/app/terms", "/app/safety"]
  // lastModified only where a date is kept on purpose: the advice pages' "we checked this page" dates (same as
  // dateModified in each page). Other pages get none rather than a guess.
  const checked: Record<string, string> = { "/stolen-car": "2026-12-29", "/prevent-car-theft": "2026-12-29", "/check-if-a-car-is-stolen": "2026-12-29" }
  return pages.map((p) => ({ url: `https://www.trackitdown.co.uk${p}`, ...(checked[p] && { lastModified: checked[p] }) }))
}
