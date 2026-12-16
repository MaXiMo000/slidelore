import { W, type Element, type Pattern } from '../spec.ts'
import { body, display, label, step } from './kit.ts'

type Item = { heading: string; body: string }
type Content = { kicker: string; title: string; items: [Item, Item, Item] }

export const threePillars: Pattern<Content> = {
  id: 'three-pillars',
  name: 'Three pillars',
  intent: 'structure',
  summary: 'A headline and three parallel ideas, revealed one at a time.',
  whenToUse: 'Steps of a process, values, reasons, or features that carry equal weight. Three is memorable; four or more belongs in a grid.',
  samples: [
    {
      kicker: 'How it works', title: 'Three steps from idea to launch',
      items: [
        { heading: 'Sketch', body: 'Draw the screens you imagine on paper or a whiteboard.' },
        { heading: 'Shape', body: 'Turn them into a clickable prototype in an afternoon.' },
        { heading: 'Ship', body: 'Test with five real users, fix what trips them, launch.' },
      ],
    },
    {
      kicker: 'Our values', title: 'What we will not compromise on',
      items: [
        { heading: 'Honesty', body: 'We say what we know and admit what we do not.' },
        { heading: 'Craft', body: 'Small details are where trust is won or lost.' },
        { heading: 'Care', body: 'Every decision starts with the people it affects.' },
      ],
    },
    {
      kicker: 'Photosynthesis', title: 'How a leaf turns light into food',
      items: [
        { heading: 'Capture', body: 'Chlorophyll absorbs red and blue light from the sun.' },
        { heading: 'Split', body: 'That energy splits water, releasing oxygen into the air.' },
        { heading: 'Build', body: 'Carbon dioxide is fixed into sugar the plant can use.' },
      ],
    },
  ],
  layout: (c, s) => {
    const m = s.margin
    const gap = 72
    const colW = (W - 2 * m - 2 * gap) / 3
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: m + 70, w: W - 2 * m, h: 230 }, c.title, s, 100, { valign: 'top' }, step(s, 0, 1)),
    ]
    c.items.forEach((it, i) => {
      const x = m + i * (colW + gap)
      const n = i + 1
      els.push(
        display(`index-${n}`, 'index', { x, y: 560, w: colW, h: 80 }, String(n).padStart(2, '0'), s, 64, { color: s.color.accent, lineHeight: 1, upper: false }, step(s, n, 0)),
        { id: `rule-${n}`, role: 'rule', kind: 'line', box: { x, y: 660, w: colW, h: 0 }, color: s.color.line, width: 2, anim: step(s, n, 1) },
        body(`heading-${n}`, 'heading', { x, y: 690, w: colW, h: 70 }, it.heading, s, 46, { color: s.color.ink, weight: 600, lineHeight: 1.15 }, step(s, n, 2)),
        body(`body-${n}`, 'body', { x, y: 775, w: colW, h: 170 }, it.body, s, 32, {}, step(s, n, 3)),
      )
    })
    return els
  },
}
