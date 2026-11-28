import { HeroSection } from "@/components/hero-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { FounderSection } from "@/components/founder-section"
import { TrustSection } from "@/components/trust-section"
import { FaqSection, faqs } from "@/components/faq-section"

import type { Metadata } from "next"

// Per page, not in the layout: a layout canonical would be inherited by /privacy and /terms
export const metadata: Metadata = { alternates: { canonical: "/" } }

const SITE = "https://www.trackitdown.co.uk"

// Structured data for search engines. The FAQ entries come from the same array the page renders.
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "TrackItDown",
    legalName: "Trackitdown Ltd",
    url: SITE,
    logo: `${SITE}/apple-icon.png`,
    // TODO(founder): add "address" (registered office) and "email" once confirmed
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
]

export default function HomePage() {
  return (
    <main id="top">
      <script
        type="application/ld+json"
        // Escape "<" so the JSON can't close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HeroSection />
      <HowItWorksSection />
      <FounderSection />
      <TrustSection />
      <FaqSection />
    </main>
  )
}
