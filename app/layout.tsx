import type { Metadata, Viewport } from 'next'
import { Red_Hat_Display, Red_Hat_Text, Red_Hat_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import './globals.css'

// Hallmark redesign (theme Furrow, app/globals.css stamp). next/font self-hosts the faces, so visitors make no
// requests to Google. Three weights in running use: 400, 500 (text) and 600 (display).
const display = Red_Hat_Display({ subsets: ['latin'], weight: ['600'], display: 'swap', variable: '--font-rh-display' })
const text = Red_Hat_Text({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-rh-text' })
const mono = Red_Hat_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-rh-mono' })

export const viewport: Viewport = { themeColor: '#fbfaf8', colorScheme: 'light', viewportFit: 'cover' }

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
    <html lang="en-GB" className={`${display.variable} ${text.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: js }} />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  )
}
