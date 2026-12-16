import type { Spec, TextEl } from './spec.ts'

/** Width in px of `text` set in the given face and size (no letter-spacing). */
export type Measure = (text: string, f: { font: string; weight: number; size: number; italic?: boolean }) => number

type Wrapped = { lines: string[]; widest: number }

/** Preformatted text: the given lines exactly, measured as-is. */
function asIs(text: string, width: (s: string) => number): Wrapped {
  const ls = text.split('\n')
  return { lines: ls, widest: Math.max(0, ...ls.map(width)) }
}

function wrap(text: string, maxW: number, width: (s: string) => number): Wrapped {
  const lines: string[] = []
  let widest = 0
  const push = (l: string) => { lines.push(l); widest = Math.max(widest, width(l)) }
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (!line || width(next) <= maxW) { line = next; continue }
      push(line)
      line = word
    }
    push(line)
  }
  return { lines, widest }
}

/** Shrinks a text element until it fits its box (down to style.fit.min), and balances headline lines. */
export function fitText(el: TextEl, measure: Measure): { el: TextEl; overflow: boolean } {
  const t = el.style
  const min = Math.min(t.fit?.min ?? t.size, t.size)
  const text = t.upper ? el.text.toUpperCase() : el.text
  let size = t.size
  let w: Wrapped
  for (;;) {
    const s = size
    const tracking = (t.tracking ?? 0) * (s / t.size)
    const width = (str: string) => measure(str, { font: t.font, weight: t.weight, size: s, italic: t.italic }) + tracking * str.length
    // Fit to 98% of the width: browsers and Office round glyph advances slightly differently.
    const maxW = el.box.w * 0.98
    w = t.pre ? asIs(text, width) : wrap(text, maxW, width)
    const fits = w.lines.length * s * t.lineHeight <= el.box.h + 0.5 && w.widest <= maxW
    if (fits || size === min) {
      let lines = w.lines
      if (t.fit?.balance && !t.pre && lines.length > 1) lines = balance(text, maxW, lines.length, width)
      const tracked = t.tracking ? Math.round(tracking * 100) / 100 : undefined
      return {
        el: { ...el, style: { ...t, size, tracking: tracked }, lines: t.fit?.balance ? (t.upper ? restoreCase(el.text, lines) : lines) : undefined },
        overflow: !fits,
      }
    }
    size = Math.max(min, Math.floor(size * 0.94))
  }
}

/** Narrowest wrap width that keeps the same number of lines, so the lines come out even. */
function balance(text: string, maxW: number, count: number, width: (s: string) => number): string[] {
  let lo = maxW * 0.4
  let hi = maxW
  let best = wrap(text, maxW, width).lines
  while (hi - lo > 4) {
    const mid = (lo + hi) / 2
    const w = wrap(text, mid, width)
    if (w.lines.length <= count && w.widest <= mid + 0.5) { best = w.lines; hi = mid } else lo = mid
  }
  return best
}

/** Re-applies the original casing to lines wrapped from upper-cased text (word counts match). */
function restoreCase(original: string, upperLines: string[]): string[] {
  const words = original.split(/\s+/).filter(Boolean)
  let i = 0
  return upperLines.map((l) => l.split(' ').map(() => words[i++]).join(' '))
}

/** Fits every text element of a spec; returns the ids that still overflow at their minimum size. */
export function fitSpec(spec: Spec, measure: Measure): { spec: Spec; overflow: string[] } {
  const overflow: string[] = []
  const elements = spec.elements.map((el) => {
    if (el.kind !== 'text') return el
    const r = fitText(el, measure)
    if (r.overflow) overflow.push(el.id)
    return r.el
  })
  return { spec: { ...spec, elements }, overflow }
}

/** Browser measurer using canvas text metrics (load the web fonts first). */
export function canvasMeasure(): Measure {
  const ctx = (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')).getContext('2d') as CanvasRenderingContext2D
  return (text, f) => {
    ctx.font = `${f.italic ? 'italic ' : ''}${f.weight} ${f.size}px '${f.font}'`
    return ctx.measureText(text).width
  }
}
