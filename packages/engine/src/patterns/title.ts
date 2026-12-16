import { W, type Pattern } from '../spec.ts'
import { body, display, label, step } from './kit.ts'

type Content = { kicker: string; title: string; subtitle: string }

export const title: Pattern<Content> = {
  id: 'title',
  name: 'Title',
  intent: 'opener',
  summary: 'A big, confident opening line with a short promise underneath.',
  whenToUse: 'First slide of any deck, or the opening of a talk, when you want the room to know the one idea in five seconds.',
  samples: [
    { kicker: 'Series A · 2027', title: 'Groceries that plan themselves', subtitle: 'Pantry turns a week of meals into one tap at checkout.' },
    { kicker: 'Lesson 4', title: 'Why the sky is blue', subtitle: 'Light, air, and a scattering trick your eyes play every day.' },
    { kicker: 'Q3 review', title: 'A quarter of quiet compounding', subtitle: 'What moved, what stalled, and what we do next.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: 300, w: 1450, h: 470 }, c.title, s, 150, { valign: 'bottom' }, step(s, 0, 1)),
      { id: 'rule', role: 'rule', kind: 'line', box: { x: m, y: 820, w: 160, h: 0 }, color: s.color.accent, width: 6, anim: step(s, 0, 2) },
      body('subtitle', 'subtitle', { x: m, y: 860, w: 1150, h: 110 }, c.subtitle, s, 40, {}, step(s, 0, 3)),
    ]
  },
}
