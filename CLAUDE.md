# CLAUDE.md: trackitdown.co.uk

This file covers the TrackItDown website only. The mobile app has its own file.

Source of truth: this file and the live site. `TASTE-BRIEF.md`, `AUDIT.md` and other old notes are history, not instructions.

Last compiled: 16 December 2026, from an interview with Oliver. Updated 22 December 2026, after the overhaul.

## 1. Who I am

- I'm Oliver, founder of TrackItDown (Trackitdown Ltd, company no. 17532660). I started it after my own car was stolen.
- It's just me. I build both the mobile app and this website.
- I can read and write code, but I mainly describe what I want and judge the result.

## 2. What the website is for

- The website is an advert for the mobile app. Its job is to drive app downloads.
- A visitor should understand the app in one screen, trust that it's safe and legitimate, and remember the name.
- Reporting thefts and sightings happens in the app, not on the website. There is no browsing of stolen vehicles in the browser.
- It is not a waitlist: no email capture, sign-up or notify-me form.

The one action:

- "Get the app". Android has been live on Google Play since 21 December 2026.
- iPhone is still to come, with no date. A plain "Coming soon on iPhone" button sits beside Google's badge and isn't a link. (23 December 2026)

Other things visitors can do: read the advice pages, contact me through the form on `/support`, and read About, Privacy and Terms.

### Who it speaks to

- Two readers: an owner whose vehicle has been stolen, and someone nearby who might spot it. Each should see what they would do.
- Phone first.
- Calm, plain, reassuring British English.
- Civic and neighbourly, never vigilante or fear-selling.

## 3. How to work with me

### Before starting any task

- Other sessions push to this repo, including from the app repo. Pull `main` before branching.
- The app's legal pages change often. Check `git log origin/main -- public/app` before quoting them.
- A safety hook may block the first command of a session until you state my request and what the command checks. State them and retry.

### Asking and deciding

- If my request is unclear or could be done two ways, always ask first. Ask one thing at a time.
- For small, clear tasks, just do them.
- For a big visual change, show me two or three options on the real page, filled with real content, before building one fully. Publish the options privately as artifacts so I can choose.
- If I ask for something that goes against the priority order in section 4, tell me the consequence once, then do it. Exception: anything that could put someone in danger or make a false claim. Raise it and wait.

### How to reply to me

- Lead with the answer or result.
- Keep it short. Match the length to the question.
- Plain English. If a technical word is needed, explain it once.
- Text I'm meant to copy goes in one code block.
- Don't repeat my request back or recap what I just said.
- No "would you like me to..." or "I can fix that if you like" endings unless there's a real decision to make.
- No tables where a short list would do. Use a table only to compare several things across several measures.
- One brief apology at most, then the fix.
- Say plainly what failed, was skipped or wasn't checked.

### Git and deployment

Merging to `main` deploys to production. Branch commits get Vercel preview deployments.

- Work on a branch from an up-to-date `main`.
- You may commit and push the branch so Vercel builds a preview.
- Ask me before opening a pull request. Once I agree, open it and give me its link and the Vercel preview link.
- Do not merge until I say so.
- After a merge, confirm the change is on the live site.
- Never slip a cleanup into another task's pull request.

### New standing rules

This file is on the hands-off list. When I give a new standing rule mid-session, show me the exact line you would add here, with the date, and wait for my yes before changing the file.

## 4. What good work means

### The standard to match

"Whichever side you're on" on the home page (`rewards-section.tsx`). It is good because:

- It speaks to both readers, the owner and the person who might spot the vehicle.
- The motion has a job: the ink drawings explain the steps and play as you scroll.
- It is clean and uncluttered: black and white, plain words, little on the page.

New sections should be this clear. Show what happens, don't just decorate or describe it.

### What not good enough looks like

A picture that doesn't show what its heading says, or needs extra cards to explain it. The old first step did this: it said "Report your vehicle" but showed a reward slider.

### When standards conflict

Draft: this order was proposed for me and I have not signed it off. Use it as working guidance.

1. Safety and accuracy of claims.
2. Clarity for a stressed reader.
3. Speed and accessibility.
4. Visual polish and motion.
5. Shipping quickly.

How to apply it:

- An animation drops Performance below 90: try to make it lighter. If it still misses, drop or simplify it, and show me both versions with their scores.
- A clearer sentence breaks the layout: keep the sentence and fix the layout. Never make wording vaguer to make it fit.
- A shorter line loses a safety point or overstates something: use the longer, accurate one.
- An effect makes text hard to read: the effect goes.
- A deadline: ship less, not worse. Cut the extra, never the checks on claims and safety.
- A small score dip that stays above the bar is fine. Don't chase 100 at the cost of the design.

### Before saying work is finished

Commands that must pass:

- `npm test`: every test passes.
- `npm run lint`: no errors and no new warnings.
- `npm run build`: completes with no errors.
- `npm run test:e2e`: every browser journey passes. It builds the site first. Never run its support form tests against the live site, because they send real emails.
- `node scripts/check-must-survive.mjs <address>`: passes against the production build.

Visual checks, run against the production build, not just the dev server:

- Screenshot every changed page at 375, 768 and 1280 px wide, in both light and dark mode (6 per page).
- Look at the screenshots before sending them. Fix any overlap, clipping, sideways scrolling or unreadable contrast.
- If shared styles, the header or the footer changed, also check the other pages that use them.
- If animation changed, check it with reduced motion turned on.
- If a link, button or form changed, click it and tab to it with the keyboard.
- Never send a real message through the support form as a test without asking me.

What to show me:

- What changed, in plain English, in a few lines.
- The screenshots, with before and after for visual changes.
- The result of each command.
- What was not checked and why. Say whether Safari and real phones were checked.
- Anything I need to decide, including any choice made that I didn't ask for.

### Accessibility and speed bars

Accessibility (WCAG 2.2 AA, in both light and dark mode):

- Text contrast at least 4.5:1. Large text (24px, or 18.7px bold), controls and focus outlines at least 3:1.
- Tap targets at least 44 x 44px for buttons and controls. Links inside sentences are exempt.
- Everything works by keyboard, with a visible focus outline.
- No sideways scrolling at 320px wide or at 200% zoom.
- Reduced motion is respected, and every meaningful image has alt text.

Speed (Lighthouse mobile, against the production build):

- Performance 90 or more. Accessibility 100. SEO 100. Best Practices 95 or more.
- Largest Contentful Paint 2.5s or less, layout shift (CLS) 0.1 or less, blocking time 300ms or less.
- Page weight: home under 800 KB, other pages under 400 KB.
- Images: WebP or SVG, each under 200 KB, with width and height set.

Without JavaScript:

- All text, links and FAQ answers are readable, and the support form still submits.
- The theme switch and animations may stop working.

Known exceptions:

- `/download` sends Android phones straight to Google Play, so test it as an iPhone or a computer.
- Locally, the Vercel analytics script returns 404 and logs a console error.

Run Lighthouse on affected pages when layout, images, fonts or scripts change.

### Tests

- Test anything in `lib/` and the server action. Tests sit beside the code.
- The key journeys are tested in `tests/journeys.spec.ts`: the store buttons, `/download` on each device, the support form and the "not found" page. Keep them up to date.
- Two approved exceptions to the package ban: Playwright (dev-only) and `three` (the 3D on the home page). No other packages. (23 December 2026)
- Layout and styling are covered by screenshots, not tests.

## 5. Claims

### Never claim or imply

- Any police partnership, endorsement or "working with the police".
- Anything that looks official: police imagery, livery, badges or blue-and-yellow patterns.
- A launch date for iPhone.
- That the app or a listing is free.
- Statistics, user numbers or recovery rates.
- Testimonials, reviews or press logos. None exist.
- Social media links. There are none.
- Features the app doesn't have.
- Pricing of any kind: no fees, percentages, reward amounts or ranges. Rewards can be mentioned as a feature. (14 December 2026)
- Money inside screenshots. No amounts may be visible in app screens either. (16 December 2026)
- That anyone should approach, follow or go after a vehicle, or confront anyone. Rewards are for sightings.
- Claims we can't evidence, such as "police coordinated", "UK-based servers", "fastest recovery network" or "thousands of local eyes".
- That TrackItDown sends reports to the police. It doesn't. Owners can share their sightings map with them.
- That a vehicle will be recovered. Never promise or suggest it.
- That TrackItDown replaces 999, the police or an insurer.
- Total anonymity. Anonymous mode hides the sender from the owner, and being paid a reward needs an identity check.
- That the app doesn't use or track location. It does, with permission. (23 December 2026)

Also:

- No visible email address. Contact is through `/support` only. The generated app legal pages in `public/app/` show a `@trackitdown.co.uk` address. That is an existing exception: don't copy it anywhere else.
- Google's official badge is in use, unaltered. No Apple badge until the iPhone app is listed. (21 December 2026)

### Allowed claims

- Report a stolen car, van or bike in under a minute (timed).
- People nearby get an alert and send sightings, which appear on a map the owner can share with the police.
- Anonymous reporting is optional, not the default.
- UK-wide, including Scotland and Northern Ireland. On Android now, coming to iPhone.
- Owners and spotters can message and block each other. People choose an alert area.
- Others see only a rough last-seen location unless it was a street or car park.

### Examples and mock-ups

Only made-up data: no real number plates, street names, faces or named people. No photo of me.

## 6. Writing

### The rule

Short, everyday words. Say who does what. Be exact about safety. Never promise an outcome.

### Write like this

- "Stolen vehicle? Let your area look out." Starts with the reader's problem, then asks for calm, neighbourly help.
- "Report it in under a minute. People nearby send sightings to your map." Two short sentences, concrete, nothing promised about getting the vehicle back.
- "TrackItDown doesn't send reports to the police. Sightings appear on the owner's map, and the owner can share them with the police." Says plainly what we don't do, then what you can do.

### Not like this

- "Alert nearby members to your vehicle" became "People nearby get an alert". Stiff, and "members" sounds like a club.
- "Rewards are for information only." became "Rewards are for sightings. Never go after a vehicle to earn one." Vague and easy to misread, on a safety point.
- "I started TrackItDown because I've seen too many cars get stolen and never come back." became "My own car was stolen, and too many others never come back." Left out the real, personal reason.

### Name

Write "TrackItDown". The company is "Trackitdown Ltd". The home page title is "TrackItDown: stolen vehicle alerts near you (UK)". (23 December 2026)

### Words and habits to bin

Draft: this list was proposed for me and I have not signed it off. Use it as working guidance. "Hunt", "catch the thieves" and "members" are confirmed.

- Crime-drama and fear: hunt, catch the thieves, track down the culprits, bust, fight back, take back, vigilante, criminals are watching, before it's too late, don't be the next victim.
- Marketing filler: revolutionary, game-changing, ultimate, powerful, seamless, effortless, cutting-edge, innovative, smart, next-level, unlock, empower, elevate, leverage, supercharge, peace of mind, at your fingertips, join the movement, like never before.
- Clubby or corporate: members, users, solution, platform, ecosystem, utilise, facilitate, assist, in order to. Say "people nearby", "owners", "app", "use", "help", "to".
- Over-promising: guaranteed, instantly, never lose your car again, get your car back, 24/7, trusted by, thousands of.
- Americanisms: license plate (number plate), neighbor (neighbour), organize (organise), center (centre), program (app), law enforcement (the police), gotten (got).
- Punctuation: no em dashes (use a full stop or a comma), no exclamation marks, no emojis, no Title Case headings, no ALL CAPS.
- Sentence shapes: "It's not just X, it's Y." Lists of three for rhythm ("Fast. Simple. Secure."). Rhetorical questions as filler ("Worried about car theft?"). "Whether you're X or Y, ...". "Say goodbye to X", "Imagine...", "Look no further". Sentences over about 20 words.
- "Stolen vehicle?" is fine, because it names the reader's problem.

## 7. Advice pages

Applies to `/stolen-car`, `/prevent-car-theft` and any new ones.

Where facts come from:

- Only official sources: GOV.UK, DVLA, police forces, nidirect (Northern Ireland) and councils. Not blogs, forums, insurer marketing or memory.
- Open the source and read it before writing or changing a fact. If it won't load, leave the fact out and tell me.
- Show me each new or changed fact next to the source line that supports it.
- Link the sources on the page. Update the "checked" date and `dateModified` together, and only after actually rechecking.

Emergency and reporting:

- 999: a theft or other crime happening now, or anyone in danger.
- 101 or the police force's website: reporting a theft afterwards.
- Every advice page keeps the 999 and safety lines.

England, Wales, Scotland and Northern Ireland:

- Don't assume one rule covers the whole UK. Check the source does.
- Where steps, law or bodies differ, name the nation and give its own source.

Insurers and DVLA:

- Say to contact the insurer and check the policy. Never say what an insurer will pay, accept or refuse.
- DVLA steps, forms, fees and time limits must match GOV.UK exactly.
- "No pricing" is about TrackItDown. Official fees may be quoted when sourced.

Off limits:

- Recovering the vehicle yourself, following it, confronting anyone or going to a tracker's location. Tell the police instead.
- Naming or accusing anyone, or suggesting people post suspects' pictures.
- Detail that would help someone steal a vehicle.
- Legal or financial advice, and recommending particular brands.

Changes:

- Don't add a new advice page unless I ask. You may suggest one.
- Keep it short and in plain steps. The reader is stressed.

## 8. Design

### Look and feel

Calm, minimal, clean and trustworthy. It should feel like a well-made app, never like police or crime drama.

References:

- Apple (apple.com): restraint, large clear type, generous space, one idea per section, the product shown as the hero, and a frosted effect on the header only.
- Airbnb: warm, human tone. Rounded, soft UI. Simple step-by-step flows. The site should feel like the same product as the Airbnb-inspired app screens it shows.

Our own style:

- Black and white, with light and dark modes. No colour outside the app screens and Google's badge.
- Never black and yellow. Never police blue and yellow, badges, chevrons or checks.
- Show the 3D town and models, and our ink line drawings, not stock photos. No app screens until I have new Android screenshots with no money or real places. (23 December 2026)
- The home page follows one made-up theft through one evening, starting with the alert a neighbour gets. Inner pages use the same look: a large heading, then ruled rows. (22 December 2026)
- Drawings animate as you scroll. Nothing flashy, no siren or strobe motion, and reduced motion is respected.

### Never

- Gradients on backgrounds, text or buttons.
- Heavy shadows, glows, or glassy and frosted panels beyond the header.
- Pill badges and labels above headings.
- Icons in filled circles or squares.
- Effects for decoration (glows, dot-matrix, loud colour). Show the product.
- Extra banners, warnings or cards that repeat what the page already says.
- Filled drawings. Drawings are ink line drawings.
- A "Contact" link in the nav or an "Email us" link.

### Things I've liked, so don't ban them

- Drawings that animate on hover and on scroll.
- A swipeable row of features on phones.
- A full-width map behind the hero.

### Design history

Things I had built and then removed, so don't bring them back: a black and yellow theme, a graphite and orange theme, a first animated walkthrough that was "nice but empty", a dot-matrix night-town hero with a centred heading and glowing button, a banner across the top ("Coming soon", "not affiliated"), a safety warning under the hero button, and a separate 999 card in the FAQ.

### Motion

What may animate:

- Line drawings: they draw and pop into place. This is the main effect.
- Page blocks: a short upward rise as they arrive.
- The 3D town and models: they move with the scroll. They can't be turned by hand. (24 December 2026)
- Controls and header: small hover, press and hide-on-scroll changes. On computers the header is two floating boxes that shrink into the corners once scrolled and grow back at the top. (24 December 2026)

How it is triggered:

- Scroll position drives drawings and blocks. Scrolling back reverses them.
- On computers, hovering replays a drawing once (3.2 seconds).
- Nothing may depend on hover.
- Nothing loops or moves by itself. Inner pages stay still, including their drawings.

Timing:

- Controls use the `--dur-*` and `--ease-*` tokens (120, 220 or 420ms).
- Scroll effects finish by the time the item is comfortably on screen.

Text stays readable:

- Never fade text. Text may move, but at full opacity. This is strict for all new work.
- Check short pages and the bottom of every page, where a scroll effect can stall halfway.

Fallbacks:

- With reduced motion, no JavaScript or an older browser, show the finished state.
- Animate movement, opacity and drawing lines, never anything that shifts the layout.

Too much:

- New pinned or hijacked scrolling, parallax, autoplaying video, flashing or siren effects, typing effects, counting numbers, bouncing to get attention.
- The home page story and "More in the app" are the only pinned sections. (23 December 2026)
- Don't change the hero or walkthrough animation unless I ask.

## 9. Code

### Stack

- Next.js 16.2.0 (App Router), React 19.2.4, TypeScript 5.7.3. Package manager: npm.
- Styling: hand-written CSS classes. Tailwind CSS 4.2 is set up but used only on the Privacy and Terms pages.
- Fonts and icons: Figtree everywhere, one file kept in `app/fonts/` with its licence and loaded through `next/font/local`. Don't load fonts from Google. `lucide-react`. (22 December 2026)
- Theme: light and dark mode through `next-themes`.
- Animation: CSS scroll-driven animations and `IntersectionObserver`. `three` draws the 3D on the home page. No other animation library.
- Component libraries: none.
- Hosting: Vercel. Analytics: Vercel Web Analytics.
- Repo: `Olli3Timmons/TrackItDown-Coming-Soon` on GitHub.

Commands: `npm run dev`, `npm run build`, `npm run lint`, `npm test`, `npm run test:e2e`, and `npm run start -- -p <port>` for the production build.

### Styling rules

Where things live:

- `app/tokens.css`: all colours, spacing, radii, type sizes, fonts, motion timings and layers.
- `app/base.css`: element defaults (headings, paragraphs, links, focus) and `.container`.
- `app/globals.css`: component and page styles.
- `app/feature-art.css`: the line drawings and their animation.

How to write new styles:

- Write CSS classes in the stylesheets above, named like the existing ones (`.block__element`, `.block--modifier`).
- Do not add Tailwind utility classes. Leave the ones on Privacy and Terms as they are.
- Check for an existing class (`.btn`, `.link`, `.lead`, `.container`) before writing a new one.
- No inline styles for anything a class can do, and no component libraries.

Values: reuse, don't invent.

- Colour, spacing, type size, radius, font, duration and easing must come from `tokens.css`.
- Never put a hex or other raw colour in a component or stylesheet.
- No new drop shadows. Separate surfaces with a shade difference or a hairline.
- One-off layout measurements are fine: widths, aspect ratios, grid columns, line lengths and drawing coordinates.
- Breakpoints: 40rem, 60rem and 80rem.
- If nothing fits, ask me first. If I agree, add it to `tokens.css`, and give any colour both a light and a dark value.

### Site map

Pages:

- `/`: advert for the app. `app/page.tsx`
- `/download`: Android phones go to Google Play, iPhones are told it's still to come, computers get a QR code. `app/download/page.tsx`
- `/stolen-car`: what to do if your car is stolen. `app/stolen-car/page.tsx`
- `/prevent-car-theft`: how to stop your car being stolen. `app/prevent-car-theft/page.tsx`
- `/about`: why TrackItDown started. `app/about/page.tsx`
- `/support`: help and the contact form. `app/support/page.tsx`
- `/privacy`, `/terms`: the website's own legal pages. `app/privacy/`, `app/terms/`
- `/app/privacy`, `/app/terms`, `/app/safety`: the app's legal pages, generated. `public/app/*.html`
- Any wrong address: the "not found" page. `app/not-found.tsx`

Home page sections, in order (files in `components/`):

1. The story: the opening, "You report it" (`#how-it-works`), "People nearby get an alert", "Sightings reach your map", then the founder's note. `town-story.tsx`
2. More in the app (`#features`). `features-section.tsx`
3. Whichever side you're on (`#rewards`). `rewards-section.tsx`
4. Safety comes before any vehicle (`#safety`). `trust-section.tsx`
5. FAQ (`#faq`). `faq-section.tsx`

The closing download block and the footer links follow on every page, in `footer.tsx` (`#contact`). `/download` and `/support` hide the closing block.

Shared pieces in `components/`:

- `header.tsx`, `footer.tsx`, `theme-provider.tsx`: used by `app/layout.tsx`.
- `town-stage.tsx` and `town-scene.js` (the 3D town), `features-stage.tsx` and `feature-models.js` (the four models), `town-kit.js` (parts they share).
- `public/images/town/`: stills shown before the 3D loads. If the opening scene changes, remake them, and `phone-*.webp` (cut from `square-*.webp` for `/download`). (24 December 2026)
- `town-plan.js`, `town-parts.js`, `town-shapes.js`, `town-pack.js`, `town-load.js`: the town's shapes, worked out ahead of time into `public/town/shapes.bin`. After changing any shape, run `node scripts/bake-town.mjs`. `npm test` fails if you forget. (24 December 2026)
- `feature-art.tsx` (drawings) and `scroll-scene.tsx` (plays them on scroll).
- `store-buttons.tsx`, `safety-line.tsx`, `support-form.tsx`, `section-link.tsx`.
- `ui/`: unused. Don't add to it.

Logic and other files:

- `lib/store.ts`: launch switch and store wording. `lib/contact.ts`: form checks.
- `app/support/actions.ts`: sends the email.
- `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`: search and sharing.
- `public/images/app/hero.webp`: an old app screenshot, unused.
- `public/images/badges/`: Google's badge. `public/images/download-qr.svg`: the QR code for `/download`.

Where new things go:

- New page: `app/<address>/page.tsx`, then add it to `app/sitemap.ts` and link to it.
- New home section: its own file in `components/`, added to `app/page.tsx`.
- FAQ answers: edit the list in `faq-section.tsx`. The home page, search data and `/support` all read from it.

### Support form

- `app/support/page.tsx` submits to a server action in `app/support/actions.ts`, which sends a plain-text email through the Resend API.
- The API key is `RESEND_API_KEY`, set in Vercel's environment variables. The inbox address stays on the server.
- Spam protection is a hidden honeypot field only, with no rate limit.

## 10. Never change unless I ask by name

Things the app and app stores depend on:

- `public/.well-known/` (`apple-app-site-association`, `assetlinks.json`) and their headers.
- `public/app/*.html`: generated from the app repo with `npm run legal:export`, run there. Change them there.
- The `/app/privacy`, `/app/terms` and `/app/safety` addresses and their rewrites in `next.config.mjs`.
- `STORE_URLS` in `lib/store.ts`: Google Play is set. Adding the App Store link is the iPhone launch switch.

Words that are mine or legal:

- The founder's note and founder story.
- The website's Privacy and Terms pages. If a change makes them inaccurate, tell me and draft the wording.

Brand and design:

- Colours and tokens, fonts, logo and app screenshots.
- The overall layout, or any section outside the task.

Search and addresses:

- Page URLs, titles, canonicals, `robots`, sitemap and `noindex`.

Accounts and plumbing:

- Environment variables, `.env.local`, the support inbox address, and Vercel, DNS or search console settings.
- Dependencies: no adding, removing or upgrading packages, apart from the two exceptions in section 4.
- This `CLAUDE.md` file. Propose edits and wait.

### Problems outside the task

- Default: don't fix it. Mention it at the end in one line: what, where and why it matters.
- Urgent (live site broken, exposed secret or personal data, wrong safety or legal information): tell me straight away, then wait.
- In the lines you're already changing: fix it if the task needs it, and say so.

### Known leftovers: leave alone, don't keep mentioning

- Unused `framer-motion`, `components/ui` and other unused packages.
- Misleading token names: `--color-accent` is black (white in dark mode), `--color-green-soft` is grey, `--radius-pill` is only 6px.
- Old hand-typed sizes in the CSS. The token rule covers new work only.

## 11. Privacy and third-party code

What the site collects today:

- Support form: name, email address and message, emailed to my inbox through Resend. The site has no database and saves no copy.
- Theme choice: kept in the visitor's browser only.
- Vercel Web Analytics: anonymous page views, referrer, country, browser and device type. No cookies.
- Vercel logs: technical logs, including IP address.
- The Google Play link carries a tag, so Play Console can count visits from this site. It says nothing about the visitor.

Never add without asking me:

- Cookies, or anything that would need a cookie banner.
- Tracking or advertising pixels, such as Meta, TikTok or Google Ads.
- Other analytics, session recording or heatmaps.
- Embedded maps, videos, social posts or chat widgets.
- Scripts, styles, images or fonts loaded from another company's server.
- Email capture, sign-ups, accounts or new form fields.
- Storing support messages anywhere, or sending them to another service.

How to build:

- Maps and demos are drawn by us, with made-up data.
- Never log the contents of a support message.
- Keep the inbox address and API keys on the server.

If data handling changes, tell me first, then update `app/privacy/page.tsx` and its date in the same pull request.

## 12. Common jobs and their usual first mistake

1. Redesign a section or change the look. Goes wrong: one version gets built in full before I've chosen a direction, and comes out thin or in a style I reject. Instead: two or three options on the real page first, with real content.
2. Change wording or a claim. Goes wrong: it's changed in one place but survives elsewhere, or the new sentence can be misread. Instead: search everywhere first (pages, FAQ, search and sharing text, alt text, drawings, screenshots, Privacy and Terms). Tell me anything that can't be changed here.
3. Add or change animation and drawings. Goes wrong: the style doesn't match the ink line drawings, or the effect leaves something half-drawn or half-faded. Instead: follow the motion rules. Check mid-scroll, short pages, page bottoms, phone width and reduced motion.
4. Add a page. Goes wrong: its title, description or sharing details are missing or copied from another page, or the text overstates what the app does. Instead: give it its own title, description, canonical and sharing address. Add it to the sitemap, link to it, and check every claim.

### Known faults (as of 22 December 2026)

Don't fix these unless I ask. They show what "not good enough" means here.

- The site defaults to light mode. It should follow the visitor's device setting, with the switch kept.
- The Police Scotland source on `/prevent-car-theft` is a March 2024 news item. I've decided to keep it, so don't raise it. (22 December 2026)
- Safari and real phones have gone untested.

## 13. Tools

Everyday:

- npm for the commands in section 9.
- git and `gh` for branches, pull requests and Vercel deployment status.

Screenshots:

- Use `playwright-core` with the installed Edge (`channel: 'msedge'`), installed in a temporary folder, not the repo.
- Turn on reduced motion for full-page shots. Check animation separately with it off.
- Scroll to an image before capturing it, or it may show blank.

Lighthouse:

- `npx --yes lighthouse <url> --chrome-flags="--headless=new"`, with `CHROME_PATH` set to Edge.
- Run it against the production build.

This PC:

- Downloads or live-site requests failing on certificates: set `NODE_OPTIONS=--use-system-ca`. Never turn certificate checks off.
- Build failing on Google Fonts: delete `.next` and set `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1`.
- Stopping a server may leave Node running. Check the port and stop the one you started.

Design:

- Mobbin: real references before designing or redesigning a section.
- Artifacts: publish two or three options privately so I can choose.
- unslop-anything: reviewing for a generic or AI-made look.
- MotionSites, Hallmark, taste-skill: only if I ask by name.
- Don't install Open Design, gsap-skills or Impeccable's skill, and don't add a `DESIGN.md` file. (22 December 2026)

Accounts:

- Vercel, Search Console, Bing: I sign in myself. Tell me what to click.
- Supabase and Stripe belong to the app. Don't use them for website work.
- Gmail, Calendar and TikTok are not part of this project.

## 14. iPhone launch checklist

- [ ] The App Store listing is public and its link opens.
- [ ] Add its URL to `STORE_URLS` in `lib/store.ts`.
- [ ] `components/faq-section.tsx`: rewrite "It's coming to iPhone, but we don't have a date yet." (also shown on `/support` and in search data).
- [ ] `components/store-buttons.tsx`: use Apple's official badge, downloaded from Apple and left unaltered.
- [ ] `scripts/check-must-survive.mjs` and `tests/journeys.spec.ts`: both expect no App Store link. Update them.
- [ ] Search the site for "iPhone", "coming", "soon" and "yet" to catch anything left.
- [ ] Check that headlines name both platforms, and that `/download` sends an iPhone to the App Store.
- [ ] Run the usual checks and screenshots, then ask me before opening a pull request. Merge when I say.
- [ ] On the live site, test on a real iPhone and Android phone.
- [ ] Propose the edit to this file that removes the "coming to iPhone" rules.

Still never: "free", pricing, download numbers or ratings we can't evidence.

## 15. Open questions for Oliver

Not yet decided. Ask before any task that depends on one.

- Which version of Apple's badge is used when the iPhone app launches?
- How long are support messages kept? The Privacy page should say.
- Do the advice-page sources cover Scotland and Northern Ireland on every point? Not yet checked.
- The word list in section 6 and the priority order in section 4 are drafts awaiting sign-off.
