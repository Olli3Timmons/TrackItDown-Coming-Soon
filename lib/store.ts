// The app is app-only and both stores go live at launch. Until then both links stay null: the site's main action is
// "See how it works" and no store link or badge appears anywhere (Apple and Google license their badges for listed apps).
// TODO(founder): at launch, paste the two store listing URLs here. That one change switches the nav, hero and close to
// "Get the app" (-> /download), flips the "coming soon" lines, and turns on /download's store links and phone redirect.
export const STORE_URLS: { ios: string | null; android: string | null } = { ios: null, android: null }

export const LAUNCHED = Boolean(STORE_URLS.ios || STORE_URLS.android)

// The platforms headlines name: the live stores once either is set (one may launch first), both while neither is
export function platformsFor(urls: typeof STORE_URLS = STORE_URLS): string {
  const live = [urls.ios && "iPhone", urls.android && "Android"].filter(Boolean)
  return live.length ? live.join(" and ") : "iPhone and Android"
}

// The one main action, worded the same in the nav, the hero and the close (taste-skill copy rule 5)
export const MAIN_ACTION = LAUNCHED
  ? { label: "Get the app", href: "/download" }
  : { label: "See how it works", href: "/#how-it-works" }

// The store for a visitor's device from its user agent; null on a desktop or an unknown device (the page shows both).
// shortcut: user-agent sniffing; iPadOS reports itself as a Mac, so iPads get the both-stores page, which still works.
export function storeFor(userAgent: string, urls: typeof STORE_URLS = STORE_URLS): string | null {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return urls.ios
  if (/Android/i.test(userAgent)) return urls.android
  return null
}
