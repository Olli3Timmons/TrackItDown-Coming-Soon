// Share-preview tags for one page. A page that sets its own openGraph or twitter replaces the layout's whole object,
// so each page passes its own title and description here and gets the site-wide fields back with them.
// The picture is app/opengraph-image.tsx: Next only adds it to the page that owns the file, so pages that set their own
// tags must name it (same address the home page serves, minus its cache hash).
const IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "TrackItDown: stolen vehicle? Let your area look out." }

export function share(title: string, description: string, type: "website" | "article" = "website") {
  return {
    openGraph: { title, description, type, url: "./", siteName: "Trackitdown", locale: "en_GB", images: [IMAGE] },
    twitter: { card: "summary_large_image" as const, title, description, images: [IMAGE.url] },
  }
}
