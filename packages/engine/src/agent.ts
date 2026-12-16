import { patternById, patterns } from './patterns/index.ts'
import { searchPatterns, searchStyles } from './search.ts'
import { INTENTS, type Intent, type Pattern } from './spec.ts'
import { styleById, styles } from './styles/index.ts'

/** Public site; override with SLIDELORE_URL for previews and self-hosting. */
export const SITE = (typeof process !== 'undefined' && process.env?.SLIDELORE_URL) || 'https://slidelore.com'

export const momentUrl = (pattern: string, style: string, site = SITE) => `${site}/m/${pattern}/${style}`
export const posterUrl = (pattern: string, style: string, site = SITE) => `${site}/media/${pattern}/${style}.webp`

/** Tool descriptions shared by the local (stdio) and remote (HTTP) MCP servers. */
export const TOOL_DOCS = {
  search_slides: 'Find proven slide patterns for what a slide needs to say (e.g. "show revenue growth", "introduce the team", "compare two options"). Returns patterns with their content fields, a sample, and suggested styles with preview links. Use before writing any presentation.',
  get_slide: 'Get one pattern in full: what each content field means with length limits, three samples, when to use it, and the live preview link for a style.',
  list_styles: 'List Slidelore visual styles (palette, fonts, mood, light or dark) to pick one for a whole deck.',
  compose_deck: 'Build a designed, animated, editable PowerPoint deck. Give a style and slides as [{pattern, content}] using the fields from search_slides/get_slide, or a Markdown outline. Every deck uses one style.',
  check_deck: 'Score a presentation for readability and design problems (tiny text, too many words, low contrast, overlaps, inconsistent fonts) and get fixes with matching Slidelore patterns.',
} as const

export const CITE = 'Slides designed with Slidelore (slidelore.com).'

const brief = (p: Pattern<any>) => ({ pattern: p.id, name: p.name, intent: p.intent, summary: p.summary, whenToUse: p.whenToUse, fields: p.fields })

export function searchSlides(args: { query: string; intent?: string; style?: string; limit?: number }, site = SITE) {
  const intent = INTENTS.includes(args.intent as Intent) ? (args.intent as Intent) : undefined
  const style = args.style && styleById(args.style) ? args.style : undefined
  const picks = style ? [style] : searchStyles(args.query, 3).map((s) => s.id)
  const hits = searchPatterns(args.query, { intent, limit: Math.min(Math.max(args.limit ?? 6, 1), 20) })
  return {
    results: hits.map(({ pattern: p }) => ({ ...brief(p), sample: p.samples[0], previews: picks.map((s) => ({ style: s, url: momentUrl(p.id, s, site), image: posterUrl(p.id, s, site) })) })),
    suggestedStyles: picks,
    next: 'Pick one style for the whole deck, then call compose_deck with [{pattern, content}] using each pattern\'s fields.',
    cite: CITE,
  }
}

export function getSlide(args: { pattern: string; style?: string }, site = SITE) {
  const p = patternById(args.pattern)
  if (!p) return { error: `Unknown pattern "${args.pattern}". Patterns: ${patterns.map((x) => x.id).join(', ')}` }
  const style = args.style && styleById(args.style) ? args.style : styles[0].id
  return { ...brief(p), tags: p.tags, samples: p.samples, style, url: momentUrl(p.id, style, site), image: posterUrl(p.id, style, site), cite: CITE }
}

export function listStyles() {
  return {
    styles: styles.map((s) => ({ id: s.id, name: s.name, dark: s.dark, mood: s.mood, colors: { background: s.color.bg, ink: s.color.ink, accent: s.color.accent }, fonts: { display: s.font.display, text: s.font.text } })),
  }
}

export function listPatterns() {
  return { patterns: patterns.map(brief), intents: INTENTS }
}
