import { mix } from '../color.ts'
import { W, type Element, type Pattern } from '../spec.ts'
import { body, display, ellipse, header, hline, label, rect, step, strong } from './kit.ts'

export const problem: Pattern<{ kicker: string; statement: string; points: string[] }> = {
  id: 'problem',
  headline: 'statement',
  name: 'Problem',
  intent: 'story',
  summary: 'The pain stated bluntly, backed by three concrete symptoms.',
  whenToUse: 'Early in a pitch or proposal, before the solution. Make it specific enough that the room nods.',
  fields: { kicker: 'Label, usually "The problem"', statement: 'The pain in one sentence (≤ 14 words)', points: '3 symptoms or facts (≤ 12 words each)' },
  tags: ['problem', 'pain', 'challenge', 'why', 'pain points', 'status quo', 'issue', 'opportunity'],
  samples: [
    { kicker: 'The problem', statement: 'Families spend four hours a week deciding what to eat and buy.', points: ['The same twenty meals on repeat', 'A third of fresh food thrown away', 'Three apps for one shopping trip'] },
    { kicker: 'The puzzle', statement: 'Ships kept disappearing, and nobody could explain why.', points: ['No storms were reported', 'No wreckage was found', 'Radio calls stopped mid-sentence'] },
    { kicker: 'The challenge', statement: 'Our onboarding loses half of new customers in week one.', points: ['Setup takes forty minutes', 'Users never see the main feature', 'Support tickets peak on day two'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: 800, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('statement', 'statement', { x: m, y: m + 70, w: 1500, h: 470 }, c.statement, s, 110, {}, step(s, 0, 1)),
    ]
    c.points.slice(0, 3).forEach((p, i) => {
      const y = 690 + i * 100
      els.push(
        hline(`rule-${i + 1}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, i + 1, 0)),
        display(`index-${i + 1}`, 'index', { x: m, y: y + 22, w: 100, h: 60 }, String(i + 1).padStart(2, '0'), s, 40, { color: s.color.accentText, upper: false, lineHeight: 1.2, fit: { min: 30 } }, step(s, i + 1, 1)),
        body(`point-${i + 1}`, 'point', { x: m + 120, y: y + 24, w: W - 2 * m - 120, h: 60 }, p, s, 40, { color: s.color.ink }, step(s, i + 1, 2)),
      )
    })
    return els
  },
}

export const marketSize: Pattern<{ kicker: string; title: string; body: string; tam: { value: string; label: string }; sam: { value: string; label: string }; som: { value: string; label: string } }> = {
  id: 'market-size',
  name: 'Market size',
  intent: 'story',
  summary: 'Nested circles from the whole market down to the part you can win first.',
  whenToUse: 'Pitch decks and business cases (TAM, SAM, SOM), or any "whole, part, slice" explanation.',
  fields: { kicker: 'Label (1–3 words)', title: 'The opportunity (≤ 8 words)', body: 'How you sized it (≤ 25 words)', tam: 'value (≤ 7 chars) + label (≤ 4 words), the whole', sam: 'value + label, the part you serve', som: 'value + label, what you can win first' },
  tags: ['market size', 'tam sam som', 'opportunity', 'market', 'addressable market', 'nested', 'segments'],
  samples: [
    { kicker: 'Market', title: 'A $40B habit with no clear leader', body: 'US households spending online on groceries, narrowed to families who plan weekly meals.', tam: { value: '$1.1T', label: 'US grocery spend' }, sam: { value: '$40B', label: 'online, family households' }, som: { value: '$1.2B', label: 'our first five cities' } },
    { kicker: 'Water', title: 'Almost none of it is drinkable', body: 'Of all the water on Earth, only a tiny share is fresh, liquid and easy to reach.', tam: { value: '100%', label: 'all water on Earth' }, sam: { value: '3%', label: 'fresh water' }, som: { value: '0.5%', label: 'liquid and reachable' } },
    { kicker: 'Opportunity', title: 'Where the new product can win', body: 'Mid-size logistics firms in Europe with more than fifty vehicles and no routing software.', tam: { value: '€9B', label: 'EU logistics software' }, sam: { value: '€2B', label: 'mid-size fleets' }, som: { value: '€140M', label: 'reachable in 3 years' } },
  ],
  layout: (c, s) => {
    const m = s.margin
    const d = 780
    const cx = W - m - d
    const cy = (1080 - d) / 2
    const mid = mix(s.color.surface, s.color.ink, 0.12)
    const ring = (id: string, f: number, fill: string, n: number) => {
      const dd = d * f
      return ellipse(id, 'ring', { x: cx + (d - dd) / 2, y: cy + (d - dd) / 2, w: dd, h: dd }, { fill }, step(s, n, 0))
    }
    // Each label sits in its own band: top of the outer ring, top of the middle ring, centre of the core.
    const tag = (id: string, y: number, w: number, v: { value: string; label: string }, n: number, color: string, size = 56) => [
      display(`${id}-value`, 'value', { x: cx + (d - w) / 2, y, w, h: size * 1.15 }, v.value, s, size, { align: 'center', color, upper: false, lineHeight: 1.1, fit: { min: 36 } }, step(s, n, 1)),
      body(`${id}-label`, 'label', { x: cx + (d - w) / 2, y: y + size * 1.15, w, h: id === 'som' ? 64 : 32 }, v.label, s, 24, { align: 'center', color, lineHeight: 1.2, fit: { min: 20 } }, step(s, n, 2)),
    ]
    return [
      label('kicker', 'kicker', { x: m, y: 280, w: cx - m - 80, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: 340, w: cx - m - 80, h: 300 }, c.title, s, 84, {}, step(s, 0, 1)),
      body('body', 'body', { x: m, y: 670, w: cx - m - 100, h: 160 }, c.body, s, 32, {}, step(s, 0, 2)),
      ring('tam', 1, s.color.surface, 1),
      ring('sam', 0.64, mid, 2),
      ring('som', 0.34, s.color.accent, 3),
      ...tag('tam', cy + 26, d * 0.5, c.tam, 1, s.color.ink, 52),
      ...tag('sam', cy + d * 0.18 + 16, d * 0.5, c.sam, 2, s.color.ink, 46),
      ...tag('som', cy + d / 2 - 70, d * 0.28, c.som, 3, s.color.onAccent, 52),
    ]
  },
}

export const theAsk: Pattern<{ kicker: string; amount: string; goal: string; uses: { label: string; pct: number }[] }> = {
  id: 'the-ask',
  headline: 'goal',
  name: 'The ask',
  intent: 'story',
  summary: 'What you are asking for, what it unlocks, and where it goes.',
  whenToUse: 'End of a pitch or budget request. One clear number and a use-of-funds bar people can read in seconds.',
  fields: { kicker: 'Label, e.g. "The ask"', amount: 'The amount (≤ 7 chars)', goal: 'What it gets you to (≤ 14 words)', uses: '2–5 items: label (≤ 3 words) + pct (numbers summing to 100)' },
  tags: ['ask', 'funding', 'raise', 'investment', 'budget', 'use of funds', 'request', 'round'],
  samples: [
    { kicker: 'The ask', amount: '$6M', goal: 'Series A to reach $15M ARR in five cities by 2028.', uses: [{ label: 'Engineering', pct: 45 }, { label: 'Growth', pct: 30 }, { label: 'Operations', pct: 15 }, { label: 'Reserve', pct: 10 }] },
    { kicker: 'Class budget', amount: '$1,200', goal: 'A year of science kits so every student runs their own experiments.', uses: [{ label: 'Kits', pct: 60 }, { label: 'Microscopes', pct: 25 }, { label: 'Field trip', pct: 15 }] },
    { kicker: 'Request', amount: '3 hires', goal: 'Cut support response time below one hour by Q2.', uses: [{ label: 'Support', pct: 67 }, { label: 'Tooling', pct: 33 }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const uses = c.uses.slice(0, 5)
    const total = uses.reduce((a, u) => a + u.pct, 0) || 1
    const barY = 760
    const barW = W - 2 * m
    const shades = [s.color.accent, s.color.ink, s.color.muted, s.color.line, s.color.surface]
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: 800, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('amount', 'amount', { x: m - 10, y: 170, w: 1200, h: 340 }, c.amount, s, 320, { color: s.color.accentText, upper: false, lineHeight: 1, valign: 'bottom', fit: { min: 160 } }, step(s, 0, 1)),
      strong('goal', 'goal', { x: m, y: 540, w: 1400, h: 140 }, c.goal, s, 48, { weight: 400, lineHeight: 1.25 }, step(s, 1)),
    ]
    let x = m
    uses.forEach((u, i) => {
      const w = (barW * u.pct) / total
      const n = i + 1
      els.push(
        rect(`seg-${n}`, 'segment', { x, y: barY, w: w - 6, h: 56 }, { fill: shades[i] }, step(s, 2, i * 3)),
        strong(`use-${n}`, 'use', { x, y: barY + 84, w: Math.max(w - 12, 140), h: 44 }, u.label, s, 30, {}, step(s, 2, i * 3 + 1)),
        body(`pct-${n}`, 'pct', { x, y: barY + 132, w: Math.max(w - 12, 140), h: 44 }, `${u.pct}%`, s, 28, {}, step(s, 2, i * 3 + 2)),
      )
      x += w
    })
    return els
  },
}
