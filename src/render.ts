import { font, type LiveMotion, type Point } from './live.js'
import { clamp, ease, random } from './math.js'
const chars = ['.,:;i!', '1j{}[]rt', 'xuvmwdbo', '8B8MW%$&#S']
import { themes, type Theme } from './options.js'
type Ink = {
  wave: string
  particle: string
  text: string
  muted: string
  glow: number
  waveLight: HTMLCanvasElement
  particleLight: HTMLCanvasElement
}
const sprites = new Map<string, HTMLCanvasElement>()
function sprite(color: string) {
  const previous = sprites.get(color)
  if (previous) return previous
  const light = document.createElement('canvas')
  light.width = light.height = 64
  const pen = light.getContext('2d')!
  const halo = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  halo.addColorStop(0, 'white')
  halo.addColorStop(0.33, '#ffffff55')
  halo.addColorStop(1, '#ffffff00')
  pen.fillStyle = halo
  pen.fillRect(0, 0, 64, 64)
  pen.globalCompositeOperation = 'source-in'
  pen.fillStyle = color
  pen.fillRect(0, 0, 64, 64)
  if (sprites.size >= 24) sprites.delete(sprites.keys().next().value!)
  sprites.set(color, light)
  return light
}
export function palette(el: HTMLElement, theme: Theme, glow: number): Ink {
  const computed = getComputedStyle(el)
  const read = (k: 'wave' | 'particle' | 'text' | 'muted') => {
    const color = computed.getPropertyValue('--voxora-' + k).trim()
    return color && CSS.supports('color', color) ? color : themes[theme][k]
  }
  const wave = read('wave'),
    particle = read('particle')
  return {
    text: read('text'),
    muted: read('muted'),
    wave,
    particle,
    glow,
    waveLight: sprite(wave),
    particleLight: sprite(particle),
  }
}
type Ctx = CanvasRenderingContext2D
function glow(
  c: Ctx,
  light: HTMLCanvasElement,
  x: number,
  y: number,
  r: number,
  strength: number,
) {
  c.globalAlpha = clamp(strength)
  c.drawImage(light, x - r, y - r, r * 2, r * 2)
}
function circle(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
function terrain(
  c: Ctx,
  f: number,
  ascii: boolean,
  live: LiveMotion,
  ink: Ink,
) {
  const dy = ascii ? 11.03 : 6.72
  c.font = '11px Menlo, monospace'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = ink.wave
  for (let i = -36; i <= 36; i++) {
    const x = 360.18 + i * 6.72
    const h = live.height(x)
    for (let j = 0; j < 22; j++) {
      const y = (ascii ? 309.14 : 311.46) - dy * j
      const depth = h - j * dy
      if (depth < -5 && (ascii || depth < -27)) break
      const seed = 1000 + (i + 36) * 25 + j
      if (ascii) {
        const edge = clamp(depth / dy)
        if (!edge) continue
        const noise = random(seed + Math.floor(f / 7 + random(seed)) * 2017)
        const power = clamp(
          0.59 * clamp(depth / 18) + 0.31 * noise + 0.32 * edge,
        )
        const group = chars[Math.floor(power * 3.99)]
        const char =
          group[
            Math.floor(
              random(seed + Math.floor(f / 4.7 + random(seed + 77)) * 311) *
                group.length,
            )
          ]
        glow(
          c,
          ink.waveLight,
          x,
          y,
          14,
          ink.glow * 0.181 * edge * (0.5 + 0.5 * power),
        )
        c.globalAlpha = clamp(
          Math.sqrt(edge) * (0.63 + 0.24 * power) * (0.94 + 0.12 * noise),
        )
        c.fillText(char, x, y)
      } else {
        const lit = live.light(seed, depth)
        const edge = clamp(depth / 7)
        if (!edge && !lit) continue
        const strength = Math.max(edge, lit)
        glow(
          c,
          ink.waveLight,
          x,
          y,
          12,
          ink.glow * (0.056 * strength + 0.16 * lit),
        )
        if (lit < 1) {
          c.globalAlpha = 0.64 * edge * (1 - lit)
          circle(c, x, y - 1.12, 1.02, ink.wave)
          circle(c, x, y + 1.12, 1.02, ink.wave)
        }
        if (lit > 0) {
          c.globalAlpha = lit
          circle(c, x, y, 2.58, ink.wave)
        }
      }
    }
  }
  c.globalAlpha = 1
}
function stream(c: Ctx, points: Point[], ink: Ink) {
  for (const { x, y, vx, vy, alpha, r } of points) {
    const speed = Math.hypot(vx, vy)
    if (speed > 1) {
      const len = Math.min(0.68, 14 / speed)
      const trail = c.createLinearGradient(x, y, x - vx * len, y - vy * len)
      trail.addColorStop(0, ink.particle)
      trail.addColorStop(1, '#ffffff00')
      c.globalAlpha = alpha * 0.35
      c.lineWidth = r * 1.45
      c.strokeStyle = trail
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - vx * len, y - vy * len)
      c.stroke()
    }
    glow(c, ink.particleLight, x, y, 7, ink.glow * 0.14 * alpha)
    c.globalAlpha = alpha
    circle(c, x, y, r + 0.055, ink.particle)
  }
  c.globalAlpha = 1
}

function transcript(c: Ctx, t: number, live: LiveMotion, ink: Ink) {
  c.textAlign = 'left'
  c.font = font
  c.textBaseline = 'alphabetic'
  c.fillStyle = ink.muted
  if (!live.glyphs.length) c.fillText(live.hint, 91, 178.8, 530)
  c.fillStyle = ink.text
  for (const [word, x, y, width, begin, end] of live.labels) {
    if (t < begin) continue
    const ready = ease((t - end + 0.05) / 0.075)
    const reveal = ease((t - begin) / 0.32)
    c.save()
    c.translate(x, y)
    // A halo around the incoming strokes falls away as the type locks.
    if (ready < 1) {
      c.globalAlpha = reveal * (1 - ready) * 0.63
      c.shadowColor = ink.text
      c.shadowBlur = 5.6
      c.shadowOffsetX = c.canvas.width * 2
      c.fillText(word, -1172, 0)
      c.shadowOffsetX = 0
      c.shadowBlur = 0
      // A few strokes sharpen ahead of the rest.
      c.globalAlpha = reveal * (1 - ready) * 0.5
      c.save()
      c.beginPath()
      for (let i = 0; i < width; i += 2) {
        const r = random(Math.round(t * 13) + i * 311 + x * 1000)
        c.rect(i, -16 + r * 11, 2, 3 + r * 8)
      }
      c.clip()
      c.fillText(word, 0, 0)
      c.restore()
    }
    c.globalAlpha = 0.89 * ready + 0.085 * reveal * (1 - ready)
    c.fillText(word, 0, 0)
    c.restore()
  }
  c.globalAlpha = 1
}

export function render(c: Ctx, live: LiveMotion, ascii: boolean, ink: Ink) {
  const scale = c.canvas.width / 586
  c.setTransform(scale, 0, 0, scale, -67 * scale, -136 * scale)
  c.clearRect(67, 136, 586, 182)
  c.save()
  terrain(c, live.t * 60, ascii, live, ink)
  stream(c, live.points(), ink)
  transcript(c, live.t, live, ink)
  c.restore()
}
