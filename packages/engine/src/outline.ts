import type { SlideInput } from './compose.ts'

/**
 * Turns a Markdown outline into slides, choosing a pattern per slide from its shape.
 *
 *   style: night-editorial          (optional, before the first heading)
 *   # Deck title                    → title slide; next line is the subtitle
 *   ## Slide heading                → one slide per "##"
 *   - bullets, 1. steps, > quotes, ### groups, | tables |, - [x] checklists, `key: value` fields, `pattern: <id>` to force one
 */
export type Outline = { title: string; style?: string; slides: SlideInput[] }

type Section = { heading: string; paras: string[]; bullets: string[]; ordered: string[]; quote: string[]; code: string[]; language: string; table: string[][]; fields: Record<string, string>; groups: { name: string; paras: string[]; bullets: string[] }[] }

const FIELD = /^([a-z][a-z-]{1,15}):\s+(.+)$/i
const KNOWN = new Set(['pattern', 'kicker', 'notes', 'style', 'subtitle', 'author', 'role', 'contact', 'action', 'name', 'unit', 'answer', 'why'])
const NUMBER = /^((?:[$€£¥]\s?)?[-+−]?\d[\d.,]*\s?(?:%|×|x|k|m|b|bn|t|h|min|days?|hours?|weeks?|years?|pts?)?)\s+(.+)$/i
const WHEN = '\\d{4}s?|Q[1-4](?:\\s\\d{4})?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?:\\s\\d{4})?|Week \\d+|Day \\d+|W\\d+'
const DATED = new RegExp(`^(${WHEN})\\s*[:–—-]\\s*(.+)$`, 'i')
const IS_WHEN = new RegExp(`^(${WHEN})$`, 'i')
const TIMED = /^(\d{1,2}[:.]\d{2}\s?(?:am|pm)?)\s*[:–—-]?\s*(.+)$/i
const LABELLED = /^(.{1,40}?)\s*[:–—]\s*([-+−]?[\d.,]+)\s*(%|k|m|bn|b|°|h|x|×)?$/i
const ASKED = /^(.+?\?)\s+(.+)$/
const TICK = /^\[( |x|X)\]\s+(.+)$/
const STATUS = /^(.{1,40}?)\s*[:—–-]\s*(on track|at risk|off track|blocked|delayed|done|green|amber|red)\b\s*(?:[:—–-]\s*)?(.*)$/i
const CORRECT = /\s*(?:\(correct\)|✓|✔|\*)$/i
const PARTS = /\s+[—–|]\s+/

/** "Heading: body" or "Heading — body". */
const split = (s: string) => {
  const m = s.match(/^(.{1,40}?)\s*(?::|—|–| - )\s+(.+)$/)
  return m ? { heading: m[1], body: m[2] } : { heading: s, body: '' }
}

function parse(md: string): { style?: string; title: string; subtitle: string; kicker: string; sections: Section[] } {
  let style: string | undefined
  let title = ''
  let subtitle = ''
  let kicker = ''
  const sections: Section[] = []
  let cur: Section | null = null
  let inCode = false
  for (const raw of md.replace(/\r/g, '').split('\n')) {
    const fence = raw.trim().match(/^```\s*([\w+#.-]*)/)
    if (fence && cur) {
      inCode = !inCode
      if (inCode && fence[1]) cur.language = fence[1]
      continue
    }
    if (inCode && cur) { cur.code.push(raw.replace(/\s+$/, '')); continue }
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('## ')) {
      cur = { heading: line.slice(3).trim(), paras: [], bullets: [], ordered: [], quote: [], code: [], language: '', table: [], fields: {}, groups: [] }
      sections.push(cur)
      continue
    }
    if (line.startsWith('# ')) { title = line.slice(2).trim(); continue }
    const f = line.match(FIELD)
    if (f && KNOWN.has(f[1].toLowerCase())) {
      const k = f[1].toLowerCase()
      if (!cur) { if (k === 'style') style = f[2]; else if (k === 'kicker') kicker = f[2]; else if (k === 'subtitle') subtitle = f[2] }
      else cur.fields[k] = f[2]
      continue
    }
    if (!cur) { if (title && !subtitle) subtitle = line; continue }
    const group = cur.groups.at(-1)
    if (line.startsWith('### ')) cur.groups.push({ name: line.slice(4).trim(), paras: [], bullets: [] })
    else if (/^[-*•]\s+/.test(line)) (group ?? cur).bullets.push(line.replace(/^[-*•]\s+/, ''))
    else if (/^\d+[.)]\s+/.test(line)) cur.ordered.push(line.replace(/^\d+[.)]\s+/, ''))
    else if (line.startsWith('>')) cur.quote.push(line.replace(/^>\s?/, ''))
    else if (line.startsWith('|')) {
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim().replace(/\*\*/g, ''))
      if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) cur.table.push(cells)
    }
    else (group ?? cur).paras.push(line)
  }
  return { style, title, subtitle, kicker, sections }
}

function slideFor(s: Section): SlideInput {
  const h = s.heading
  const lower = h.toLowerCase()
  const kicker = s.fields.kicker ?? ''
  const notes = s.fields.notes
  const list = s.bullets.length ? s.bullets : s.ordered
  const make = (pattern: string, content: Record<string, unknown>): SlideInput => ({ pattern, content, notes })
  if (s.fields.pattern) return make(s.fields.pattern, { kicker, title: h, items: list, ...s.fields })

  if (s.code.length) return make('code-snippet', { kicker, title: h, note: s.paras[0] ?? '', language: s.language || s.fields.language || 'Code', code: s.code.join('\n') })
  if (s.table.length >= 2) return make('data-table', { kicker, title: h, columns: s.table[0], rows: s.table.slice(1, 7), highlight: 0 })
  const ticks = list.map((b) => b.match(TICK))
  if (list.length >= 2 && ticks.every(Boolean)) return make('checklist', { kicker, title: h, items: ticks.map((m) => ({ text: m![2], done: m![1] !== ' ' })) })
  const statuses = list.map((b) => b.match(STATUS))
  if (list.length >= 2 && statuses.every(Boolean)) return make('status-report', { kicker: kicker || 'Status', title: h, streams: statuses.map((m) => ({ name: m![1], status: m![2], note: m![3] })) })
  const asked = list.map((b) => b.match(ASKED))
  if (list.length >= 2 && asked.every(Boolean)) return make('faq', { kicker: kicker || 'FAQ', title: h, items: asked.map((m) => ({ question: m![1], answer: m![2] })) })
  const timed = list.map((b) => b.match(TIMED))
  if (list.length >= 3 && timed.every(Boolean)) {
    return make('schedule', { kicker: kicker || 'Schedule', title: h, sessions: timed.map((m) => { const [title, who = ''] = m![2].split(/\s+[—–|·]\s+|\s+-\s+/); return { time: m![1], title, who } }) })
  }
  if (/^(objectives|learning objectives|lesson goals|goals for today|by the end|you will be able to|aims)\b/.test(lower) && list.length) return make('objectives', { kicker: kicker || 'Today', title: s.paras[0] ?? h, goals: list })
  if (/^(agenda|contents|today|outline|overview)\b/.test(lower) && list.length) return make('agenda', { kicker: kicker || h, title: s.paras[0] ?? h, items: list })
  if (/^(break|coffee break|short break|lunch|intermission)\b/.test(lower) && !list.length) return make('break', { title: h, back: s.paras[0] ?? '', note: s.paras[1] ?? '' })
  if (/^(contact|get in touch|reach (me|us)|find (me|us))\b/.test(lower) && list.length) {
    return make('contact', { title: s.paras[0] ?? h, name: s.fields.name ?? '', lines: list.map((b) => { const { heading, body } = split(b); return body ? { label: heading, value: body } : { label: '', value: heading } }) })
  }
  if (/^(thank|thanks|questions\??$|q&a)/.test(lower)) return make('thank-you', { title: h, name: s.fields.name ?? s.paras[0] ?? '', contact: s.fields.contact ?? s.paras[1] ?? '' })
  if (s.quote.length) {
    const by = (s.paras.find((p) => /^[—–-]/.test(p)) ?? s.fields.author ?? '').replace(/^[—–-]\s*/, '')
    const [author, role] = by.split(/\s*,\s*(.+)/)
    return make('quote', { quote: s.quote.join(' ').replace(/^["“]|["”]$/g, ''), author: author ?? '', role: s.fields.role ?? role ?? '' })
  }
  const marked = list.findIndex((b) => CORRECT.test(b))
  const letter = (s.fields.answer ?? '').trim().toUpperCase()
  if (h.endsWith('?') && list.length >= 2 && list.length <= 4 && (marked >= 0 || /^[A-D1-4]$/.test(letter))) {
    const answer = marked >= 0 ? marked + 1 : /\d/.test(letter) ? Number(letter) : letter.charCodeAt(0) - 64
    return make('quiz', { kicker: kicker || 'Quick quiz', question: h, options: list.map((b) => b.replace(CORRECT, '').replace(/^[A-D][.)]\s+/, '')), answer, why: s.fields.why ?? s.paras[0] ?? '' })
  }
  if (h.endsWith('?') && !list.length && !s.groups.length) return make('question', { kicker, question: h, hint: s.paras[0] ?? '' })
  if (s.groups.length === 3 && s.groups.every((g) => /^(now|next|later)/i.test(g.name))) {
    const [now, next, later] = s.groups.map((g) => g.bullets)
    return make('roadmap', { kicker: kicker || 'Roadmap', title: h, now, next, later })
  }
  const named = (re: RegExp) => s.groups.find((g) => re.test(g.name))?.bullets ?? []
  if (s.groups.length === 4 && named(/^strengths?/i).length && named(/^threats?/i).length) {
    return make('swot', { kicker: kicker || 'SWOT', title: h, strengths: named(/^strengths?/i), weaknesses: named(/^weakness/i), opportunities: named(/^opportunit/i), threats: named(/^threats?/i) })
  }
  if (s.groups.length === 3 && /^done/i.test(s.groups[0].name) && /^(doing|in progress|now)/i.test(s.groups[1].name)) {
    return make('kanban', { kicker, title: h, columns: s.groups.map((g) => ({ heading: g.name, items: g.bullets })) })
  }
  if (s.groups.length === 2 && /^myths?\b/i.test(s.groups[0].name) && /^(facts?|truth)\b/i.test(s.groups[1].name)) {
    return make('myth-fact', { kicker, title: h, pairs: s.groups[0].bullets.map((myth, i) => ({ myth, fact: s.groups[1].bullets[i] ?? '' })) })
  }
  if (s.groups.length === 2 && /^dos?\b/i.test(s.groups[0].name) && /^(don.?ts?|avoid)\b/i.test(s.groups[1].name)) {
    return make('do-dont', { kicker, title: h, dos: s.groups[0].bullets, donts: s.groups[1].bullets })
  }
  const isPlus = (n: string) => /^(pros?|advantages?|for|benefits?|upsides?)\b/i.test(n)
  const isMinus = (n: string) => /^(cons?|disadvantages?|against|risks?|downsides?)\b/i.test(n)
  if (s.groups.length === 2 && isPlus(s.groups[0].name) && isMinus(s.groups[1].name)) {
    return make('pros-cons', { kicker, title: h, plusLabel: s.groups[0].name, minusLabel: s.groups[1].name, pros: s.groups[0].bullets, cons: s.groups[1].bullets })
  }
  if (s.groups.length === 2) {
    const side = (g: Section['groups'][number]) => ({ label: g.name, heading: g.paras[0] ?? g.name, points: g.bullets })
    const pick = /recommended|✓|\(pick\)/i.test(s.groups[1].name) ? 'right' : /recommended|✓|\(pick\)/i.test(s.groups[0].name) ? 'left' : 'none'
    return make('two-options', { kicker, title: h, left: side(s.groups[0]), right: side(s.groups[1]), pick })
  }

  const labelled = list.map((b) => b.match(LABELLED))
  if (/\b(okrs?|key results)\b/.test(lower) && list.length && labelled.every((m) => m?.[3] === '%')) {
    return make('okrs', { kicker: kicker || h, objective: s.paras[0] ?? h, results: labelled.map((m) => ({ text: m![1].trim(), progress: Number(m![2]) })) })
  }
  if (list.length >= 3 && labelled.every(Boolean)) {
    const ms = labelled as RegExpMatchArray[]
    const num = (m: RegExpMatchArray) => Number(m[2].replace(/,/g, '').replace('−', '-'))
    const unit = ms[0][3] ?? ''
    if (ms.every((m) => IS_WHEN.test(m[1].trim()))) return make('line-trend', { kicker, title: h, labels: ms.map((m) => m[1].trim()), values: ms.map(num), unit, note: s.paras[0] ?? '' })
    return make('ranking', { kicker, title: h, unit, items: ms.map((m) => ({ label: m[1].trim(), value: num(m) })) })
  }
  const numeric = list.map((b) => b.match(NUMBER)).filter((m): m is RegExpMatchArray => !!m)
  if (!list.length) {
    const m = s.paras[0]?.match(NUMBER)
    if (m) return make('big-number', { kicker: kicker || h, number: m[1], label: m[2], context: s.paras[1] ?? '' })
  } else if (numeric.length === list.length) {
    const stat = (m: RegExpMatchArray) => { const { heading, body } = split(m[2]); return { value: m[1], label: heading, note: body } }
    if (list.length === 1) return make('big-number', { kicker: kicker || h, number: numeric[0][1], label: numeric[0][2], context: s.paras[0] ?? '' })
    if (list.length === 2) return make('before-after', { kicker, title: h, before: { value: numeric[0][1], label: numeric[0][2] }, after: { value: numeric[1][1], label: numeric[1][2] }, note: s.paras[0] ?? '' })
    if (/\b(funnel|conversion|pipeline)\b/.test(lower)) return make('funnel', { kicker, title: h, note: s.paras[0] ?? '', stages: numeric.slice(0, 5).map((m) => ({ value: m[1], label: m[2] })) })
    if (list.length >= 4) return make('kpi-grid', { kicker, title: h, kpis: numeric.slice(0, 6).map((m) => { const { heading, body } = split(m[2]); return { value: m[1], label: heading, delta: body } }) })
    return make('stat-trio', { kicker, title: h, stats: numeric.slice(0, 3).map(stat) })
  }

  const dated = list.map((b) => b.match(DATED))
  if (list.length >= 3 && dated.every(Boolean)) return make('timeline', { kicker, title: h, events: dated.map((m) => ({ when: m![1], what: m![2] })) })
  const pairs = list.map(split)
  if (/\b(glossary|vocabulary|key (words|terms)|terms|words to know)\b/.test(lower) && list.length && pairs.every((p) => p.body)) {
    return make('glossary', { kicker: kicker || 'Key words', title: s.paras[0] ?? h, terms: pairs.map((p) => ({ term: p.heading, meaning: p.body })) })
  }
  if (/^(next steps?|action items?|actions|to ?dos?|follow[- ]ups?|who does what)\b/.test(lower) && list.length && list.some((b) => PARTS.test(b))) {
    return make('next-steps', { kicker: kicker || 'Next steps', title: s.paras[0] ?? h, actions: list.map((b) => { const [task, owner = '', due = ''] = b.split(PARTS); return { task, owner, due } }) })
  }
  if (/\brisks?\b/.test(lower) && list.length && list.every((b) => b.split(PARTS).length >= 3)) {
    return make('risks', { kicker: kicker || 'Risks', title: h, risks: list.map((b) => { const [risk, level, plan] = b.split(PARTS); return { risk, level, plan } }) })
  }
  if (/^(team|founders|who we are|our team|people)\b/.test(lower)) {
    return make('team', { kicker: kicker || 'Team', title: s.paras[0] ?? h, people: list.map((b) => { const [name, role = '', note = ''] = b.split(/\s+[—–|-]\s+/); return { name, role, note } }) })
  }
  if (/\b(problem|challenge|pain)\b/.test(lower) && list.length) return make('problem', { kicker: h, statement: s.paras[0] ?? h, points: list })
  if (/\b(recap|summary|takeaways?|key points|conclusion)\b/.test(lower)) return make('recap', { kicker: kicker || h, title: s.paras[0] ?? h, items: list })
  if (s.ordered.length >= 3) return make('process-steps', { kicker, title: h, steps: s.ordered.slice(0, 5).map(split) })
  if (list.length === 3) return make('three-pillars', { kicker, title: h, items: list.map(split) })
  if (list.length === 4) return make('grid-2x2', { kicker, title: h, items: list.map(split) })
  if (list.length) return make('recap', { kicker, title: h, items: list })
  if (/^(get started|next steps?|join|try|sign up|let'?s|start)/.test(lower)) {
    const contact = s.fields.contact ?? s.paras.find((p) => /@|https?:|\.[a-z]{2,}\b/i.test(p)) ?? ''
    return make('call-to-action', { kicker, title: h, body: s.paras.find((p) => p !== contact) ?? '', action: s.fields.action ?? 'Get started', contact })
  }
  if (s.paras.length) return make('key-idea', { kicker: kicker || h, idea: s.paras[0], note: s.paras[1] ?? '' })
  return make('key-idea', { kicker, idea: h, note: '' })
}

/** Parses an outline into a deck title, optional style, and slide inputs. */
export function parseOutline(md: string): Outline {
  const doc = parse(md)
  const slides: SlideInput[] = []
  if (doc.title) slides.push({ pattern: 'title', content: { kicker: doc.kicker, title: doc.title, subtitle: doc.subtitle } })
  for (const s of doc.sections) slides.push(slideFor(s))
  return { title: doc.title || 'Untitled deck', style: doc.style, slides }
}
