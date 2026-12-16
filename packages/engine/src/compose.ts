import { patternById } from './patterns/index.ts'
import { styleById, styles } from './styles/index.ts'
import { build, type Pattern, type Spec, type Style } from './spec.ts'

/** One slide request: a pattern id and content shaped like that pattern's samples. */
export type SlideInput = { pattern: string; content?: Record<string, unknown>; notes?: string }

export const LIMITS = { slides: 60, text: 400, items: 12 }

/** Coerces untrusted content into the exact shape of a pattern's sample, with length limits. */
export function normalize(sample: unknown, value: unknown): unknown {
  if (Array.isArray(sample)) return Array.isArray(value) ? value.slice(0, LIMITS.items).map((v) => normalize(sample[0], v)) : []
  if (sample && typeof sample === 'object') {
    const out: Record<string, unknown> = {}
    const src = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
    for (const k of Object.keys(sample)) out[k] = normalize((sample as Record<string, unknown>)[k], src[k])
    return out
  }
  if (typeof sample === 'number') {
    const n = typeof value === 'number' ? value : Number(value)
    return Number.isFinite(n) ? n : 0
  }
  if (typeof sample === 'boolean') return value === true || value === 'true'
  return value == null ? '' : String(value).slice(0, LIMITS.text)
}

export class ComposeError extends Error {}

/** Content for a pattern: given content normalised, or the first sample when none is given. */
export function contentFor(p: Pattern<any>, content?: Record<string, unknown>) {
  return content ? normalize(p.samples[0], content) : p.samples[0]
}

/** Builds unfitted specs for a list of slides in one style. Fit them with fitSpec before rendering. */
export function compose(slides: SlideInput[], styleId: string): Spec[] {
  const style: Style | undefined = styleById(styleId)
  if (!style) throw new ComposeError(`Unknown style "${styleId}". Styles: ${styles.map((s) => s.id).join(', ')}`)
  if (!slides.length) throw new ComposeError('A deck needs at least one slide')
  if (slides.length > LIMITS.slides) throw new ComposeError(`At most ${LIMITS.slides} slides per deck`)
  return slides.map((sl, i) => {
    const p = patternById(sl.pattern)
    if (!p) throw new ComposeError(`Slide ${i + 1}: unknown pattern "${sl.pattern}"`)
    const spec = build(p, style, contentFor(p, sl.content))
    return sl.notes ? { ...spec, notes: String(sl.notes).slice(0, 4000) } : spec
  })
}
