import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

// Our own copy of Figtree (Open Font License, app/fonts/OFL.txt), so a build never waits on Google (a bad answer from
// Google stopped a deployment on 2026-12-22). One file holds every weight in use: 400, 500 (text) and 600 (display). It
// covers Western European letters; any others fall back to the visitor’s own fonts. Owner's pick, 2026-12-22.
const figtree = localFont({ src: './fonts/figtree.woff2', weight: '400 600', display: 'swap', variable: '--font-figtree' })

// The header switch repaints themeColor for dark mode; color-scheme comes from tokens.css
export const viewport: Viewport = { themeColor: '#fafafa', viewportFit: 'cover' }

export const metadata: Metadata = {
  // www is the primary domain on Vercel (the bare domain redirects to it)
  metadataBase: new URL('https://www.trackitdown.co.uk'),
  title: {
    // The home page's title: every other page sets its own (owner, 2026-12-23)
    default: 'TrackItDown: stolen vehicle alerts near you (UK)',
    template: '%s | Trackitdown',
  },
  description: 'Report a stolen car, van or motorbike in under a minute. People nearby get an alert, and their sightings appear on a map you can share with the police.',
  openGraph: {
    title: 'TrackItDown: stolen vehicle? Let your area look out.',
    description: 'Report a stolen vehicle in under a minute. People nearby get an alert and send sightings to your map.',
    type: 'website',
    url: './', // resolves to each page's own address
    siteName: 'Trackitdown',
    locale: 'en_GB',
  },
  // Preview image, favicon and Apple icon come from app/opengraph-image.tsx, app/icon.svg and app/apple-icon.png
  twitter: {
    card: 'summary_large_image',
    title: 'TrackItDown: stolen vehicle? Let your area look out.',
    description: 'Report a stolen vehicle in under a minute. People nearby get an alert and send sightings to your map.',
  },
}

// Before the first paint: marks the page as scripted, so one-time entrances start hidden only when JS can show them
const js = "document.documentElement.classList.add('js')"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning: the script above adds a class to <html> before React hydrates
    // data-scroll-behavior: the nav's section links glide (globals.css), and Next.js keeps page-to-page navigation instant
    <html lang="en-GB" data-scroll-behavior="smooth" className={figtree.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: js }} />
      </head>
      <body>
        {/* Light until the visitor chooses; the choice is kept in their browser. Not `disableTransitionOnChange`: it restyles
            the whole page twice on every visit, so the switch in the header does that job when it is pressed */}
        <ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false}>
          <Header />
          {children}
          <Footer />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
