import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Instrument_Sans, DM_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import './globals.css'

// The taste-skill deal (TASTE-BRIEF.md): type instrument, palette soot-pale-lime (dealt --dark, 2026-11-28: always dark,
// the founder dropped the pink card-pastels), radius round, ground sky,
// buttons tonal, hero collage, nav-centre, close-type, footer-columns, rhythm surface-pairs,
// effect fluted-glass (hero frame), moment word-highlight (#founder). iris-opens was dealt first and re-dealt: its ring
// grows by width and height, a layout shift of 0.2-0.4 on scroll (Core Web Vitals); counter-rolls, marquee-row and
// liquid-type were re-dealt as not fitting (no real figures, too few real words, flashy motion against the brief).
// next/font self-hosts the dealt faces, so visitors make no requests to Google.
const display = Instrument_Sans({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-instrument' })
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-dm-mono' })

export const viewport: Viewport = { themeColor: '#0f0f0f', colorScheme: 'dark', viewportFit: 'cover' }

export const metadata: Metadata = {
  // www is the primary domain on Vercel (the bare domain redirects to it)
  metadataBase: new URL('https://www.trackitdown.co.uk'),
  title: {
    default: 'TrackItDown — Community-Powered Stolen Vehicle Recovery',
    template: '%s | TrackItDown',
  },
  description: 'Report stolen vehicles, alert nearby communities, and increase recovery chances through safe crowdsourced sightings across the UK.',
  openGraph: {
    title: 'TrackItDown — Report & Find Stolen Vehicles',
    description: 'Report stolen vehicles, crowdsourced sightings, and safer recoveries with local communities.',
    type: 'website',
    url: 'https://www.trackitdown.co.uk',
    siteName: 'TrackItDown',
  },
  // Preview image, favicon and Apple icon come from app/opengraph-image.tsx, app/icon.svg and app/apple-icon.png
  twitter: {
    card: 'summary_large_image',
    title: 'TrackItDown — Report & Find Stolen Vehicles',
    description: 'Report stolen vehicles, crowdsourced sightings, and safer recoveries with local communities.',
  },
  other: { 'site-kind': 'software', 'page-type': 'software' },
}

// The kit's stylesheets in its order (assets/starter.html); the page's own CSS (public/page.css) goes after the palette
const styles = [
  'system.css', 'ui/cards.css', 'motion/motion.css', 'layout/layout.css', 'icons/icon.css',
  'ui/base.css', 'ui/toggles/fragment.css',
].map((f) => `/assets/${f}`)

// The dealt palette exactly as start.mjs printed it; the faces point at next/font's self-hosted families
const palette = `:root {
  color-scheme: dark;
  --p-bg: #0f0f0f; --p-surface: #1a1a1a; --p-ink: #ffffff; --p-muted: #8f8f8f;
  --p-accent: #dafa9c; --p-accent-ink: #0f0f0f; --p-action: #dafa9c; --p-action-ink: #0f0f0f;
  --p-inv-bg: #ffffff; --p-inv-surface: #ececec; --p-inv-ink: #0f0f0f; --p-inv-muted: #5f5f5f;
  --p-inv-accent: #0f0f0f; --p-inv-accent-ink: #ffffff; --p-inv-action: #0f0f0f; --p-inv-action-ink: #ffffff;
  --font-display: var(--font-instrument), system-ui, sans-serif;
  --font-text: var(--font-instrument), system-ui, sans-serif;
  --font-mono: var(--font-dm-mono), ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: -0.028em;
  --display-tracking-xl: -0.036em;
  --display-stretch: 96%;
  --ly-scale: 1.04;
}`

// Before the first paint: the hero's words wait for motion.js (700ms fallback), the moment's guard (2.5s fallback)
const guards =
  "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);" +
  "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning: the guards above and the kit's scripts add classes to <html> before React hydrates
    <html
      lang="en-GB"
      data-type="software"
      data-radius="round"
      data-ground="sky"
      data-buttons="tonal"
      data-motion=""
      className={`${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {styles.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        <style dangerouslySetInnerHTML={{ __html: palette }} />
        <link rel="stylesheet" href="/page.css" />
        <script dangerouslySetInnerHTML={{ __html: guards }} />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/word-highlight/moment.js" />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
        <Analytics />
        {/* After hydration, so the kit's DOM changes (pause buttons, nav sheet, classes) never meet React's */}
        <Script type="module" src="/assets/system.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/motion/motion.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/layout/layout.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}
