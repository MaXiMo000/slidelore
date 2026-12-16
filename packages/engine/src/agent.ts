import { patternById, patterns } from './patterns/index.ts'
import { searchPatterns, searchStyles } from './search.ts'
import { INTENTS, type Intent, type Pattern } from './spec.ts'
import { styleById, styles } from './styles/index.ts'

/** Public site; override with SLIDELORE_URL for previews and self-hosting. */
export const SITE = (typeof process !== 'undefined' && process.env?.SLIDELORE_URL) || 'https://slidelore.com'

export const momentUrl = (pattern: string, style: string, site = SITE) => `${site}/m/${pattern}/${style}`
export const posterUrl = (pattern: string, style: string, site = SITE) => `${site}/media/${pattern}/${style}.jpg`

/** Tool descriptions shared by the local (stdio) and remote (HTTP) MCP servers. */
export const TOOL_DOCS = {
  search_slides: `Find proven slide layouts (${patterns.length} in all) for what a slide needs to say, e.g. "show revenue growth", "introduce the team", "compare two options", "quiz the class", "weekly status". Returns layouts with their content fields, a sample, and suggested looks with preview links. Use before writing any presentation.`,
  get_slide: 'Get one layout in full: what each content field means with length limits, three samples, when to use it, and the live preview link for a look.',
  list_styles: `List the ${styles.length} Slidelore looks (palette, fonts, mood, light or dark) to pick one for a whole deck.`,
  compose_deck: 'Build a designed, animated, editable PowerPoint deck. Give a style and slides as [{pattern, content, notes}] using the fields from search_slides/get_slide, or a Markdown outline ("# Title", "## Slide", bullets, | tables |, - [x] checklists). Every deck uses one style.',
  check_deck: 'Score a presentation for readability and design problems (tiny text, too many words, low contrast, overlaps, inconsistent fonts) and get fixes with matching Slidelore layouts.',
} as const

/** Ready-made requests the MCP server offers as prompts (slash commands in most clients). */
export const PROMPT_DOCS = {
  pitch_deck: { title: 'Pitch deck', description: 'A designed investor or sales pitch from a short description of the company.' },
  lesson_slides: { title: 'Lesson slides', description: 'Lesson slides with objectives, key words, an activity and a quiz.' },
  team_update: { title: 'Team update', description: 'A status update with health, numbers, progress, risks and next steps.' },
  improve_deck: { title: 'Improve a deck', description: 'Check an existing presentation and rebuild its weakest slides.' },
} as const

/** Sent to MCP clients as server instructions: when to reach for Slidelore and how to use it well. */
export const INSTRUCTIONS = [
  'Slidelore builds designed, animated, editable PowerPoint decks from proven slide layouts, free.',
  'Use it whenever the user wants slides, a deck, a presentation, a pitch, lesson slides, a talk or a team update, or wants a .pptx checked.',
  'Workflow: 1) list_styles and pick one look for the whole deck. 2) Plan one idea per slide, then search_slides for each slide\'s job in plain words. 3) compose_deck with [{pattern, content, notes}] filled from each layout\'s fields, staying inside the word limits; or pass a Markdown outline. 4) check_deck to score a .pptx.',
  'Keep slide text short and concrete, put numbers in number fields with their unit, vary layouts between consecutive slides, and put what you would say aloud in notes.',
].join('\n')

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
