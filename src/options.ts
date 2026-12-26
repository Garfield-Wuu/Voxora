/** Values are [minimum, maximum, default]. Flight is in seconds. */
export const parameters = {
  density: [0, 3, 1],
  speed: [0.25, 2, 1],
  amplitude: [0, 1.5, 1],
  spread: [0.5, 1.6, 1],
  flight: [0.15, 1, 0.47],
  glow: [0, 2, 1],
  sensitivity: [0.25, 4, 1],
} as const
export type Parameter = keyof typeof parameters
export const keys = Object.keys(parameters) as Parameter[]
export function readParameter(el: HTMLElement, key: Parameter) {
  const [min, max, fallback] = parameters[key]
  const raw = el.getAttribute(key)?.trim()
  const value = raw ? Number(raw) : fallback
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
}
export const themes = {
  mono: {
    background: '#1d1d1d',
    text: '#fafafa',
    muted: '#aaaaaa',
    wave: '#fafafa',
    particle: '#ffffff',
  },
  frost: {
    background: '#101d30',
    text: '#e9f8ff',
    muted: '#92adcb',
    wave: '#67c7fa',
    particle: '#b6faff',
  },
  ember: {
    background: '#261518',
    text: '#fff3e8',
    muted: '#c09c97',
    wave: '#ff7551',
    particle: '#ffcf88',
  },
  jade: {
    background: '#0b2420',
    text: '#edfffa',
    muted: '#89bcb1',
    wave: '#5ad9af',
    particle: '#cdffc4',
  },
  paper: {
    background: '#f5f3ee',
    text: '#191923',
    muted: '#5a5964',
    wave: '#383e65',
    particle: '#a52d24',
  },
} as const
export type Theme = keyof typeof themes
export type CaptionOptions = Partial<Record<Parameter, number>> & {
  transcript?: string
  placeholder?: string
  variant?: 'dots' | 'ascii'
  theme?: Theme
  paused?: boolean
}
