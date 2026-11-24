import { cn } from "@/lib/utils"

// Status chips, not buttons: nothing to click until the store listings exist.
// shortcut: text only, because Apple and Google license their badges for listed apps; swap in the official
// "Pre-order on the App Store" / "Pre-register on Google Play" badges, linked, once those listings are set up.
const stores = ["App Store", "Google Play"]

export function StoreBadges({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap justify-center gap-2 lg:justify-start", className)} aria-label="App stores">
      {stores.map((store) => (
        <li key={store} className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-3.5 text-sm">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#ff9f0a]" />
          <span className="font-medium text-foreground">{store}</span>
          <span className="text-muted-foreground">coming soon</span>
        </li>
      ))}
    </ul>
  )
}
