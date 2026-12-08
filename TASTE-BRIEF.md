# Brief: TrackItDown site redesign

## The client
TrackItDown is an independent UK mobile app (iPhone and Android, not yet released) for stolen vehicles.
An owner reports their stolen car, van or bike in under a minute. People nearby get an alert and can report
sightings, anonymously if they choose. Sightings appear on a map that the owner can share with the police.
Owners can offer a cash reward for information. The founder, Oliver, started it after his own car was stolen.
The company is Trackitdown Ltd (company no. 17532660, England & Wales). The site is https://www.trackitdown.co.uk.

- **Page kind:** `software` (a consumer mobile app)
- **Category:** "a UK community app for reporting stolen vehicles and sightings"
- **Primary action:** "See how it works". There is no store link yet; the store chips say "coming soon".
- **Gate:** `--kind software --category "a UK community app for reporting stolen vehicles and sightings" --primary "See how it works"`

## What the page is for
An advert that makes people want the app when it lands. It is not a waitlist. **No email, sign-up or
notify-me form**: the founder has turned that down twice. Success means a visitor understands the app in
one screen, trusts that it's safe and legitimate, and remembers the name.

## Who it's for
1. **Owners whose vehicle was just stolen.** Stressed, on a phone, wanting to know what to do right now.
2. **People in the community** who might spot a vehicle. They want to help without putting themselves at risk.

**Tone:** calm, plain, reassuring, British English. Civic and neighbourly, never vigilante, never fear-selling.
No "hunt", "catch the thieves" or crime-drama language.

## The stack (build in it, don't replace it)
- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 (tokens in `app/globals.css`), Turbopack,
  framer-motion via `components/motion-provider.tsx` with `reducedMotion="user"`.
- Page: `app/page.tsx` → `HeroSection`, `HowItWorksSection`, `TrustSection` (safety), `FaqSection` (FAQ plus
  closing download card). `Header` and `Footer` live in `app/layout.tsx` and are shared with `/privacy` and `/terms`.
- `images.unoptimized: true` is already set, so a static export (`output: "export"` → `out/`) works for the
  gate. `npm run build` and `npm run lint` must still pass afterwards.
- Keep `components/ui/` alone (unused shadcn kit). Don't add new dependencies unless they're needed.

## Content that must survive (facts are legally checked; ASA/CAP rules apply)
Rewrite for voice if you like, but keep every fact and add none:
- Hero: "Coming soon to iPhone and Android". Report in under a minute, alert people nearby, sightings on a map
  you can share with the police. UK-wide (includes Scotland and Northern Ireland). "Started by a driver
  whose car was stolen". "Independent, not affiliated with any police force".
- How it works, three steps: Report your vehicle → Community gets alerted → Track & recover.
- Safety, three points: always report to the police first (999 if a crime is happening); never approach a
  stolen vehicle, because rewards are for information only; report sightings anonymously (an optional setting).
- The founder quote, attributed to "Oliver, Founder of TrackItDown".
- **The safety note (`components/safety-note.tsx`) must sit next to every call to action**: call 999 first,
  never approach, rewards are for information only.
- FAQ: keep all nine questions and answers in `components/faq-section.tsx`. The same `faqs` array feeds the
  FAQPage JSON-LD in `app/page.tsx`, so on-screen text and structured data must stay identical. Keep the
  `TODO(founder)` comments.
- Footer: the company line, Privacy, Terms and Contact (`CONTACT_EMAIL` from `lib/site.ts`), plus the safety line.

## Claims you must NOT make
- No police partnership, endorsement or "working with the police", and no police imagery, livery,
  blue-and-yellow Battenburg patterns or badges. It must never look official.
- No launch date or "free".
- No statistics, user counts, recovery rates, "thousands of eyes", testimonials or press logos. None exist.
- No social media links. There are none.
- Owner decision, 2026-12-07: the site states the reward range, the listing fee, the platform fee and how rewards
  are paid. The facts come from `public/app/terms.html`; change both together. No other prices.
- No invented app features. The app does exactly: report (photos, last known location, a reward or a listing fee),
  nearby alerts, sightings (optionally anonymous) and a sightings map. Owner decision, 2026-12-07: the site may also
  say owners and spotters can message (and block), users choose an alert area, there is no background location
  tracking, and others see a rough last-seen location unless it was a street or car park. No photo of the founder.

## Visuals
- Owner decision, 2026-12-08: **black and white** (replaces graphite and orange). Light by default with a dark mode
  switch in the header; no colour outside the app screens; pale panels behind drawings; one contrast band. No police
  blue or yellow, no diagonal stripes, chevrons or checks. Links in text need underlines, since they have no colour of
  their own. This replaces the palette advice below.
- **Lead with the app's UI, not stock photography.** The four phone screens in `public/images/app/`
  (`hero`, `step-1`, `step-2`, `step-3`, 600×1172 WebP) are skeleton placeholders. Real screenshots will
  overwrite those same paths later, so keep using those files and paths in phone frames
  (`components/phone-frame.tsx`). Don't bake UI into the images or invent fake data in them.
- If you build HTML UI fragments (an alert card, a map pin, a sighting card), use only generic fictional
  data: no real number plates, real street names or house numbers, no faces, no named people.
- Photographs, if used at all: atmosphere only (a UK street at dusk, a parked car from a distance). No
  identifiable plates or people, no crime scenes, no police. Credit them in the footer line.
- Brand: the logo mark is a white SVG (`public/images/logo-mark.svg`) on a dark rounded app-icon tile.
  The current look is neutral, Apple-like greys with a dark band for How it works. You may deal a new
  palette, but avoid police blue-and-yellow and avoid alarm-red as a dominant colour.
- Effects: `software` allows shaders. Keep them to at most one quiet hero ground with static fallbacks.
  This is a safety product for upset people, so nothing flashy or anxious, and no siren or strobe motion.
  The existing scroll-pinned phone in How it works is a good moment; keep or improve it.
- Fonts: currently Inter via `next/font` (self-hosted, so no requests to Google). If you deal a new
  pairing, load it with `next/font/google` too, not `<link>` tags.

## Keep working
- Accessibility: skip link, `lang="en-GB"`, `prefers-reduced-motion` fallbacks, 4.5:1 contrast (including
  dimmed steps), real headings in order, focus states, the native `<details>` FAQ (works without JS).
- SEO: per-page canonicals, the metadata in `app/layout.tsx`, the JSON-LD, `opengraph-image.tsx`, `robots.ts`
  and `sitemap.ts`.
- The header's dark-glass switch over `.band-dark` sections, or an equivalent.
- `/privacy` and `/terms`: don't change their text. They should still look right with the new header and footer.
- Phones first: most visitors arrive on a phone, possibly minutes after a theft.

## How to work
- Run it on this branch (`site-improvements`) or a new one. **Don't commit or push**; leave the diff for review.
- Start by auditing the current page in the browser and say what you'd change before rebuilding.
- Finish with the `GATE:` line, any waivers with reasons, and a list of every copy change you made.
