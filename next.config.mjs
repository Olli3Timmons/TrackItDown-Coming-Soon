/** @type {import('next').NextConfig} */
const nextConfig = {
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
    ]
  },
}

export default nextConfig
