import { ChevronDown } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { StoreBadges } from "@/components/store-badges"

// Facts only (see the founder-confirmed list); unknowns say so honestly and carry a TODO.
// Also feeds the FAQPage JSON-LD in app/page.tsx, so the markup always matches what's on screen.
export const faqs = [
  {
    q: "Is TrackItDown connected to the police?",
    a: "No. TrackItDown is independent and not affiliated with any police force. Always report a theft to the police first.",
  },
  {
    q: "My vehicle has just been stolen. What should I do first?",
    a: "If the theft is happening now, call 999. Otherwise report it to the police on 101 or through your force's website and get a crime reference number. Then tell your insurer, and report it on TrackItDown so people nearby can look out for it.",
  },
  {
    q: "I think I've spotted a stolen vehicle. Should I approach it?",
    a: "Never. Note where and when you saw it from a safe distance and report the sighting in the app. If a crime is happening, call 999.",
  },
  {
    q: "How do rewards work?",
    // TODO(founder): how and when rewards are paid, then replace the last sentence
    a: "Owners can choose to offer a cash reward for information that helps find their vehicle. Rewards are for information only: never approach a vehicle or confront anyone to earn one. We'll explain how rewards are paid before the app launches.",
  },
  {
    q: "Can I report a sighting anonymously?",
    a: "Yes. Turn on anonymous mode in the app's settings and the owner sees your sighting, not who sent it.",
  },
  {
    q: "How do sightings reach the police?",
    // TODO(founder): confirm the app never sends anything to the police itself
    a: "TrackItDown doesn't pass reports to the police. Sightings appear on the owner's map, and the owner can share them with the police.",
  },
  {
    q: "What data will the app collect?",
    // TODO(founder): summarise the app privacy policy (location use, retention) once written
    a: "The app will have its own privacy policy, published before launch, explaining what it collects and how location is used. This website doesn't ask for any personal details.",
  },
  {
    q: "Where does TrackItDown work?",
    a: "Across the UK, including Scotland and Northern Ireland.",
  },
  {
    q: "When will the app be available?",
    // TODO(founder): launch date and whether the app is free, once known
    a: "It's coming soon to iPhone and Android. We don't have a launch date yet.",
  },
]

// Layout adapted from MotionSites "FAQ CTA": closing call-to-action card beside the accordion
export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-12 px-4 py-24 sm:py-32">
      <div className="mx-auto grid max-w-5xl items-start gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        <Reveal className="band-dark rounded-3xl px-8 py-16 text-center lg:sticky lg:top-20">
          <h2 id="download" className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-balance sm:text-4xl">
            TrackItDown is coming
            <br />
            <span className="text-muted-foreground">to iPhone and Android</span>
          </h2>
          <p className="mx-auto mt-6 max-w-sm text-lg text-muted-foreground">
            Report a stolen vehicle in under a minute and let people nearby help you find it.
          </p>
          <StoreBadges className="mt-8 lg:justify-center" />
        </Reveal>

        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">Questions</h2>
          <div className="mt-8 space-y-3">
            {faqs.map(({ q, a }) => (
              <details key={q} className="faq group rounded-xl border border-black/[0.06] bg-background shadow-[0_2px_8px_rgb(0_0_0/0.02)] transition-shadow open:shadow-[0_4px_12px_rgb(0_0_0/0.05)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
