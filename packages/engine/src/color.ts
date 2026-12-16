const rgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const toHex = (c: number[]) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase()}`

function luminance(hex: string): number {
  const ch = rgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

/** Mixes `hex` toward `target` by t (0–1). */
export const mix = (hex: string, target: string, t: number) => {
  const a = rgb(hex)
  const b = rgb(target)
  return toHex(a.map((v, i) => v + (b[i] - v) * t))
}

/**
 * Nudges a colour toward black or white, whichever contrasts more with the first background,
 * until it reaches `ratio` against every background, keeping its hue as much as possible.
 */
export function readable(color: string, backgrounds: string[], ratio = 4.5): string {
  const target = contrast('#FFFFFF', backgrounds[0]) >= contrast('#000000', backgrounds[0]) ? '#FFFFFF' : '#000000'
  for (let t = 0; t <= 1; t += 0.02) {
    const c = mix(color, target, t)
    if (backgrounds.every((bg) => contrast(c, bg) >= ratio)) return c
  }
  return target
}

/** Whichever of the candidates reads best on `bg`. */
export const bestOn = (bg: string, ...candidates: string[]) => candidates.reduce((a, b) => (contrast(b, bg) > contrast(a, bg) ? b : a))
