import Image from "next/image"
import Link from "next/link"

// The founder's own words, signed: on the home page only, linking to the story on /about
export function FounderNote() {
  return (
    <div className="letter__open">
      <div className="container">
        <figure className="letter__note">
          {/* Two tones: the reason he built it at full ink, the rest quieter; the opening mark hangs in the margin */}
          <blockquote>
            <p>
              <span className="letter__mark">&ldquo;</span><span className="letter__lead">I started TrackItDown after my own car
              was stolen.</span>{" "}I know how helpless it feels, and I wanted people nearby to be able to
              help.&rdquo;
            </p>
          </blockquote>
          <figcaption>
            {/* The app's mark stands in for a photo: none has been supplied */}
            <span className="wordmark__tile" aria-hidden="true"><Image src="/images/logo-mark.svg" alt="" width={16} height={16} /></span>
            <span className="letter__by"><strong>Oliver</strong><span>Founder of TrackItDown</span></span>
          </figcaption>
        </figure>
        <p className="letter__more"><Link className="link" href="/about">Why I started TrackItDown</Link></p>
      </div>
    </div>
  )
}
