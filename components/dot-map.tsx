"use client"

import { useEffect, useRef, useState } from "react"

// The hero's signature, from the MotionSites "Kindred Dot Hands Hero" reference: a canvas drawn every frame as an LED
// dot-matrix wall. Instead of two hands, it shows a sleeping town at night (streets, a river, a park), drawn in code so
// the page loads nothing from another server. Every 16 seconds an alert radius dissolves in dot by dot around the last
// known location and three sightings light up in the accent, then the town settles back. The pointer is a lookout's
// torch: streets near it brighten. Sample positions and times only; no real place.
const LOOP = 16
const LEVELS = [0, 0.26, 0.52, 0.78, 1] // quantised dot sizes: the LED-halftone look
const WORLD_W = 1600
const WORLD_H = 1000
// fx, fy: where each mark sits on a narrow screen, whose crop and quiet zone leave only bands above and below the copy
const ORIGIN = { x: 330, y: 610, fx: 0.16, fy: 0.745, label: "21:40" }
const SIGHTINGS = [
  { x: 470, y: 250, fx: 0.2, fy: 0.1, at: 4.2, label: "22:15" },
  { x: 1290, y: 330, fx: 0.68, fy: 0.15, at: 5.6, label: "22:48" },
  { x: 1180, y: 800, fx: 0.62, fy: 0.71, at: 7.0, label: "23:05" },
]
const ALERT_ON = 3
const ALERT_OFF = 11.5

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const sm = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
const mixAt = (t: number, on: number, off: number, dur: number) => sm(on, on + dur, t) * (1 - sm(off, off + dur, t))

// The town as greys on black, at half the world size; brightness becomes dot size (black: no dot, white: full dot)
function drawTown(alert: boolean) {
  const c = document.createElement("canvas")
  c.width = WORLD_W / 2
  c.height = WORLD_H / 2
  const g = c.getContext("2d")!
  g.scale(0.5, 0.5)
  g.fillStyle = "#000"
  g.fillRect(0, 0, WORLD_W, WORLD_H)
  // Building blocks between the streets: faint pinpoints
  g.fillStyle = "#333"
  for (let x = 40; x < WORLD_W; x += 150)
    for (let y = 30; y < WORLD_H; y += 125)
      if (hash(x, y) > 0.18) g.fillRect(x + 22, y + 22, 96 - hash(y, x) * 30, 80 - hash(x + 1, y) * 26)
  // The park and the river
  g.fillStyle = "#666"
  g.beginPath()
  g.roundRect(900, 120, 300, 200, 40)
  g.fill()
  g.strokeStyle = "#777"
  g.lineCap = "round"
  g.lineWidth = 70
  g.beginPath()
  g.moveTo(-40, 930)
  g.bezierCurveTo(400, 820, 800, 980, 1100, 880)
  g.bezierCurveTo(1300, 815, 1450, 860, 1650, 800)
  g.stroke()
  // Alert radius: a lit disc and its edge around the last known location
  if (alert) {
    g.fillStyle = "#5c5c5c"
    g.beginPath()
    g.arc(ORIGIN.x, ORIGIN.y, 300, 0, Math.PI * 2)
    g.fill()
  }
  // Streets: minor grid, then two main roads
  g.strokeStyle = "#b0b0b0"
  g.lineWidth = 14
  g.beginPath()
  for (let x = 40; x < WORLD_W; x += 150) { g.moveTo(x, 0); g.lineTo(x, WORLD_H) }
  for (let y = 30; y < WORLD_H; y += 125) { g.moveTo(0, y); g.lineTo(WORLD_W, y) }
  g.stroke()
  g.strokeStyle = "#fff"
  g.lineWidth = 26
  g.beginPath()
  g.moveTo(0, 470)
  g.bezierCurveTo(500, 430, 900, 540, 1600, 450)
  g.moveTo(640, 0)
  g.bezierCurveTo(600, 400, 720, 650, 660, 1000)
  g.stroke()
  if (alert) {
    g.strokeStyle = "#fff"
    g.lineWidth = 22
    g.beginPath()
    g.arc(ORIGIN.x, ORIGIN.y, 300, 0, Math.PI * 2)
    g.stroke()
  }
  return c
}

export function DotMap() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(false)
  const [motion, setMotion] = useState(false)
  const pausedRef = useRef(false)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext("2d")!
    const fA = document.createElement("canvas")
    const fB = document.createElement("canvas")
    const cA = fA.getContext("2d", { willReadFrequently: true })!
    const cB = fB.getContext("2d", { willReadFrequently: true })!
    const townA = drawTown(false)
    const townB = drawTown(true)
    const css = getComputedStyle(document.documentElement)
    const color = (name: string) => css.getPropertyValue(name).trim()
    const ink = color("--color-ink-2")
    const muted = color("--color-muted")
    const accent = color("--color-accent")
    const paper = color("--color-paper")
    const mono = `500 12px ${css.getPropertyValue("--font-outlier")}`
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const hover = matchMedia("(hover: hover)")

    let W = 0, H = 0, DPR = 1, step = 7, rowStep = 14, cols = 0, rows = 0
    let seeds = new Float32Array(0)
    let px = -9999, py = -9999
    let raf = 0, visible = true
    const t0 = performance.now()

    function resize() {
      DPR = Math.min(2, devicePixelRatio || 1)
      W = cv!.clientWidth
      H = cv!.clientHeight
      cv!.width = W * DPR
      cv!.height = H * DPR
      step = Math.max(6, W / 190)
      rowStep = step * 2.05 // rows read as LED scanlines
      cols = Math.ceil(W / step)
      rows = Math.ceil(H / rowStep)
      fA.width = fB.width = cols
      fA.height = fB.height = rows
      seeds = new Float32Array(cols * rows)
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) seeds[j * cols + i] = 0.55 * hash(i, j) + 0.45 * hash(j * 3.1, 7.7)
    }

    function render(t: number) {
      if (!cols || !rows) return
      t = ((t % LOOP) + LOOP) % LOOP
      const a = (2 * Math.PI * t) / LOOP
      // The town covers the hero, breathing slowly and drifting a little
      const S = Math.max(W / WORLD_W, H / WORLD_H) * (1.06 + 0.03 * Math.sin(a))
      const ox = (W - WORLD_W * S) / 2 + 0.012 * W * Math.sin(a + 1.2)
      const oy = (H - WORLD_H * S) / 2 + 0.01 * H * Math.sin(2 * a)
      for (const [c, town] of [[cA, townA], [cB, townB]] as const) {
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.fillStyle = "#000"
        c.fillRect(0, 0, cols, rows)
        c.imageSmoothingQuality = "high"
        c.setTransform((cols / W) * S, 0, 0, (rows / H) * S, (cols / W) * ox, (rows / H) * oy)
        c.drawImage(town, 0, 0, WORLD_W, WORLD_H)
      }
      const dA = cA.getImageData(0, 0, cols, rows).data
      const dB = cB.getImageData(0, 0, cols, rows).data
      const m = mixAt(t, ALERT_ON, ALERT_OFF, 1.8)

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const R = step * 0.42
      // On a narrow screen the copy spans almost the width, so the quiet zone does too
      const narrow = W < 760
      const small = new Path2D(), mid = new Path2D(), big = new Path2D()
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * rowStep
        const fy = y / H
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i, p = k * 4
          const s = seeds[k]
          let v = (s < m ? dB[p] : dA[p]) / 255
          // The dissolve front thins while the alert sweeps in or out
          const edge = Math.abs(s - m)
          if (m > 0.001 && m < 0.999 && edge < 0.1) v *= 0.45 + 0.55 * (edge / 0.1)
          v *= 0.9 + 0.1 * Math.sin(t * 3 + s * 40)
          const x = (i + 0.5) * step
          // Torch: streets near the pointer brighten
          if (v > 0.15) v = Math.min(1, v + 0.5 * (1 - sm(0, 170, Math.hypot(x - px, y - py))))
          // Quiet zones: around the copy, and above the facts strip
          const cx = (i + 0.5) / cols - 0.5
          v *= sm(0.75, 1.2, Math.hypot(cx / (narrow ? 0.62 : 0.3), (fy - 0.47) / (narrow ? 0.3 : 0.27)))
          v *= sm(70, 150, H - y)
          let q = 0
          for (let n = LEVELS.length - 1; n >= 0; n--) if (v >= LEVELS[n] - 0.13) { q = LEVELS[n]; break }
          if (q <= 0) continue
          const path = q < 0.3 ? small : q < 0.8 ? mid : big
          const r = R * (q < 0.3 ? 0.4 : q)
          path.moveTo(x + r, y)
          path.arc(x, y, r, 0, 6.2832)
        }
      }
      ctx.globalAlpha = 0.55
      ctx.fillStyle = muted
      ctx.fill(small)
      ctx.globalAlpha = 1
      ctx.fill(mid)
      ctx.fillStyle = ink
      ctx.fill(big)

      // The last known location and the sightings, in screen space
      const at = (m: { x: number; y: number; fx: number; fy: number }) => (narrow ? [m.fx * W, m.fy * H] : [ox + m.x * S, oy + m.y * S])
      ctx.font = mono
      // A time label on a small plate of the page colour, so it reads over the dots
      const label = (text: string, x: number, y: number, alpha: number) => {
        const w = ctx.measureText(text).width
        ctx.globalAlpha = alpha * 0.85
        ctx.fillStyle = paper
        ctx.beginPath()
        ctx.roundRect(x - 6, y - 11, w + 12, 22, 6)
        ctx.fill()
        ctx.globalAlpha = alpha
        ctx.fillStyle = ink
        ctx.fillText(text, x, y)
      }
      ctx.textBaseline = "middle"
      const show = 1 - sm(ALERT_OFF, ALERT_OFF + 1, t)
      const [gx, gy] = at(ORIGIN)
      ctx.globalAlpha = sm(ALERT_ON, ALERT_ON + 1, t) * show
      ctx.strokeStyle = ink
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(gx, gy, 7, 0, 6.2832)
      ctx.stroke()
      label(ORIGIN.label, gx + 16, gy, ctx.globalAlpha)
      for (const s of SIGHTINGS) {
        const on = sm(s.at, s.at + 0.6, t) * show
        if (on <= 0) continue
        const [sx, sy] = at(s)
        ctx.globalAlpha = on
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(sx, sy, 6, 0, 6.2832)
        ctx.fill()
        // A single ring spreads once as the sighting lands, never a pulse
        const ring = sm(s.at, s.at + 1.2, t)
        if (ring < 1) {
          ctx.globalAlpha = on * (1 - ring) * 0.6
          ctx.strokeStyle = accent
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(sx, sy, 6 + ring * 22, 0, 6.2832)
          ctx.stroke()
        }
        label(s.label, sx + 16, sy, on)
      }
      ctx.globalAlpha = 1
    }

    const frame = (now: number) => {
      render((now - t0) / 1000)
      raf = requestAnimationFrame(frame)
    }
    // Runs only while on screen, visible, unpaused and allowed to move; otherwise holds one frame with the alert shown
    const sync = () => {
      cancelAnimationFrame(raf)
      const run = visible && !still.matches && !pausedRef.current && !document.hidden
      if (run) raf = requestAnimationFrame(frame)
      else render(9)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() })
    io.observe(cv)
    const ro = new ResizeObserver(() => { resize(); sync() })
    ro.observe(cv)
    const onMove = (e: PointerEvent) => {
      if (!hover.matches) return
      const b = cv.getBoundingClientRect()
      px = e.clientX - b.left
      py = e.clientY - b.top
    }
    const onLeave = () => { px = py = -9999 }
    const host = cv.parentElement!
    host.addEventListener("pointermove", onMove)
    host.addEventListener("pointerleave", onLeave)
    document.addEventListener("visibilitychange", sync)
    still.addEventListener("change", sync)
    window.__dotMapSync = sync
    setMotion(!still.matches)
    resize()
    sync()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerleave", onLeave)
      document.removeEventListener("visibilitychange", sync)
      still.removeEventListener("change", sync)
    }
  }, [])

  const toggle = () => {
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
    window.__dotMapSync?.()
  }

  return (
    <>
      <canvas ref={ref} className="dotmap" aria-hidden="true" />
      {/* Moving for more than five seconds, so it carries a pause control (WCAG 2.2.2); hidden when motion is reduced */}
      {motion && (
        <button type="button" className="dotmap__pause" aria-pressed={paused} onClick={toggle}>
          {paused ? "Play animation" : "Pause animation"}
        </button>
      )}
    </>
  )
}

declare global {
  interface Window { __dotMapSync?: () => void }
}
