// The app is app-only and both stores go live at launch. Until then both links stay null: the store buttons say
// "coming soon" and open /download. They are our own design: Apple and Google license their badges for listed apps.
// TODO(founder): at launch, paste the two store listing URLs here. That one change points the store buttons at the
// stores, adds "Get the app" to the nav, and turns on /download's store links and phone redirect.
// "referrer" tells Google Play the visit came from this site, so Play Console can count it (owner, 2026-12-21). The same
// for everyone: it says nothing about the visitor.
export const STORE_URLS: { ios: string | null; android: string | null } = {
  ios: null,
  android: "https://play.google.com/store/apps/details?id=com.olliet97.trackitdown&referrer=utm_source%3Dtrackitdown.co.uk%26utm_medium%3Dwebsite",
}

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

// The two stores. Before launch both open /download, which says the app isn't out. If one store lists first, the other
// has no link: its button says "Coming soon on" that phone, and can't be pressed.
export function storeButtons(urls: typeof STORE_URLS = STORE_URLS) {
  const soon = urls.ios || urls.android ? null : "/download"
  return [
    { name: "Google Play", phone: "Android", lead: urls.android ? "Get it on" : "Coming soon to", href: urls.android ?? soon },
    { name: "App Store", phone: "iPhone", lead: urls.ios ? "Download on the" : "Coming soon to the", href: urls.ios ?? soon },
  ]
}

// The store for a visitor's device from its user agent; null on a desktop or an unknown device (the page shows both).
// shortcut: user-agent sniffing; iPadOS reports itself as a Mac, so iPads get the both-stores page, which still works.
export function storeFor(userAgent: string, urls: typeof STORE_URLS = STORE_URLS): string | null {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return urls.ios
  if (/Android/i.test(userAgent)) return urls.android
  return null
}
