import { clamp, ease, random } from './math.js'
type Label = [string, number, number, number, number, number]
export type Point = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
}
export const font = '300 20px system-ui, sans-serif'
let brush: CanvasRenderingContext2D | undefined
function getBrush() {
  if (!brush) {
    const mask = document.createElement('canvas')
    mask.width = 80
    mask.height = 36
    brush = mask.getContext('2d', { willReadFrequently: true })!
    brush.font = font
  }
  return brush
}
const split = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const letters = (s: string) => Array.from(split.segment(s), (v) => v.segment)
const width = (s: string) => getBrush().measureText(s).width
const gauss = (x: number) => Math.exp(-0.5 * x * x)
type Glyph = {
  char: string
  x: number
  row: number
  w: number
  start: number
  duration: number
  seed: number
}
type Flight = {
  g: Glyph
  dx: number
  dy: number
  seed: number
  launch: number
  flight: number
  sx?: number
  sy?: number
}
// Bound the cache so a stream of distinct Unicode glyphs cannot grow it indefinitely.
const samples = new Map<string, number[][]>()
function sample(ch: string) {
  const cached = samples.get(ch)
  if (cached) return cached
  const pen = getBrush()
  pen.clearRect(0, 0, 80, 36)
  pen.fillText(ch, 4, 25)
  const bytes = pen.getImageData(0, 0, 80, 36).data
  const candidates = []
  for (let i = 0; i < bytes.length / 4; i++)
    if (bytes[i * 4 + 3] > 82)
      candidates.push([(i % 80) - 3.5, Math.floor(i / 80) - 24.5])
  if (samples.size >= 256) samples.delete(samples.keys().next().value!)
  samples.set(ch, candidates)
  return candidates
}

export class LiveMotion {
  t = 0
  level = 0
  brightness = 0
  center = 360
  target = 0
  tone = 0
  typed = true
  spread = 1
  amplitude = 1
  flight = 0.47
  density = 1
  sensitivity = 1
  speed = 1
  glow = 1
  lastAudio = -10
  hint = 'Listening...'

  glyphs: Glyph[] = []
  flights: Flight[] = []
  rows = 0
  scroll = 0
  serial = 0
  // RMS drives the amplitude. The high-frequency content changes the
  // width and shifts the crest, independently of when ASR returns text.
  audio(samples: Float32Array) {
    if (!samples.length) return
    this.typed = false
    this.lastAudio = this.t
    let energy = 0,
      detail = 0
    for (let i = 0; i < samples.length; i++) {
      energy += samples[i] ** 2
      if (i) detail += (samples[i] - samples[i - 1]) ** 2
    }
    const db =
      10 * Math.log10((energy * this.sensitivity ** 2) / samples.length + 1e-10)
    this.target = Number.isFinite(db) ? clamp((db + 58) / 41) : 0
    this.tone = Number.isFinite(detail)
      ? clamp(Math.sqrt(detail / (energy + 1e-8)) * 2)
      : 0
  }
  update(value: string) {
    const chars = letters(value.replace(/\s+/gu, ' ').trimStart())
    // Preserve the unchanged prefix across interim revisions.
    let same = 0
    while (same < chars.length && this.glyphs[same]?.char === chars[same])
      same++
    if (same === chars.length && same === this.glyphs.length) return
    if (chars.length - same > 100) same = 0
    this.glyphs.length = same
    const retained = new Set(this.glyphs)
    this.flights = this.flights.filter((p) => retained.has(p.g))
    const interval = Math.min(
      this.typed ? 0.075 : 0.035,
      (this.typed ? 4 : 0.32) / Math.max(1, chars.length - same),
    )
    let next = Math.max(
      this.t,
      Math.min(this.t + 0.25, (this.glyphs.at(-1)?.start ?? -1) + interval),
    )
    for (let i = same; i < chars.length; i++) {
      const char = chars[i],
        w = width(char)
      const g = {
        char,
        w,
        x: 0,
        row: 0,
        start: next,
        duration: this.flight,
        seed: ++this.serial * 101,
      }
      this.glyphs.push(g)
      if (char === ' ' || i < chars.length - 100) continue
      const points = sample(char)
      if (points.length)
        for (
          let k = 0;
          k < Math.max(14, Math.round(w * (w >= 19 ? 2.55 : 1.65)));
          k++
        ) {
          const seed = g.seed + k
          const [dx, dy] = points[Math.floor(random(seed) * points.length)]
          this.flights.push({
            g,
            seed,
            dx,
            dy,
            launch: next + random(seed + 510) * 0.12,
            flight: this.flight * (0.65 + 0.38 * random(seed + 310)),
          })
        }
      next += interval
    }
    let row = 0,
      x = 91
    for (let i = 0; i < this.glyphs.length; i++) {
      const g = this.glyphs[i]
      // Wrap whole Latin words, then break overlong tokens by grapheme.
      if (/[a-z0-9]/i.test(g.char) && !/[a-z0-9]/i.test(chars[i - 1] ?? '')) {
        let word = 0
        for (let j = i; j < chars.length && /[a-z0-9'-]/i.test(chars[j]); j++)
          word += this.glyphs[j].w
        if (word <= 461 && x + word > 552) {
          row++
          x = 91
        }
      }
      if (x + g.w > 552) {
        row++
        x = 91
      }
      g.x = x
      g.row = row
      if (g.char !== ' ' || x !== 91) x += g.w
    }
  }
  step(dt: number) {
    this.t += dt * this.speed
    if (!this.typed && this.t - this.lastAudio > 0.14) this.target = 0
    if (this.typed)
      this.target = this.flights.length
        ? 0.68 + 0.2 * Math.sin(this.t * 16) + 0.09 * Math.sin(this.t * 33)
        : 0
    const smooth = (a: number, b: number, tau: number) =>
      a + (b - a) * (1 - Math.exp(-dt / tau))
    this.level = smooth(
      this.level,
      this.target,
      this.target > this.level ? 0.037 : 0.15,
    )
    this.brightness = smooth(this.brightness, this.tone, 0.08)
    this.center =
      360 +
      this.level *
        (29 * Math.sin(3.72 * this.t) +
          17 * Math.sin(6.21 * this.t) +
          32 * (this.brightness - 0.4))
    this.flights = this.flights.filter(
      (p) => this.t < p.launch + p.flight + 0.19,
    )
    let bottom = 0
    for (const g of this.glyphs) if (g.start <= this.t + 0.03) bottom = g.row
    this.rows = Math.max(0, bottom - 1)
    this.scroll = smooth(this.scroll, this.rows, 0.066 * this.speed ** -0.5)
  }
  settle() {
    this.flights = []
    for (const g of this.glyphs) g.start = this.t - 2
    this.rows = this.scroll = Math.max(0, (this.glyphs.at(-1)?.row ?? 0) - 1)
    this.target = this.level = 0
  }
  height(x: number) {
    const t = this.t,
      d = (x - this.center) / this.spread
    const width = 44 + 11 * this.brightness + 6 * Math.sin(t * 9)
    const tail = gauss((x - 360) / (106 * this.spread))
    const core = gauss(d / width)
    const ripple =
      5 * Math.sin(23 * t + x * 0.069) +
      3 * Math.cos(16 * t - x * 0.142) +
      5 * Math.sin(8 * t + x * 0.032)
    const h =
      tail * (10 + 2 * Math.sin(t * 3)) +
      this.level * (71 * core + 25 * tail + tail * ripple)
    const ceiling = this.glyphs.at(-1)?.row ? 98 : 119
    return Math.min(ceiling, h * this.amplitude)
  }
  light(seed: number, depth: number) {
    const phase = this.t * 2.35 + random(seed) * 12
    const k = Math.floor(phase)
    const lit = (n: number) => (random(seed + n * 1021) < 0.33 ? 1 : 0)
    return (
      clamp(depth / 6) *
      (lit(k) + (lit(k + 1) - lit(k)) * ease((phase - k) * 5))
    )
  }
  y(g: Glyph) {
    return 179 + 27 * (g.row - this.scroll)
  }
  get labels(): Label[] {
    const result: Label[] = []
    for (const g of this.glyphs) {
      const y = this.y(g)
      if (g.char === ' ' || y < 166 || y > 208 || g.start > this.t) continue
      const arrival = g.start + g.duration * 0.82
      result.push([g.char, g.x, y, g.w, arrival - 0.08, arrival + 0.26])
    }
    return result
  }
  points(): Point[] {
    const points: Point[] = []
    for (const p of this.flights) {
      const age = this.t - p.launch
      if (
        age < 0 ||
        p.g.row < this.rows - 1 ||
        random(p.seed + 811) > this.density / 3
      )
        continue
      const seed = p.seed
      if (p.sx === undefined) {
        p.sx = this.center + (random(seed + 71) - 0.5) * 94 * this.spread
        p.sy = 314 - this.height(p.sx) + random(seed + 11) * 10
      }
      const tx = p.g.x + p.dx,
        ty = this.y(p.g) + p.dy
      const sx = p.sx,
        sy = p.sy!
      const u = clamp(age / p.flight)
      const bend = (random(seed + 421) - 0.5) * 87
      const lift = Math.min(
        10 + random(seed + 100) * 33,
        Math.max(0, sy - ty) * 0.48,
      )
      const jitter = (1 - ease((age - p.flight + 0.12) / 0.27)) * u
      const x =
        sx +
        (tx - sx) * u +
        u * (1 - u) * bend +
        jitter * 6 * Math.sin(seed + age * 16)
      const y =
        sy +
        (ty - sy) * u -
        u * (1 - u) * lift * 2 +
        jitter * 5 * Math.cos(seed + age * 15)
      const rate = u < 1 ? this.speed / (60 * p.flight) : 0
      const alpha = ease(age / 0.04) * ease((p.flight + 0.19 - age) / 0.16)
      points.push({
        x,
        y,
        vx: (tx - sx + bend * (1 - 2 * u)) * rate,
        vy: (ty - sy - 2 * lift * (1 - 2 * u)) * rate,
        r: 1 + random(seed + 891) * 0.63,
        alpha,
      })
    }
    return points
  }
}
