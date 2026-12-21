import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { SafetyLine } from "@/components/safety-line"
import { GooglePlayBadge } from "@/components/store-buttons"
import { LAUNCHED, STORE_URLS, storeFor, platformsFor } from "@/lib/store"

// A link that never changes, for print, social posts and QR codes. Before launch it says the app is not out yet
// (static, kept out of search); once lib/store.ts has the store URLs, a phone goes straight to its store and
// anything else sees both.
export const metadata: Metadata = {
  title: "Download the app",
  description: `Get TrackItDown for ${platformsFor()}.`,
  alternates: { canonical: "/download" },
  ...(LAUNCHED ? {} : { robots: { index: false } }),
}

export default async function DownloadPage() {
  if (LAUNCHED) {
    // Only read the request once there is somewhere to send it, so the page stays static before launch
    const store = storeFor((await headers()).get("user-agent") ?? "")
    if (store) redirect(store)
  }

  return (
    <main id="top">
      <section className="legal-page legal-page--download">
      <article>
        {LAUNCHED ? (
          <>
            <h1>Get TrackItDown</h1>
            <p>Download the app for your phone.{!STORE_URLS.ios && " It isn’t on iPhone yet."}{!STORE_URLS.android && " It isn’t on Android yet."}</p>
            {/* TODO(launch): swap the App Store button for Apple’s official badge once it is listed */}
            <div className="btn-row download__stores">
              {STORE_URLS.ios && <a className="btn btn--primary" href={STORE_URLS.ios}>Download on the App Store</a>}
              {STORE_URLS.android && <GooglePlayBadge href={STORE_URLS.android} />}
            </div>
          </>
        ) : (
          <>
            <h1>TrackItDown is coming to iPhone and Android</h1>
            <p>
              The app isn&rsquo;t in the App Store or Google Play yet, and we don&rsquo;t have a launch date. This page will link to both stores as soon as it is.
            </p>
            <p><Link className="link" href="/#how-it-works">See how it works</Link></p>
          </>
        )}
        <p><SafetyLine /></p>
      </article>
      </section>
    </main>
  )
}
