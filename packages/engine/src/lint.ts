import { contrast, mix } from './color.ts'
import { H, W, type Box, type Element, type Spec, type TextEl } from './spec.ts'

export type Issue = { rule: 'overflow' | 'out-of-bounds' | 'text-overlap' | 'contrast' | 'tiny-text' | 'small-text'; ids: string[]; message: string }

/** The box the text actually occupies after fitting (height of its lines, placed by valign). */
export function textExtent(el: TextEl): Box {
  const t = el.style
  const lines = el.lines?.length ?? 1
  const h = Math.min(el.box.h, lines * t.size * t.lineHeight)
  const y = t.valign === 'bottom' ? el.box.y + el.box.h - h : t.valign === 'middle' ? el.box.y + (el.box.h - h) / 2 : el.box.y
  return { x: el.box.x, y, w: el.box.w, h }
}

const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

const inside = (inner: Box, outer: Box) => inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h

/** Background colour behind a text element: the last filled shape containing it, else the slide. */
function backdrop(spec: Spec, el: TextEl): string {
  let bg = spec.bg
  for (const o of spec.elements) {
    if (o === el) break
    // A see-through fill blends with whatever is behind it.
    if ((o.kind === 'rect' || o.kind === 'ellipse') && o.fill && inside(textExtent(el), o.box)) bg = o.opacity !== undefined && o.opacity < 1 ? mix(bg, o.fill, o.opacity) : o.fill
  }
  return bg
}

// Decorative glyphs (a giant quote mark or question mark) may sit behind text on purpose.
const DECOR = new Set(['mark'])
// Code is read differently from prose; it may be set smaller than 16 pt.
const CODE = new Set(['code'])

/** Checks a fitted spec for layout and legibility problems. */
export function lintSpec(spec: Spec, overflow: string[] = []): Issue[] {
  const issues: Issue[] = overflow.map((id) => ({ rule: 'overflow', ids: [id], message: `Text in "${id}" does not fit even at its smallest size` }))
  const texts = spec.elements.filter((e): e is TextEl => e.kind === 'text' && e.text.trim() !== '')
  for (const el of spec.elements) {
    const b = el.box
    if (b.x < -1 || b.y < -1 || b.x + b.w > W + 1 || b.y + b.h > H + 1) issues.push({ rule: 'out-of-bounds', ids: [el.id], message: `"${el.id}" extends past the slide edge` })
  }
  for (let i = 0; i < texts.length; i++) {
    const a = texts[i]
    for (let j = i + 1; j < texts.length; j++) {
      const b = texts[j]
      if (DECOR.has(a.role) || DECOR.has(b.role)) continue
      if (overlap(textExtent(a), textExtent(b)) > 1) issues.push({ rule: 'text-overlap', ids: [a.id, b.id], message: `"${a.id}" and "${b.id}" overlap` })
    }
    if (DECOR.has(a.role)) continue
    const ratio = contrast(a.style.color, backdrop(spec, a))
    const large = a.style.size >= 48 || (a.style.size >= 37 && a.style.weight >= 600)
    if (ratio < (large ? 3 : 4.5)) issues.push({ rule: 'contrast', ids: [a.id], message: `"${a.id}" contrast ${ratio.toFixed(2)}:1 is below ${large ? 3 : 4.5}:1` })
    if (a.style.size < 24) issues.push({ rule: 'tiny-text', ids: [a.id], message: `"${a.id}" is ${a.style.size}px (${a.style.size / 2}pt), too small to read when projected` })
  }
  // Same bar as the deck doctor: sentences must be 16 pt (32 px) or larger; short labels may be smaller.
  const count = (t: TextEl) => t.text.split(/\s+/).filter(Boolean).length
  const small = texts.filter((t) => t.style.size < 32 && !t.style.upper && !DECOR.has(t.role) && !CODE.has(t.role) && count(t) >= 4)
  const smallWords = small.reduce((n, t) => n + count(t), 0)
  if (smallWords > 8) issues.push({ rule: 'small-text', ids: small.map((t) => t.id), message: `${smallWords} words are below 16 pt (${small.map((t) => t.id).join(', ')})` })
  return issues
}

/** Elements by id, for reports. */
export const byId = (spec: Spec) => new Map<string, Element>(spec.elements.map((e) => [e.id, e]))
