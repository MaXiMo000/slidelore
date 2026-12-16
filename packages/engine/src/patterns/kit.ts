import type { Anim, Box, Style, TextEl, TextStyle } from '../spec.ts'

/** Display (headline) text in the style's display face. */
export function display(id: string, role: string, box: Box, text: string, s: Style, size: number, extra: Partial<TextStyle> = {}, anim?: Anim): TextEl {
  return {
    id, role, box, kind: 'text', text, anim,
    style: {
      font: s.font.display, size, weight: s.font.displayWeight, color: s.color.ink,
      lineHeight: s.font.displayLineHeight, tracking: s.font.displayTracking * (size / 100),
      upper: s.font.displayUpper, ...extra,
    },
  }
}

/** Body text in the style's text face. */
export function body(id: string, role: string, box: Box, text: string, s: Style, size: number, extra: Partial<TextStyle> = {}, anim?: Anim): TextEl {
  return {
    id, role, box, kind: 'text', text, anim,
    style: { font: s.font.text, size, weight: s.font.textWeight, color: s.color.muted, lineHeight: 1.4, ...extra },
  }
}

/** Small uppercase label, e.g. a kicker above a title. */
export function label(id: string, role: string, box: Box, text: string, s: Style, extra: Partial<TextStyle> = {}, anim?: Anim): TextEl {
  return body(id, role, box, text, s, 26, { weight: 600, color: s.color.accent, tracking: 3, upper: true, lineHeight: 1.2, ...extra }, anim)
}

/** Build step using the style's default effect. */
export const step = (s: Style, n: number, order = 0): Anim => ({ step: n, effect: s.motion.effect, order })
