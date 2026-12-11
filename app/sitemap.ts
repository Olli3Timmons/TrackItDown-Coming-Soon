import type { MetadataRoute } from "next"
import { LAUNCHED } from "@/lib/store"

// /download joins once it links to the stores (before launch it is noindex)
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/stolen-car", "/prevent-car-theft", "/privacy", "/support", "/app/privacy", "/app/terms", "/app/safety", ...(LAUNCHED ? ["/download"] : [])]
  return pages.map((p) => ({ url: `https://www.trackitdown.co.uk${p}` }))
}
