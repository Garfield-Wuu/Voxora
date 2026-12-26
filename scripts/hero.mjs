// Run after npm run build. Requires Playwright Chromium and ffmpeg on PATH.
import { chromium } from 'playwright'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const frames = mkdtempSync(join(tmpdir(), 'voxora-hero-'))
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 400 } })
  await page.addInitScript(() => {
    let id = 0
    const pending = new Map()
    window.requestAnimationFrame = (cb) => {
      pending.set(++id, cb)
      return id
    }
    window.cancelAnimationFrame = (i) => pending.delete(i)
    window.advance = (ms) => {
      const batch = [...pending.values()]
      pending.clear()
      batch.forEach((cb) => cb(ms))
    }
  })
  await page.goto(new URL('../dist/playground.html', import.meta.url).href)
  await page.evaluate(async () => {
    await customElements.whenDefined('voxora-caption')
    const view = document.querySelector('voxora-caption')
    document.body.replaceChildren(view)
    document.body.style = 'padding:0;margin:0;max-width:none'
    view.style =
      'width:930px;--voxora-wave:#ff8257;--voxora-particle:#fff3c2;--voxora-text:#fff9f4'
    view.setAttribute('density', '1.65')
    view.setAttribute('glow', '1.3')
    view.setAttribute('amplitude', '1.25')
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 400
    const c = canvas.getContext('2d')
    function type(text, x, y, font, color, tracking = 0) {
      c.font = font
      c.letterSpacing = tracking + 'px'
      c.fillStyle = color
      c.fillText(text, x, y)
    }
    function rect(x, y, w, h, r, color) {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fill()
    }
    function light(x, y, r, color) {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, color)
      g.addColorStop(1, 'transparent')
      c.fillStyle = g
      c.fillRect(0, 0, 1200, 400)
    }
    window.frame = (i) => {
      const f = i % 80,
        ascii = i >= 80
      if (!f) {
        view.reset()
        view.variant = ascii ? 'ascii' : 'dots'
        view.style.setProperty('--voxora-wave', ascii ? '#7dd8ff' : '#ff8356')
        view.style.setProperty(
          '--voxora-particle',
          ascii ? '#cfffff' : '#fff6bb',
        )
        view.transcript = ascii
          ? 'Write the night sky in tiny letters.'
          : 'What does your voice look like?'
      }
      window.advance(1000 + i * 50)
      c.clearRect(0, 0, 1200, 400)
      c.save()
      c.beginPath()
      c.rect(0, 0, 1200, 400)
      c.clip()
      rect(0, 0, 1200, 400, 0, '#0a0911')
      light(1060, 420, 610, '#362967')
      light(500, 505, 420, '#532035')
      for (let y = 24; y < 400; y += 16)
        for (let x = 440; x < 1200; x += 16) {
          c.fillStyle =
            'rgba(213,211,255,' + 0.14 * Math.min(1, (x - 440) / 128) + ')'
          c.fillRect(x, y, 1.5, 1.5)
        }
      const coral = '#ff724e'
      for (const [j, h] of [18, 32, 50, 32, 18].entries())
        rect(55 + 12 * j, 63 - h / 2, 8, h, 4, coral)
      type('Voxora', 45, 207, 'bold 125px Arial, sans-serif', '#fffaf7', -8)
      type(
        'Voice in motion.',
        54,
        262,
        '400 38px Arial, sans-serif',
        '#e9e6f2',
        -1.1,
      )
      rect(54, 303, 263, 56, 28, coral)
      type(
        'Open playground',
        77,
        339,
        'bold 22px Arial, sans-serif',
        '#150b0b',
        -0.5,
      )
      c.strokeStyle = '#150b0b'
      c.lineWidth = 2.6
      c.beginPath()
      c.moveTo(272, 339)
      c.lineTo(288, 323)
      c.moveTo(272, 323)
      c.lineTo(288, 323)
      c.lineTo(288, 339)
      c.stroke()
      c.translate(0, 24)
      c.globalAlpha = Math.min(1, (f + 1) / 6, (80 - f) / 6)
      const accent = ascii ? '#83dbff' : '#ff946e'
      rect(508, 52, 11, 11, 6, accent)
      type(
        ascii ? 'ASCII' : 'DOT MATRIX',
        534,
        64,
        'bold 19px monospace',
        accent,
        2,
      )
      for (let j = 0; j < 38; j++)
        rect(879 + 7 * j, 52, 3, 12, 1, (j * 80) / 38 < f ? accent : '#524b6b')
      c.drawImage(view.shadowRoot.querySelector('canvas'), 472, 70, 742, 229)
      c.restore()
      return canvas.toDataURL().split(',')[1]
    }
  })
  for (let i = 0; i < 160; i++) {
    const buf = Buffer.from(
      await page.evaluate((i) => window.frame(i), i),
      'base64',
    )
    // Open in mid-flight so the poster also illustrates the effect.
    writeFileSync(join(frames, ((i + 128) % 160) + '.png'), buf)
    if (i === 32) writeFileSync('docs/brand/poster.png', buf)
  }
  execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '20',
    '-i',
    join(frames, '%d.png'),
    '-filter_complex',
    'split[a][b];[a]palettegen=max_colors=220[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
    '-loop',
    '0',
    'docs/brand/hero.gif',
  ])
} finally {
  await browser.close()
  rmSync(frames, { recursive: true, force: true })
}
