// The kit's drawn arrow (svg.m-arrow), last child of a primary button
export function Arrow() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  )
}

// The rules that sit beside every call to action (TASTE-BRIEF.md)
export function SafetyLine() {
  return (
    <>
      <strong>If a crime is happening, call 999 first.</strong> Never approach a stolen vehicle. Rewards are for information only.
    </>
  )
}
