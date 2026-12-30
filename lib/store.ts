// The app's two store listings: Android since 21 December 2026, iPhone since 30 December 2026. Set one back to null if a
// store takes the app down: its button then says "Coming soon on" that phone, and /download stops sending phones there.
// "referrer" tells Google Play the visit came from this site, so Play Console can count it (owner, 2026-12-21). The same
// for everyone: it says nothing about the visitor.
export const STORE_URLS: { ios: string | null; android: string | null } = {
  ios: "https://apps.apple.com/gb/app/trackitdown/id6837738609",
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
// has no link: its button says "Coming soon on" that phone, and can't be pressed. Apple's rules put its badge first.
export function storeButtons(urls: typeof STORE_URLS = STORE_URLS) {
  const soon = urls.ios || urls.android ? null : "/download"
  return [
    { name: "App Store", phone: "iPhone", lead: urls.ios ? "Download on the" : "Coming soon to the", href: urls.ios ?? soon },
    { name: "Google Play", phone: "Android", lead: urls.android ? "Get it on" : "Coming soon to", href: urls.android ?? soon },
  ]
}

// The store for a visitor's device from its user agent; null on a desktop or an unknown device (the page shows both).
// shortcut: user-agent sniffing; iPadOS reports itself as a Mac, so iPads get the both-stores page, which still works.
export function storeFor(userAgent: string, urls: typeof STORE_URLS = STORE_URLS): string | null {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return urls.ios
  if (/Android/i.test(userAgent)) return urls.android
  return null
}
