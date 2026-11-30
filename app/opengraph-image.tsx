import { LAUNCHED } from "@/lib/store"
import { ImageResponse } from "next/og"

export const alt = "TrackItDown — stolen vehicle? Your community can help find it."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// The Furrow tokens (app/tokens.css) in hex, because the image renderer cannot read CSS custom properties
const token = { paper: "#14120e", ink: "#eeebe8", muted: "#a8a29c", accent: "#f2895a", tile: "#0c0a08" }

// Link preview for WhatsApp, Facebook, X etc. Rendered at build time.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: token.paper, color: token.ink, borderBottom: `16px solid ${token.accent}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="72" height="72" viewBox="0 0 1024 1024" aria-hidden="true">
            <rect width="1024" height="1024" rx="224" fill={token.tile} stroke={token.muted} strokeWidth="16" />
            <rect x="237" y="218" width="550" height="166" rx="83" fill={token.ink} />
            <rect x="429" y="218" width="166" height="550" rx="83" fill={token.ink} />
            <circle cx="736" cy="691" r="77" fill={token.ink} />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 600 }}>TrackItDown</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
          Stolen vehicle? Your community can help find it.
        </div>
        <div style={{ fontSize: 32, color: token.muted }}>{LAUNCHED ? "Now on iPhone and Android" : "Coming soon to iPhone and Android"}</div>
      </div>
    ),
    size
  )
}
