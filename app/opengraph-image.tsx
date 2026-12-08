import { LAUNCHED, platformsFor } from "@/lib/store"
import { ImageResponse } from "next/og"

export const alt = "TrackItDown: stolen vehicle? Let your area look out."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// The site tokens (app/tokens.css) in hex, because the image renderer cannot read CSS custom properties
const token = { paper: "#fafafa", ink: "#151515", muted: "#666666", accent: "#151515", tile: "#1d1d1d", mark: "#ffffff" }

// Link preview for WhatsApp, Facebook, X etc. Rendered at build time.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: token.paper, color: token.ink, borderBottom: `16px solid ${token.accent}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="72" height="72" viewBox="0 0 1024 1024" aria-hidden="true">
            <rect width="1024" height="1024" rx="224" fill={token.tile} stroke={token.muted} strokeWidth="16" />
            <rect x="237" y="218" width="550" height="166" rx="83" fill={token.mark} />
            <rect x="429" y="218" width="166" height="550" rx="83" fill={token.mark} />
            <circle cx="736" cy="691" r="77" fill={token.mark} />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 600 }}>TrackItDown</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
          Stolen vehicle? Let your area look out.
        </div>
        <div style={{ fontSize: 32, color: token.muted }}>{`${LAUNCHED ? "Now on" : "Coming soon to"} ${platformsFor()}`}</div>
      </div>
    ),
    size
  )
}
