# TrackItDown site audit — 24 Nov 2026

Scope: `main` at 6488eaf, production build served locally (`next start`), Lighthouse 12 (mobile and desktop presets), headless Chrome at 390px and 1440px.

## Stack snapshot

- **Framework:** Next.js 16.2 (App Router, Turbopack), React 19.2, TypeScript 5.7. Every route is static (`○`).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`) with tokens in `app/globals.css`. There's a shadcn/ui kit in `components/ui/` (Radix), but the page doesn't use it.
- **Components:** 10 page components in `components/`. Only the hero phone, How it works, header and safety art are client components. Motion uses `framer-motion` through `LazyMotion` + `m`, with `MotionConfig reducedMotion="user"`.
- **Images:** `next/image`, but `images.unoptimized: true`, so the 600×1172 WebP files ship as-is. All four app screens are skeleton placeholders until real screenshots arrive.
- **Fonts:** Inter via `next/font` (self-hosted, `display: swap`). Apple devices get the system font.
- **Metadata:** the `metadata` export in `app/layout.tsx`, a generated OG image (`app/opengraph-image.tsx`), `robots.ts` and `sitemap.ts`. No canonical URL and no structured data.
- **Analytics:** Vercel Web Analytics (no cookies).

## Baseline scores (before)

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile | 94 (LCP 3.1 s, CLS 0.001, TBT 70 ms) | 100 | 96* | 100 |
| Desktop | 100 (LCP 0.6 s) | 96 | 96* | 100 |

\*The only best-practices failure is a 404 for `/_vercel/insights/script.js`, which only exists on Vercel. Production should score 100 here.

Build: passes. `tsc --noEmit`: clean. **`npm run lint`: broken**, because `eslint` isn't installed.

---

## Findings, ranked by impact

### High

**H1. No real primary action** (your issue 1)
The only button, "See how it works", scrolls down the page. There's no way to hear about the launch and no store badges. "Coming soon" badges did exist, but they were removed in a5905a8 because they weren't clickable.
*Fix:* add a "Get notified at launch" email form in the hero and the final CTA, with "Coming soon" store pills next to it (see decisions D1–D3). Keep "See how it works" as the secondary link.

**H2. The company's registered office address is missing**
The Companies (Trading Disclosures) Regulations 2008 require a company website to show its registered name, number, place of registration **and registered office address**. The footer and privacy page have the first three but no address.
*Fix:* add the address to the footer and privacy page. **I need the address from you** (it's on Companies House).

**H3. The contact email undermines trust** (your issue 5)
`trackitdowwnn@gmail.com` is a free Gmail account with a doubled "w" and "n", so it reads like a typo or an imitation account. It appears in the footer and twice in the privacy notice.
*Fix:* use a domain address such as `hello@trackitdown.co.uk`. Free forwarding through Cloudflare Email Routing or ImprovMX, or a paid Google Workspace mailbox, would work. The address is held in one constant so it's a one-line swap. **Your choice; I won't set up any mail service.**

**H4. No FAQ and thin content on rewards, data and the police** (your issues 6 and 7)
Visitors' real questions go unanswered: is this the police? what do I do first? how do rewards work? is my location shared? how does a sighting reach the police?
*Fix:* add an FAQ section built on native `<details>`, so the answers are in the HTML for search engines and work without JavaScript. Answer only from confirmed facts and mark every unknown with a `TODO` (draft below). Add `FAQPage` and `Organization` JSON-LD.
Note: since 2023 Google shows FAQ rich results only for government and health sites, so the JSON-LD won't add a rich snippet. It still helps other search engines and AI answers, and the on-page FAQ is the real gain.

**H5. Safety messaging is good but only appears mid-page**
"Call 999 first", "never approach" and "rewards are for information only" are all in the Safety section, but nowhere near the action buttons.
*Fix:* keep the Safety section and add a short safety line under the hero action. Repeat it in the FAQ and in the footer's small print.

### Medium

**M1. How it works ships twice** (your issue 2) — *confirmed*
The pinned scroll story (md and up) and the stacked list (mobile, or reduced motion) are both in the server HTML, and CSS hides one. Screen readers only get one copy (`display:none`), but crawlers, reader mode and text extractors see every step `<h3>` twice. The same three placeholder screens also appear in the hero, so the page shows identical images up to three times.
*Fix:* render one `<ol>` of steps. Each step keeps its own phone image for the stacked layout. On md and up, those images are hidden and one sticky phone (decorative, `aria-hidden`) shows the active step. The text then exists once.

**M2. Colour contrast fails on desktop** (Lighthouse a11y 96)
Inactive How it works steps are dimmed to `opacity-30`, which gives 1.6:1 for body text and 2.4:1 for headings on black.
*Fix:* dim inactive steps to `opacity-60` (about 4.6:1), or fade the colour rather than the whole element.

**M3. The header has one link, hidden until you scroll** (your issue 8)
At the top of the page the header shows only the logo.
*Fix:* add "How it works · Safety · FAQ" links (sm and up), plus a "Get notified" pill that's always visible. On phones, show the logo and the pill only (no hamburger menu; the footer repeats the links).

**M4. The footer is thin and sits inside `<main>`** (your issue 5)
Inside `<main>`, the `<footer>` isn't exposed as a contentinfo landmark. It only has Privacy and Contact.
*Fix:* move the footer out of `<main>` and give it columns: **Product** (How it works, Safety, FAQ), **Support** (Contact, FAQ), **Legal** (Privacy, Terms). Add the company line with the registered office (H2) and a one-line safety reminder.

**M5. No Terms page** (your issue 5)
*Fix:* add a `/terms` stub page that says, truthfully, that terms will be published before the app launches, with a code `TODO`. **Real terms text has to come from you or a solicitor.**

**M6. The privacy notice will become false once a form exists**
It currently says "No accounts, forms or sign-ups".
*Fix:* in the same commit as the form, update the notice: what's collected (email), why (launch notification, with consent), the processor (whichever backend you pick), how long it's kept, and how to unsubscribe. The wording on lawful basis and retention is marked `TODO` for you to confirm.

**M7. Lint is broken and type errors are ignored**
The `lint` script calls `eslint`, which isn't installed, and `next.config.mjs` sets `typescript.ignoreBuildErrors: true`.
*Fix:* add `eslint` and `eslint-config-next` as dev dependencies with a flat config. Turn off `ignoreBuildErrors`; `tsc` is already clean.

**M8. No canonical URL**
*Fix:* set `alternates.canonical: '/'` in the layout and `'/privacy'` on the privacy page. That's one line each.

### Low

**L1. Full stops at the end of headings** (your issue 4)
The Apple-style full stops are deliberate but inconsistent. The h1 is a full sentence, while "How TrackItDown works." and "Safety first." are labels.
*Decision:* drop them from section headings (labels) and keep the h1's punctuation, since it's two real sentences ("Stolen vehicle? …find it.").

**L2. Alt text** (your issue 3) — *mostly a false positive*
The `alt=""` images sit inside a `PhoneFrame` with `role="img"` and an `aria-label` that describes the whole sequence. That's the correct pattern for a stack of crossfading images. The logo images are decorative next to the visible "TrackItDown" text. Lighthouse and axe pass.
*Fix:* nothing needed. M1 removes the duplicates, and every remaining image ends up with either meaningful alt text or a labelled container.

**L3.** `lang="en"` → `en-GB`. That's one attribute.

**L4. Inconsistent title separators**
The default title uses " - " and the Open Graph title uses " — ".
*Fix:* use " — " in both.

**L5. Images aren't optimised** (`unoptimized: true`)
Lighthouse estimates about 23 KB of savings on mobile.
*Fix:* either enable Vercel image optimisation (it uses the free-tier quota, and there are only about 5 source images) or export 2× sizes for the 240px and 340px slots. This is low priority until real screenshots land.

**L6. Unused code: `components/ui/*`, `theme-provider.tsx`, `recharts`, `date-fns` and others**
They aren't imported, so they add no bundle weight, only install time.
*Fix:* leave them for now; this is a separate clean-up.

**L7. Only HSTS is set as a security header**
*Fix (optional):* add `X-Content-Type-Options`, `Referrer-Policy` and `frame-ancestors 'none'` through `headers()` in `next.config.mjs`.

**L8. The "Under a minute" claim needs evidence**
Under ASA/CAP rules, the hero stat "Under a minute to report" needs evidence, for example a timed run of the real report flow. Keep it if you've timed it.

---

## MotionSites shortlist

Plan: **free** (3 prompt opens left through MCP; premium items show only title and preview). MotionSites items are AI design *prompts* (text plus a preview), not React components. "Adapting" one means taking its layout and interaction pattern and rebuilding it in our Tailwind tokens, Inter, the black/white palette with `#0071e3`, and the logo tile. Most of the library is high-gloss SaaS (smoky gradients, 3D, video backgrounds). Every pick below keeps only the *structure* and drops the effects.

| Section | Pick (real library id) | Access | Why it fits / what we take |
|---|---|---|---|
| Hero (pre-launch app) | **Keep our hero**; take the inline form from `vexor-cta` | free | Nothing in the library beats the current text-left, phone-right hero with its pause control. We only need the action. `vexor-cta` is a centred heading with one inline "email + button" pill: the calmest capture pattern in the library. We drop its smoky red background. |
| | alt: `waitlist-hero` | premium | Hero with a built-in email field. It can't be opened on the free plan, so it's reference only. |
| How it works (3 steps) | **Keep our pinned scroll story** (fix M1) | — | It's already a purpose-led scroll interaction. `nexacore-process` (premium, Process) is the closest library match, but it's unopenable and adds nothing to ours. |
| Waitlist / email capture | **`vexor-cta`** | free | As above. One field, one button, a single short line of reassurance underneath. |
| | alt: `no-code-waitlist` | free | A dedicated waitlist block. Its preview is a video stream, so I haven't verified the layout. |
| Store badge CTAs | none in the library | — | No result matched app-store badges. We'll restore our own "Coming soon" pills from git history (a5905a8^), text only (see D3). |
| FAQ accordion | **`faq-cta`** | free | White background, accordion on the right, CTA card on the left, then a column footer. It matches our "questions + final action + footer" ending. We swap its rainbow card for our dark band. |
| | alt: `solace-faq` | free | A single centred accordion column. Simpler; we'd drop the halftone backdrop. |
| Trust / safety | **Keep our safety bento**; reference `guardnet-benefits` | free | `guardnet-benefits` is three dark cards with a centre visual, which is the same idea as our existing bento (call 999, radar, anonymous toggle). Ours already carries purposeful micro-interactions, so no change beyond moving the safety line up (H5). |
| Founder story | **Keep our quote**; reference `kova-testimonial` / `arceage-testimonial` | premium | Both are testimonial layouts. We have only one real quote, the founder's, and **must not invent testimonials**, so the current editorial quote stays. |
| Header | **`atlas-nav`** (layout only) | free | Logo left, text links, pill button right. We take that row and skip its mega-menu dropdown. |
| Footer | **`faq-cta`'s footer** | free | Brand with one-line blurb, link columns, small print. It pairs with the FAQ pick. |
| | alt: `wayfinder` | free | Centred logo, one row of links, legal line. The calmest option if you prefer minimal. |

The 3 free opens would go to `faq-cta`, `vexor-cta` and `atlas-nav`, but only after you approve.

**Motion rules:** no new libraries. Use the existing `framer-motion` LazyMotion and the `Reveal` component. The FAQ uses native `<details>` with a CSS-only chevron and height transition. Form success and error states fade only. Everything respects `prefers-reduced-motion` through the existing `MotionConfig` and `motion-safe:` variants.

---

## Build plan (after approval)

Branch: `site-improvements`, one commit per section.

1. **How it works:** one step list, no duplicated text, contrast fix (M1, M2).
2. **Primary CTA:** waitlist form (server action, zod validation, honeypot, consent line) in the hero and final CTA, "Coming soon" store pills, and a safety line under the hero action (H1, H5). *Blocked on D1/D2.*
3. **Privacy notice:** add the waitlist section (M6). Same PR as step 2.
4. **FAQ:** a `<details>` accordion, `FAQPage` + `Organization` JSON-LD, plus a link in the header and footer (H4).
5. **Header:** nav links and an always-visible "Get notified" pill (M3).
6. **Footer and Terms:** columns, moved outside `<main>`, registered office `TODO`, `/terms` stub added to the sitemap (H2, M4, M5).
7. **Polish:** heading full stops, canonical, `en-GB`, title separator (L1, L3, L4, M8).
8. **Tooling:** eslint dev dependencies and config, remove `ignoreBuildErrors` (M7).
9. **Verify:** build, lint, tsc, screenshots at 390 and 1440px, Lighthouse before/after table.

### Draft FAQ (facts only; `TODO` = needs you)

1. **Is TrackItDown connected to the police?** No. It's independent and not affiliated with any police force. Always report a theft to the police first.
2. **My vehicle has just been stolen. What do I do first?** If it's happening now, call 999. Otherwise report it to the police on 101 or online and get a crime reference number. Then report it on TrackItDown.
3. **I think I've spotted a stolen vehicle. Should I approach it?** Never. Note the location and time from a safe distance, report the sighting in the app, and call 999 if a crime is in progress.
4. **How do rewards work?** Owners can choose to offer a cash reward for information that helps find their vehicle. Rewards are for information only. `TODO: how and when rewards are paid.`
5. **Can I report a sighting anonymously?** Yes. Turn on anonymous mode in settings, and the owner sees the sighting but not who sent it.
6. **How do sightings reach the police?** Sightings appear on the owner's map, and the owner can share them with the police. TrackItDown doesn't send reports to the police itself. `TODO: confirm.`
7. **What data does the app collect, and is my location shared?** `TODO: the app privacy policy`, published before launch.
8. **Where does it work?** Across the UK, including Scotland and Northern Ireland.
9. **When does it launch, and is it free?** `TODO: no date yet. Free/paid unknown.`

## Decisions needed from you

- **D1. Waitlist or not.** On 4 Nov and again on 17 Nov you decided *against* an email form ("not needed"). This brief asks for one. Do you want it now?
- **D2. Backend** (if D1 is yes). Options, none set up yet:
  - **Supabase** (already connected here): a free table with an insert-only RLS policy, written by a server action.
  - **Resend Audiences** (the repo used Resend before): stores contacts and can send the launch email later. Free tier.
  - **Formspree / Tally / Web3Forms**: no code beyond a POST, but a third-party form host.
- **D3. Store badges.** Apple and Google license their badges only for listed apps, and "Pre-order" / "Pre-register" badges exist only once a store listing does. I recommend **text-only "Coming soon" pills** ("iPhone — coming soon", "Android — coming soon") without the Apple or Play logos until the listings exist.
- **D4. Inputs:** registered office address, contact email, store links (later), and Terms text, plus the FAQ `TODO`s.

---

## Outcome (branch `site-improvements`, 24 Nov 2026)

Decisions taken: **D1 = no email form**, so text-only "Coming soon" store pills plus "See how it works". The privacy notice is unchanged because the site still collects nothing. **D3 = text-only pills.** D2 is not needed.

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile before → after | 94 → 94 (LCP 3.1 → 3.0 s, TBT 70 → 30–40 ms) | 100 → 100 | 96 → 96* | 100 → 100 |
| Desktop before → after | 100 → 100 | **96 → 100** | 96 → 96* | 100 → 100 |

\*Still only the local 404 for the Vercel Analytics script.

Done: H1 (as pills), H4, H5, M1–M5, M7, M8, L1, L3, L4. Not done (low, optional): L5, L6, L7. Open TODOs are marked `TODO(founder)` in the code:
- H2: registered office address (`components/footer.tsx`, JSON-LD in `app/page.tsx`)
- H3: domain contact email (`lib/site.ts`)
- M5: real terms text (`app/terms/page.tsx`, then remove noindex and add it to the sitemap)
- FAQ: how rewards are paid, app data/privacy, launch date and price, and confirming sightings never go to the police directly (`components/faq-section.tsx`)
- Store links: swap in the official badges once listings exist (`components/store-badges.tsx`)
