import type { ReactNode } from "react"
import type { Metadata } from "next"
import { headers } from "next/headers"
import Image from "next/image"
import { redirect } from "next/navigation"
import Link from "next/link"
import { SafetyLine } from "@/components/safety-line"
import { StoreButtons } from "@/components/store-buttons"
import { share } from "@/lib/share"
import { LAUNCHED, STORE_URLS, storeFor, platformsFor } from "@/lib/store"

const TITLE = "Download the app"
const DESCRIPTION = LAUNCHED
  ? `Get TrackItDown on ${platformsFor()}.${STORE_URLS.ios ? "" : " It’s coming to iPhone."} Report a stolen vehicle, or get an alert when one is stolen near you.`
  : `TrackItDown is coming to ${platformsFor()}.`

// A link that never changes, for print, social posts and QR codes. Before launch it says the app is not out yet
// (static, kept out of search). Once lib/store.ts has a store URL, a phone whose store is live goes straight there, a
// phone whose store isn't is told so first, and a computer gets a QR code to carry on from a phone.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/download" },
  ...share(TITLE, DESCRIPTION),
  ...(LAUNCHED ? {} : { robots: { index: false } }),
}

// The code opens this page, which sends the phone on. Remake it only if this page's address changes.
function Scan({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="get__scan">
      <Image src="/images/download-qr.svg" alt="QR code for trackitdown.co.uk/download" width={296} height={296} />
      <figcaption><strong>{title}</strong>{children}</figcaption>
    </figure>
  )
}

export default async function DownloadPage() {
  let phone: string | undefined
  if (LAUNCHED) {
    // Only read the request once there is somewhere to send it, so the page stays static before launch
    const userAgent = (await headers()).get("user-agent") ?? ""
    const store = storeFor(userAgent)
    if (store) redirect(store)
    phone = userAgent.match(/iPhone|iPad|Android/)?.[0]
  }

  return (
    <main id="top">
      <section className="get">
        <div className="container get__grid">
          <div className="get__words">
            {!LAUNCHED ? (
              <>
                <h1>TrackItDown is coming to iPhone and Android</h1>
                <p className="lead">
                  The app isn&rsquo;t in the App Store or Google Play yet, and we don&rsquo;t have a launch date. This page will link to both stores as soon as it is.
                </p>
                <p><Link className="link" href="/#how-it-works">See how it works</Link></p>
              </>
            ) : phone ? (
              <>
                <h1>TrackItDown isn&rsquo;t on {phone} yet</h1>
                <p className="lead">It&rsquo;s coming to iPhone. You can get it on {platformsFor()} now.</p>
                <div className="get__first">
                  <p>Has your car been stolen?</p>
                  <Link className="btn btn--primary" href="/stolen-car">Here&rsquo;s what to do first</Link>
                </div>
                <Scan title={`Someone with you on ${platformsFor()}?`}>
                  <span>Let them scan this. It opens TrackItDown in Google Play.</span>
                </Scan>
                <StoreButtons first live />
              </>
            ) : (
              <>
                <h1>Get TrackItDown</h1>
                <p className="lead">Report a stolen vehicle in under a minute. People nearby get an alert and send sightings to your map.</p>
                <Scan title="Scan with your phone’s camera">
                  <span>On {platformsFor()}, it opens TrackItDown in {STORE_URLS.ios ? "your app store" : "Google Play"}.</span>
                  <span>Or go to <b>trackitdown.co.uk/download</b></span>
                </Scan>
                <StoreButtons first />
              </>
            )}
            <p className="get__safety"><SafetyLine /></p>
          </div>
          <div className="get__town" role="img" aria-label="A phone with a small town rising out of its screen. The example alert on its lock screen reads: Car stolen in your area. It’s white. Don’t approach it." />
        </div>
      </section>
    </main>
  )
}
