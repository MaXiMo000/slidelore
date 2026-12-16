import { contrast, mix } from './color.ts'
import type { Deck, DeckElement, DeckSlide } from './pptx-read.ts'
import type { Box } from './spec.ts'

export type Severity = 'error' | 'warning' | 'tip'
export type Finding = { slide?: number; rule: string; severity: Severity; message: string; fix: string; patterns?: string[] }
export type Report = { score: number; grade: 'A' | 'B' | 'C' | 'D' | 'E'; slides: number; words: number; minutes: number; fonts: string[]; findings: Finding[] }

const WEIGHT: Record<Severity, number> = { error: 8, warning: 3, tip: 1 }
const words = (s: string) => s.split(/\s+/).filter(Boolean).length
const clip = (s: string, n = 48) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, '')}…` : s)
const area = (b: Box) => b.w * b.h
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
const contains = (o: DeckElement, x: number, y: number) => {
  const b = o.box
  if (o.geom === 'ellipse') return ((x - b.x - b.w / 2) / (b.w / 2)) ** 2 + ((y - b.y - b.h / 2) / (b.h / 2)) ** 2 <= 1
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h
}
const reading = (e: DeckElement) => e.runs.some((r) => /[\p{L}\p{N}]/u.test(r.text)) // false for decorative glyphs
// Code is read differently from prose, so it is left out of word counts and the small-text rule.
const isCode = (r: { font: string }) => /mono|code|consolas|courier|menlo/i.test(r.font)

/** Colour behind an element: its own fill, else the last filled shape under its centre, else the slide. */
function backdrop(slide: DeckSlide, el: DeckElement): string {
  if (el.fill) return el.fill
  const cx = el.box.x + el.box.w / 2
  const cy = el.box.y + el.box.h / 2
  let bg = slide.bg
  for (const o of slide.elements) {
    if (o === el) break
    if (o.fill && o.kind === 'shape' && contains(o, cx, cy)) bg = o.fillOpacity !== undefined && o.fillOpacity < 1 ? mix(bg, o.fill, o.fillOpacity) : o.fill
  }
  return bg
}

function slideFindings(slide: DeckSlide, deck: Deck): Finding[] {
  const out: Finding[] = []
  const n = slide.index
  const add = (rule: string, severity: Severity, message: string, fix: string, patterns?: string[]) => out.push({ slide: n, rule, severity, message, fix, patterns })
  const texts = slide.elements.filter((e) => e.runs.length)
  const allText = texts.flatMap((e) => e.runs.filter((r) => !isCode(r)).map((r) => r.text)).join(' ')
  const count = words(allText)

  if (!slide.elements.some((e) => e.runs.length || e.kind === 'picture' || e.kind === 'chart' || e.kind === 'table')) add('empty', 'warning', 'Slide is empty', 'Remove it or add the point this pause is for (a section break works well).', ['section-break'])

  // Short labels and captions may be small; sentences the audience must read may not.
  const runs = texts.flatMap((e) => e.runs)
  const smallest = Math.min(...runs.map((r) => r.size), Infinity)
  const smallWords = texts.reduce((n, e) => {
    const text = e.runs.filter((r) => r.size < 16 && !isCode(r)).map((r) => r.text).join(' ')
    return words(text) >= 4 ? n + words(text) : n
  }, 0)
  if (smallest < 10) add('tiny-text', 'error', `Text as small as ${smallest} pt cannot be read from the back of a room`, 'Use 18 pt or larger, and move details to speaker notes or a handout.')
  else if (smallWords > 8) add('tiny-text', 'warning', `${smallWords} words are set below 16 pt, hard to read when projected`, 'Use 16 pt or larger (18 pt+ is better) for anything the audience must read; keep small type for short labels.')

  if (count > 100) add('wordy', 'error', `${count} words on one slide; people will read instead of listen`, 'Split it, or keep one line per idea and say the rest out loud.', ['grid-2x2', 'three-pillars', 'recap'])
  else if (count > 60) add('wordy', 'warning', `${count} words is a lot for one slide`, 'Cut to the key phrases, group them, or reveal them one at a time.', ['three-pillars', 'grid-2x2', 'process-steps'])

  for (const e of texts) {
    const bg = backdrop(slide, e)
    for (const r of e.runs) {
      if (!/[\p{L}\p{N}]/u.test(r.text)) continue // decorative glyphs such as a giant “ or ? are not reading text
      const large = r.size >= 24 || (r.size >= 18.66 && r.bold)
      const ratio = contrast(r.color, bg)
      if (ratio < (large ? 3 : 4.5)) {
        add('contrast', ratio < 2.5 ? 'error' : 'warning', `"${clip(r.text)}" has low contrast (${ratio.toFixed(1)}:1)`, `Darken or lighten the text until it reaches ${large ? '3' : '4.5'}:1 against its background.`)
        break
      }
    }
  }

  for (const e of slide.elements) {
    const b = e.box
    if (b.x < -2 || b.y < -2 || b.x + b.w > deck.width + 2 || b.y + b.h > deck.height + 2) add('off-slide', 'warning', `"${e.name || e.kind}" runs off the edge of the slide`, 'Move it fully inside the slide or crop it on purpose.')
  }

  const body = texts.filter(reading)
  for (let i = 0; i < body.length; i++) for (let j = i + 1; j < body.length; j++) {
    const a = body[i].box
    const b = body[j].box
    if (overlap(a, b) > 0.2 * Math.min(area(a), area(b))) add('overlap', 'warning', `Text boxes "${body[i].name}" and "${body[j].name}" overlap`, 'Give each block its own space so nothing collides when text wraps.')
  }

  // Big display type is often nudged left on purpose (optical alignment), so compare body-size text only.
  const lefts = texts.filter((e) => Math.max(...e.runs.map((r) => r.size)) < 40).map((e) => Math.round(e.box.x)).sort((a, b) => a - b)
  for (let i = 1; i < lefts.length; i++) {
    const d = lefts[i] - lefts[i - 1]
    if (d >= 3 && d <= 16) { add('near-alignment', 'tip', `Two text blocks are almost aligned (${d}px apart at 1920 wide)`, 'Snap their left edges together; near misses look accidental.'); break }
  }
  return out
}

/** Scores a deck and lists what to fix, most serious first. */
export function checkDeck(deck: Deck): Report {
  const findings = deck.slides.flatMap((s) => slideFindings(s, deck))
  const runs = deck.slides.flatMap((s) => s.elements.flatMap((e) => e.runs))
  const fonts = [...new Set(runs.map((r) => r.font))]
  const total = words(runs.map((r) => r.text).join(' '))
  if (fonts.length > 3) findings.push({ rule: 'fonts', severity: 'warning', message: `${fonts.length} different fonts (${fonts.slice(0, 5).join(', ')}${fonts.length > 5 ? '…' : ''})`, fix: 'Use one display font and one text font across the whole deck.' })
  const colors = new Set(runs.map((r) => r.color))
  if (colors.size > 6) findings.push({ rule: 'colors', severity: 'tip', message: `${colors.size} different text colours`, fix: 'Limit text to ink, a softer grey and one accent.' })
  const titles = deck.slides.map((s) => s.elements.find((e) => e.placeholder === 'title')).filter((e): e is DeckElement => !!e)
  if (titles.length > 2) {
    const spread = (k: 'x' | 'y') => Math.max(...titles.map((t) => t.box[k])) - Math.min(...titles.map((t) => t.box[k]))
    if (spread('x') > 24 || spread('y') > 24) findings.push({ rule: 'title-jump', severity: 'tip', message: 'Slide titles move around from slide to slide', fix: 'Keep titles in the same place so the eye knows where to look.' })
  }
  if (!deck.slides.length) findings.push({ rule: 'empty-deck', severity: 'error', message: 'The file has no slides', fix: 'Export the deck again and re-upload it.' })

  const order: Record<Severity, number> = { error: 0, warning: 1, tip: 2 }
  findings.sort((a, b) => order[a.severity] - order[b.severity] || (a.slide ?? 0) - (b.slide ?? 0))
  const penalty = findings.reduce((a, f) => a + WEIGHT[f.severity], 0)
  const score = deck.slides.length ? Math.round(100 * Math.exp(-penalty / (10 + 3 * deck.slides.length))) : 0
  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 65 ? 'C' : score >= 50 ? 'D' : 'E'
  return { score, grade, slides: deck.slides.length, words: total, minutes: Math.max(1, Math.round(deck.slides.length * 1.2)), fonts, findings }
}
