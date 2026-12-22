import { HeroSection } from "@/components/hero-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { FeaturesSection } from "@/components/features-section"
import { RewardsSection } from "@/components/rewards-section"
import { TrustSection } from "@/components/trust-section"
import { FaqSection, faqs } from "@/components/faq-section"
import { FounderNote } from "@/components/founder-note"

import type { Metadata } from "next"

// Per page, not in the layout: a layout canonical would be inherited by /privacy and /terms
export const metadata: Metadata = { alternates: { canonical: "/" } }

const SITE = "https://www.trackitdown.co.uk"

// Structured data for search engines. The FAQ entries come from the same array the page renders.
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    // The name Google shows above search results; the alternates are how people type it
    name: "Trackitdown",
    alternateName: ["TrackItDown", "Track It Down"],
    url: SITE,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Trackitdown",
    legalName: "Trackitdown Ltd",
    url: SITE,
    logo: `${SITE}/apple-icon.png`,
    identifier: { "@type": "PropertyValue", propertyID: "Companies House number", value: "17532660" },
    // TODO(founder): add "address" (registered office) once confirmed; no email: contact goes through /support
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
      <FeaturesSection />
      <RewardsSection />
      <TrustSection />
      <FaqSection />
      <FounderNote />
    </main>
  )
}
