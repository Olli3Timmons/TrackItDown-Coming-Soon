/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js would otherwise write its own AGENTS.md into the project whenever the dev server runs. CLAUDE.md does that job
  agentRules: false,
  experimental: { agentUpgrade: false },
  // A stray package-lock.json in the user's home folder made Next pick the wrong root (broke CSS hot reload)
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    unoptimized: true,
  },
  // The app's own Terms, Privacy policy and Safety rules: generated from the app repo by `npm run legal:export`
  // into public/app/, served without ".html" (the App Store privacy policy URL is /app/privacy)
  async rewrites() {
    return [{ source: "/app/:doc(privacy|terms|safety)", destination: "/app/:doc.html" }]
  },
  // The app's passkeys: iOS wants this file, which has no extension, sent as JSON
  async headers() {
    return [
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      // Pictures stay in the visitor's browser for a day, then are checked again. The default checks each one on every visit
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      // Security headers on every page and file except /.well-known (the app's files keep their own headers).
      // The site loads nothing from other companies, so the policy only allows its own address. 'unsafe-inline' is
      // needed for the scripts and styles Next.js writes into each page. Production only: dev mode needs eval.
      {
        source: "/((?!\\.well-known).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          { key: "X-Frame-Options", value: "DENY" },
          ...(process.env.NODE_ENV === "production"
            ? [
                {
                  key: "Content-Security-Policy",
                  value:
                    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
                },
              ]
            : []),
        ],
      },
    ]
  },
}

export default nextConfig
