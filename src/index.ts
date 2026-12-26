import {
  parameters,
  themes,
  keys,
  readParameter,
  type Theme,
} from './options.js'
export {
  themes,
  parameters,
  type Theme,
  type CaptionOptions,
  type Parameter,
} from './options.js'
import { LiveMotion } from './live.js'
import { render, palette } from './render.js'

/** Visualizes the current hypothesis from any streaming recognizer. */
export class VoxoraCaption extends (globalThis.HTMLElement ??
  (class {} as typeof HTMLElement)) {
  static readonly themes = themes
  static readonly parameters = parameters
  static observedAttributes = [
    'variant',
    'transcript',
    'theme',
    'class',
    'style',
    ...keys,
    'paused',
    'placeholder',
  ]
  private motion = new LiveMotion()
  private canvas = document.createElement('canvas')
  private context = this.canvas.getContext('2d')!
  private accessible = document.createElement('span')
  private media = matchMedia('(prefers-reduced-motion: reduce)')
  private previous = 0
  private request = 0
  private visible = true
  private observer = new IntersectionObserver(([entry]) => {
    this.visible = entry.isIntersecting
    this.sync()
  })
  private resize = new ResizeObserver(() => this.fit())

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = `
      :host{display:block;overflow:hidden;background:var(--voxora-background,var(--preset-bg,#1d1d1d));border-radius:var(--voxora-radius,24px)}
      ${Object.entries(themes)
        .map(
          ([name, v]) =>
            `:host([theme="${name}"]){--preset-bg:${v.background}}`,
        )
        .join('')}
      :host([hidden]){display:none}
      canvas{display:block;width:100%;aspect-ratio:586/181}
      span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
    `
    this.canvas.setAttribute('aria-hidden', 'true')
    this.accessible.setAttribute('role', 'status')
    root.append(style, this.canvas, this.accessible)
  }
  connectedCallback() {
    this.observer.observe(this)
    this.resize.observe(this)
    this.media.addEventListener('change', this.sync)
    this.fit()
    this.sync()
  }
  disconnectedCallback() {
    this.observer.disconnect()
    this.resize.disconnect()
    this.media.removeEventListener('change', this.sync)
    this.stop()
  }
  get transcript() {
    return this.getAttribute('transcript') ?? ''
  }
  set transcript(value: string) {
    this.setAttribute('transcript', value)
  }
  get variant(): 'ascii' | 'dots' {
    return this.getAttribute('variant') === 'ascii' ? 'ascii' : 'dots'
  }
  set variant(value: 'ascii' | 'dots') {
    this.setAttribute('variant', value)
  }
  get theme(): Theme {
    const key = this.getAttribute('theme') ?? ''
    return Object.hasOwn(themes, key) ? (key as Theme) : 'mono'
  }
  set theme(name: Theme) {
    this.setAttribute('theme', name)
  }
  get paused() {
    return this.hasAttribute('paused')
  }
  set paused(value: boolean) {
    this.toggleAttribute('paused', value)
  }
  /** Pass mono PCM samples normalized to [-1,1]. The block is never retained. */
  pushAudio(samples: Float32Array) {
    if (!this.paused && !this.media.matches) this.motion.audio(samples)
  }
  /** Clear text and return to the synthetic envelope used for text-only input. */
  reset() {
    this.motion = new LiveMotion()
    this.removeAttribute('transcript')
    this.sync()
  }
  attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ) {
    if (old === value) return
    if (name === 'transcript') {
      this.motion.flight = readParameter(this, 'flight')
      this.accessible.textContent = this.transcript
      this.motion.update(this.transcript)
    }
    this.sync()
  }
  private fit() {
    const width = Math.min(
      2344,
      Math.max(586, Math.round(this.clientWidth * devicePixelRatio)),
    )
    this.canvas.width = width
    this.canvas.height = Math.round((width * 181) / 586)
    this.paint()
  }
  private paint() {
    render(
      this.context,
      this.motion,
      this.variant === 'ascii',
      palette(this, this.theme, this.motion.glow),
    )
  }
  private stop() {
    cancelAnimationFrame(this.request)
    this.request = 0
    this.previous = 0
  }
  private sync = () => {
    this.motion.hint = this.getAttribute('placeholder') ?? 'Listening…'
    for (const key of keys) this.motion[key] = readParameter(this, key)
    if (this.media.matches) this.motion.settle()
    if (
      !this.isConnected ||
      !this.visible ||
      this.paused ||
      this.media.matches
    ) {
      this.stop()
      if (this.isConnected && this.visible) this.paint()
      return
    }
    if (!this.request) this.request = requestAnimationFrame(this.tick)
  }
  private tick = (now: number) => {
    this.motion.step(
      this.previous ? Math.min(0.1, (now - this.previous) / 1000) : 0,
    )
    this.previous = now
    this.paint()
    this.request = requestAnimationFrame(this.tick)
  }
}

if (
  typeof customElements !== 'undefined' &&
  !customElements.get('voxora-caption')
)
  customElements.define('voxora-caption', VoxoraCaption)
declare global {
  interface HTMLElementTagNameMap {
    'voxora-caption': VoxoraCaption
  }
}
