import type { Metadata } from "next"
import Link from "next/link"

// Next.js keeps this page out of search by itself. Without this file it shows its own page, which ignores the light and
// dark switch.
export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <main id="top">
      <div className="page container">
        <div className="page__top">
          <h1>We can&rsquo;t find that page</h1>
          <p className="lead">The address may be wrong, or the page may have moved.</p>
          <ul className="page__links">
            <li><Link className="link" href="/">Go to the home page</Link></li>
            <li><Link className="link" href="/stolen-car">What to do if your car is stolen</Link></li>
            <li><Link className="link" href="/support">Support</Link></li>
          </ul>
        </div>
      </div>
    </main>
  )
}
