import { patterns } from './patterns/index.ts'
import { styles } from './styles/index.ts'
import type { Intent, Pattern, Style } from './spec.ts'

// Everyday words mapped to the words patterns and styles use.
const SYNONYMS: Record<string, string[]> = {
  kpi: ['metric', 'number', 'stat'], metrics: ['metric', 'number', 'stat'], numbers: ['number', 'stat'], data: ['chart', 'number'],
  revenue: ['growth', 'chart', 'traction'], users: ['growth', 'traction'], growth: ['chart', 'traction'], graph: ['chart'], percent: ['percentage', 'share'],
  vs: ['comparison', 'versus'], compare: ['comparison', 'versus'], competitors: ['competition', 'comparison'], alternatives: ['comparison'],
  steps: ['process', 'how'], workflow: ['process'], history: ['timeline', 'milestones'], plan: ['roadmap', 'agenda'], future: ['roadmap'],
  intro: ['opening', 'title', 'cover'], start: ['opening', 'title'], end: ['closing', 'thank'], finish: ['closing'], contact: ['closing', 'cta'],
  founders: ['team'], about: ['team'], testimonial: ['quote'], review: ['quote', 'recap'], summary: ['recap'], takeaway: ['recap', 'idea'],
  price: ['pricing'], cost: ['pricing'], fundraising: ['ask', 'funding'], investors: ['pitch', 'ask', 'traction'], pitch: ['problem', 'market', 'ask', 'traction'],
  lesson: ['teaching', 'question', 'recap', 'idea'], class: ['teaching'], students: ['teaching'], quiz: ['question'],
  questions: ['faq', 'question'], glossary: ['definition'], term: ['definition'], code: ['snippet', 'developer'], api: ['code', 'developer'],
  timetable: ['schedule'], itinerary: ['schedule'], prioritize: ['matrix', 'quadrant'], priorities: ['matrix', 'roadmap'], overlap: ['venn'],
  hierarchy: ['pyramid'], layers: ['pyramid'], loop: ['cycle'], flywheel: ['cycle'], dashboard: ['kpi', 'metrics'], leaderboard: ['ranking'],
  top: ['ranking'], trend: ['line', 'chart'], drop: ['funnel'], reviews: ['testimonials', 'quote'], tradeoffs: ['pros', 'cons'],
  // style moods
  dark: ['dark'], light: ['light'], minimal: ['minimal', 'clean'], fun: ['playful'], serious: ['formal', 'serious'], tech: ['technical', 'developer'], luxury: ['premium', 'elegant'],
}

const tokens = (s: string) => s.toLowerCase().replace(/[^a-z0-9%×&\s-]/g, ' ').split(/[\s-]+/).filter((t) => t.length > 1)

function expand(query: string): string[] {
  const out = new Set<string>()
  for (const t of tokens(query)) {
    out.add(t)
    if (t.endsWith('s')) out.add(t.slice(0, -1))
    for (const s of SYNONYMS[t] ?? []) out.add(s)
  }
  return [...out]
}

function score(fields: [string, number][], terms: string[]): number {
  let total = 0
  for (const [text, weight] of fields) {
    const words = new Set(tokens(text))
    for (const t of terms) if (words.has(t)) total += weight
      else if (text.toLowerCase().includes(t) && t.length > 3) total += weight / 3
  }
  return total
}

export type PatternHit = { pattern: Pattern<any>; score: number }

/** Ranks patterns for a plain-language need like "show revenue growth" or "introduce the team". */
export function searchPatterns(query: string, opts: { intent?: Intent; limit?: number } = {}): PatternHit[] {
  const terms = expand(query)
  const hits = patterns
    .filter((p) => !opts.intent || p.intent === opts.intent)
    .map((p) => ({ pattern: p, score: score([[p.name, 5], [p.tags.join(' '), 4], [p.intent, 3], [p.summary, 2], [p.whenToUse, 1]], terms) }))
  const ranked = terms.length ? hits.filter((h) => h.score > 0).sort((a, b) => b.score - a.score) : hits
  return ranked.slice(0, opts.limit ?? 8)
}

/** Ranks styles by mood words in the query; ties keep the library order. */
export function searchStyles(query: string, limit = 3): Style[] {
  const terms = expand(query)
  const ranked = styles
    .map((s, i) => ({ s, i, score: score([[s.name, 4], [s.mood.join(' '), 3], [s.dark ? 'dark' : 'light', 2]], terms) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
  return ranked.slice(0, limit).map((r) => r.s)
}
