// Build-time helpers: every slide on the site is pre-rendered with real font metrics.
import { build, composeDeck, fitSpec, headlineOf, patternById, patterns, renderHTML, styleById, styles, type DeckRequest, type Intent, type Pattern, type Spec, type Style } from '@slidelore/engine/core'
import { nodeMeasure } from '@slidelore/engine/node'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// Resolve the engine's fonts through the package, not the bundled chunk's location.
const measure = nodeMeasure(join(dirname(createRequire(import.meta.url).resolve('@slidelore/engine/package.json')), 'fonts'))
const cache = new Map<string, Spec>()

export function fitted(patternId: string, styleId: string, content?: unknown, key = '0'): Spec {
  const id = `${patternId}/${styleId}/${key}`
  let spec = cache.get(id)
  if (!spec) {
    const p = patternById(patternId)!
    spec = fitSpec(build(p, styleById(styleId)!, content ?? p.samples[Number(key) || 0]), measure).spec
    cache.set(id, spec)
  }
  return spec
}

export const slideHTML = (patternId: string, styleId: string, sample = 0) => renderHTML(fitted(patternId, styleId, undefined, String(sample)))

/** A whole deck rendered at build time (for demos on the site): one HTML string per slide, with layout names. */
export function deckHTML(req: DeckRequest): { html: string; name: string }[] {
  const d = composeDeck(req, measure)
  return d.specs.map((spec, i) => ({ html: renderHTML(spec), name: patternById(d.slides[i].pattern)?.name ?? '' }))
}

/** Sample content with a different main line, for the home page projector. */
export function withHeadline(p: Pattern<any>, text: string) {
  const field = headlineOf(p)
  return field ? { ...p.samples[0], [field]: text } : p.samples[0]
}

export const INTENT_NAMES: Record<Intent, string> = {
  opener: 'Openers', numbers: 'Numbers', structure: 'Structure', people: 'People',
  product: 'Product', story: 'Story', teaching: 'Teaching', work: 'Work updates', closer: 'Closers',
}

export { patterns, styles, patternById, styleById, type Pattern, type Style }
