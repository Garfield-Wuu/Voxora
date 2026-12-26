export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function random(seed: number) {
  let x = Math.imul(seed ^ (seed >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
