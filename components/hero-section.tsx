import { MAIN_ACTION } from "@/lib/store"
import { BellRing, Camera, EyeOff, MapPinned } from "lucide-react"
import { SafetyLine } from "@/components/safety-line"
import { DotMap } from "@/components/dot-map"

// Built from the MotionSites "Kindred Dot Hands Hero": a full-screen LED dot-matrix canvas behind a centred two-tone
// headline, one pill with a soft glow beneath it, and a quiet strip along the foot. Kindred's strip is partner logos;
// TrackItDown has none, so the strip carries four facts from the page instead.
const facts = [
  { Icon: Camera, label: "Report in under a minute" },
  { Icon: BellRing, label: "Alerts for people nearby" },
  { Icon: EyeOff, label: "Anonymous sightings" },
  { Icon: MapPinned, label: "A map to share with the police" },
]

export function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <DotMap />
      <div className="hero__copy">
        <h1 id="hero-h">
          <span className="hero__muted">Stolen vehicle?</span> Let your area look out.
        </h1>
        <p className="hero__sub">Report it in under a minute. People nearby send sightings to your map.</p>
        <span className="glow">
          <a className="btn btn--primary" href={MAIN_ACTION.href}>{MAIN_ACTION.label}</a>
        </span>
        <p className="hero__safety"><SafetyLine /></p>
      </div>
      <ul className="hero__facts" aria-label="What the app does">
        {facts.map(({ Icon, label }) => (
          <li key={label}><Icon size={18} strokeWidth={1.75} aria-hidden="true" />{label}</li>
        ))}
      </ul>
    </section>
  )
}
