// A statement section (taste-skill) for the dealt moment word-highlight: the founder's words turn from grey to ink
// as they cross the middle of the screen (system.js mounts it; reduced motion and no script show them all in ink).
// No picture: a statement moment's section may go without one, never next to another picture-less section (the FAQ).
export function FounderSection() {
  return (
    <section className="section statement" id="founder" data-moment="word-highlight" aria-label="Why TrackItDown started">
      <div className="wrap">
        <p className="t-label">Why TrackItDown started</p>
        <blockquote className="mo-wh__text">
          &ldquo;I started TrackItDown after my own car was stolen. I know how helpless it feels — and how much faster recovery
          could be if <strong>communities</strong>{" "}worked together.&rdquo;
        </blockquote>
        <p className="founder__by">Oliver, Founder of TrackItDown</p>
      </div>
    </section>
  )
}
