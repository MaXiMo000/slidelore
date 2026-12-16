import { bestOn, mix, readable } from '../color.ts'
import { W, type Anim, type Box, type ChartEl, type Element, type EllipseEl, type LineEl, type RectEl, type Style, type TextEl, type TextStyle } from '../spec.ts'

/** Build step using the style's default effect; `order` staggers elements within a step. */
export const step = (s: Style, n: number, order = 0): Anim => ({ step: n, effect: s.motion.effect, order })

/** Headline text in the style's display face; shrinks to half size if needed and balances lines. */
export function display(id: string, role: string, box: Box, text: string, s: Style, size: number, extra: Partial<TextStyle> = {}, anim?: Anim): TextEl {
  return {
    id, role, box, kind: 'text', text, anim,
    style: {
      font: s.font.display, size, weight: s.font.displayWeight, color: s.color.ink,
      lineHeight: s.font.displayLineHeight, tracking: s.font.displayTracking * (size / 100),
      upper: s.font.displayUpper, fit: { min: Math.round(size * 0.5), balance: true }, ...extra,
    },
  }
}

/** Body text in the style's text face; shrinks to 75% if needed. */
export function body(id: string, role: string, box: Box, text: string, s: Style, size: number, extra: Partial<TextStyle> = {}, anim?: Anim): TextEl {
  return {
    id, role, box, kind: 'text', text, anim,
    style: { font: s.font.text, size, weight: s.font.textWeight, color: s.color.muted, lineHeight: 1.4, fit: { min: Math.max(24, Math.round(size * 0.8)) }, ...extra },
  }
}

/** Short emphasised text (names, headings) in the text face. */
export const strong = (id: string, role: string, box: Box, text: string, s: Style, size: number, extra: Partial<TextStyle> = {}, anim?: Anim) =>
  body(id, role, box, text, s, size, { color: s.color.ink, weight: 600, lineHeight: 1.2, ...extra }, anim)

/** Small uppercase label, e.g. a kicker above a title. */
export const label = (id: string, role: string, box: Box, text: string, s: Style, extra: Partial<TextStyle> = {}, anim?: Anim) =>
  body(id, role, box, text, s, 28, { weight: 600, color: s.color.accentText, tracking: 3, upper: true, lineHeight: 1.2, fit: { min: 24 }, ...extra }, anim)

export const rect = (id: string, role: string, box: Box, look: Pick<RectEl, 'fill' | 'stroke' | 'radius' | 'opacity'>, anim?: Anim): RectEl => ({ id, role, box, kind: 'rect', ...look, anim })
export const ellipse = (id: string, role: string, box: Box, look: Pick<EllipseEl, 'fill' | 'stroke' | 'opacity'>, anim?: Anim): EllipseEl => ({ id, role, box, kind: 'ellipse', ...look, anim })

/** Monospace face for code, shared by every style. */
export const MONO = 'JetBrains Mono'
export const hline = (id: string, role: string, x: number, y: number, w: number, color: string, width: number, anim?: Anim): LineEl => ({ id, role, kind: 'line', box: { x, y, w, h: 0 }, color, width, anim })

export function chart(id: string, box: Box, s: Style, data: Omit<ChartEl['chart'], 'color' | 'track' | 'ink' | 'font' | 'size'> & { size?: number }, anim?: Anim): ChartEl {
  return { id, role: 'chart', kind: 'chart', box, anim, chart: { color: s.color.accent, track: s.color.line, ink: s.color.ink, font: s.font.text, size: 28, ...data } }
}

/** Kicker + headline across the top. Returns the elements and the y where content can start. */
export function header(s: Style, kicker: string, title: string, size = 96, lines = 2): { els: Element[]; y: number } {
  const m = s.margin
  const h = Math.round(size * s.font.displayLineHeight * lines + 8)
  return {
    els: [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: m + 64, w: W - 2 * m, h }, title, s, size, {}, step(s, 0, 1)),
    ],
    y: m + 64 + h,
  }
}

/** Splits the content width into n equal columns. */
export function columns(s: Style, n: number, gap = 64): { x: number; w: number }[] {
  const w = (W - 2 * s.margin - (n - 1) * gap) / n
  return Array.from({ length: n }, (_, i) => ({ x: s.margin + i * (w + gap), w }))
}

/** Two-letter initials for avatar circles. */
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')

/** A vertical rule (connector or divider), drawn as a thin rectangle. */
export const vline = (id: string, role: string, x: number, y: number, h: number, color: string, width: number, anim?: Anim): RectEl =>
  rect(id, role, { x: x - width / 2, y, w: width, h }, { fill: color }, anim)

const STATUS = { good: '#1E9E5A', risk: '#C98A00', bad: '#D64545' } as const
export type Status = keyof typeof STATUS

/** Green, amber or red, adjusted per style to pass contrast. Always shown with a word, never colour alone. */
export const statusColor = (s: Style, k: Status) => readable(STATUS[k], [s.color.bg, s.color.surface])

/** Reads a status from free text ("on track", "amber", "blocked", "high"...). */
export function statusOf(text: string): Status {
  const t = text.toLowerCase()
  if (/off|red|block|late|behind|high|fail|stuck|critical/.test(t)) return 'bad'
  if (/risk|amber|yellow|watch|medium|slip|delay/.test(t)) return 'risk'
  return 'good'
}

/** Accent fill at a given strength over the background, with the text colour that reads on it. */
export function tint(s: Style, strength: number): { fill: string; opacity: number; text: string } {
  const shown = mix(s.color.bg, s.color.accent, strength)
  return { fill: s.color.accent, opacity: strength, text: readable(bestOn(shown, s.color.bg, s.color.ink, s.color.onAccent), [shown]) }
}

/** Sentence-case first letter (for status words and labels typed in lower case). */
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** Body text that must stay readable when projected: never shrinks below 16 pt. */
export const prose = (id: string, role: string, box: Box, text: string, s: Style, size: number, extra: Partial<TextStyle> = {}, anim?: Anim) =>
  body(id, role, box, text, s, size, { fit: { min: 32 }, ...extra }, anim)
