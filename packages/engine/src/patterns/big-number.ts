import { W, type Pattern } from '../spec.ts'
import { body, display, label, step } from './kit.ts'

type Content = { kicker: string; number: string; label: string; context: string }

export const bigNumber: Pattern<Content> = {
  id: 'big-number',
  name: 'Big number',
  intent: 'numbers',
  summary: 'One number, huge, with what it means and why it matters.',
  whenToUse: 'When a single metric carries the whole point: traction, a result, a surprising fact. Use it once or twice per deck so it keeps its punch.',
  samples: [
    { kicker: 'Traction', number: '3.4×', label: 'revenue growth in twelve months', context: 'From $1.2M to $4.1M ARR with the same sales team of four.' },
    { kicker: 'Did you know', number: '71%', label: 'of Earth is covered by ocean', context: 'Yet more than 80% of the ocean floor has never been mapped in detail.' },
    { kicker: 'Q3 results', number: '98.7%', label: 'on-time delivery', context: 'Up from 91.2% after the new routing system went live in July.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('number', 'number', { x: m - 12, y: 210, w: 1500, h: 400 }, c.number, s, 380, { color: s.color.accent, lineHeight: 1, valign: 'bottom' }, step(s, 0, 1)),
      body('label', 'label', { x: m, y: 640, w: 1400, h: 80 }, c.label, s, 60, { color: s.color.ink, weight: 600, lineHeight: 1.15 }, step(s, 1)),
      body('context', 'context', { x: m, y: 770, w: 1050, h: 150 }, c.context, s, 36, {}, step(s, 2)),
    ]
  },
}
