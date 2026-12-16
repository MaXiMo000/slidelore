import { W, type Element, type Pattern } from '../spec.ts'
import { body, display, header, hline, label, rect, step } from './kit.ts'

export const keyIdea: Pattern<{ kicker: string; idea: string; note: string }> = {
  id: 'key-idea',
  headline: 'idea',
  name: 'Key idea',
  intent: 'teaching',
  summary: 'One sentence, centred and large, that the audience should remember.',
  whenToUse: 'The thesis of a talk, the takeaway of a lesson, a principle. Nothing else on the slide.',
  fields: { kicker: 'Label (1–3 words)', idea: 'The idea in one sentence (≤ 16 words)', note: 'Optional source or nuance (≤ 12 words)' },
  tags: ['key idea', 'takeaway', 'statement', 'thesis', 'principle', 'big idea', 'message', 'insight', 'quote slide'],
  samples: [
    { kicker: 'The insight', idea: 'People do not want a shopping list. They want dinner sorted.', note: 'From forty interviews with busy parents' },
    { kicker: 'Remember', idea: 'Blue light scatters more than red light, so the sky looks blue.', note: 'This is called Rayleigh scattering' },
    { kicker: 'Our principle', idea: 'Every customer reply should leave them knowing more than before.', note: 'Support playbook, rule one' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      label('kicker', 'kicker', { x: m, y: 250, w: W - 2 * m, h: 40 }, c.kicker, s, { align: 'center' }, step(s, 0, 0)),
      display('idea', 'idea', { x: m + 80, y: 320, w: W - 2 * m - 160, h: 440 }, c.idea, s, 104, { align: 'center', valign: 'middle' }, step(s, 0, 1)),
      body('note', 'note', { x: m + 200, y: 800, w: W - 2 * m - 400, h: 60 }, c.note, s, 32, { align: 'center' }, step(s, 1)),
    ]
  },
}

export const question: Pattern<{ kicker: string; question: string; hint: string }> = {
  id: 'question',
  headline: 'question',
  name: 'Question',
  intent: 'teaching',
  summary: 'A big question that makes the room think before you answer it.',
  whenToUse: 'Opening a topic, checking understanding, starting a discussion. Pause after showing it.',
  fields: { kicker: 'Label (1–3 words)', question: 'The question (≤ 14 words), ending with "?"', hint: 'Optional hint or prompt (≤ 12 words)' },
  tags: ['question', 'discussion', 'think', 'quiz', 'poll', 'prompt', 'ask the audience', 'icebreaker'],
  samples: [
    { kicker: 'Think about it', question: 'When did you last enjoy doing the weekly shop?', hint: 'Shout out an answer, any answer' },
    { kicker: 'Question', question: 'If sunlight is white, why is the sky blue?', hint: 'Hint: think about what air does to light' },
    { kicker: 'Discussion', question: 'What would we stop doing if we had half the team?', hint: 'Three minutes in pairs' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      display('mark', 'mark', { x: W - m - 520, y: 60, w: 560, h: 960 }, '?', s, 900, { color: s.color.surface, upper: false, lineHeight: 1, align: 'right', fit: { min: 900 } }, step(s, 0, 0)),
      label('kicker', 'kicker', { x: m, y: 300, w: 1200, h: 40 }, c.kicker, s, {}, step(s, 0, 1)),
      display('question', 'question', { x: m, y: 360, w: 1350, h: 400 }, c.question, s, 112, {}, step(s, 0, 2)),
      body('hint', 'hint', { x: m, y: 800, w: 1200, h: 60 }, c.hint, s, 34, {}, step(s, 1)),
    ]
  },
}

export const recap: Pattern<{ kicker: string; title: string; items: string[] }> = {
  id: 'recap',
  name: 'Recap',
  intent: 'teaching',
  summary: 'A checklist of what we covered, ticked off one by one.',
  whenToUse: 'End of a lesson, workshop or long section. Three to five points the audience can repeat.',
  fields: { kicker: 'Label, e.g. "Recap"', title: 'Framing line (≤ 8 words)', items: '3–5 points (≤ 10 words each)' },
  tags: ['recap', 'summary', 'checklist', 'takeaways', 'review', 'key points', 'what we learned', 'conclusion'],
  samples: [
    { kicker: 'Recap', title: 'What we covered today', items: ['Families waste hours planning food', 'Pantry plans meals and shops in one tap', 'Customers stay and spend more', 'We are raising $6M to grow'] },
    { kicker: 'Recap', title: 'Why the sky is blue', items: ['Sunlight contains every colour', 'Air scatters blue light the most', 'Scattered blue reaches us from every direction', 'At sunset, red wins the longer path'] },
    { kicker: 'Summary', title: 'Q3 in four lines', items: ['On-time delivery hit a record 98.7%', 'Cost per order fell 18%', 'Two key hires still open', 'Next: launch in Germany'] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const els: Element[] = [...h.els]
    const items = c.items.slice(0, 5)
    const top = Math.max(h.y + 70, 420)
    const rowH = Math.min(110, (1080 - s.margin - top) / items.length)
    items.forEach((it, i) => {
      const y = top + i * rowH
      const n = i + 1
      els.push(
        rect(`box-${n}`, 'check', { x: s.margin, y: y + 8, w: 44, h: 44 }, { fill: s.color.accent, radius: Math.min(s.radius, 10) }, step(s, n, 0)),
        body(`item-${n}`, 'item', { x: s.margin + 80, y, w: W - 2 * s.margin - 80, h: rowH - 20 }, it, s, 44, { color: s.color.ink, lineHeight: 1.25 }, step(s, n, 1)),
      )
      if (i < items.length - 1) els.push(hline(`rule-${n}`, 'rule', s.margin + 80, y + rowH - 10, W - 2 * s.margin - 80, s.color.line, 1, step(s, n, 2)))
    })
    return els
  },
}
