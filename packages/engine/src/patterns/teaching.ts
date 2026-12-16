import { W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, header, hline, label, rect, step, strong } from './kit.ts'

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
      display('mark', 'mark', { x: W - m - 520, y: 60, w: 560, h: 960 }, '?', s, 900, { color: s.color.surface, upper: false, lineHeight: 1, align: 'right', fit: { min: 500 } }, step(s, 0, 0)),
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

export const faq: Pattern<{ kicker: string; title: string; items: { question: string; answer: string }[] }> = {
  id: 'faq',
  name: 'FAQ',
  intent: 'teaching',
  summary: 'The questions people always ask, answered briefly, before they ask them.',
  whenToUse: 'End of a pitch, a policy change, onboarding, a lesson recap. Two to four questions with one-sentence answers.',
  fields: { kicker: 'Label, e.g. "FAQ"', title: 'Framing line (≤ 8 words)', items: '2–4 items: question (≤ 8 words) + answer (≤ 12 words)' },
  tags: ['faq', 'questions and answers', 'q&a', 'common questions', 'objections', 'clarifications', 'help'],
  samples: [
    { kicker: 'FAQ', title: 'What investors usually ask us', items: [{ question: 'Why won’t big grocers copy this?', answer: 'We plan across every store; they only sell their own.' }, { question: 'How do you make money?', answer: 'A $6 monthly plan plus a fee per basket.' }, { question: 'What does the money buy?', answer: 'Five new cities and the team to run them.' }, { question: 'When do you break even?', answer: 'At 40,000 paying families, expected in 2028.' }] },
    { kicker: 'Questions', title: 'Things people ask about the Moon', items: [{ question: 'Why do we always see the same side?', answer: 'It spins once per orbit, so one face points at us.' }, { question: 'Does the Moon make its own light?', answer: 'No. It reflects sunlight, so its shape seems to change.' }, { question: 'How far away is it?', answer: 'About 384,000 km, roughly thirty Earths lined up.' }] },
    { kicker: 'FAQ', title: 'The new hybrid work policy', items: [{ question: 'Which days are in the office?', answer: 'Tuesdays and Thursdays; teams may add a third day.' }, { question: 'Can I work abroad?', answer: 'Up to four weeks a year, with approval.' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title, 88, 1)
    const items = c.items.slice(0, 4)
    const twoCols = items.length > 2
    const top = h.y + 60
    const rows = twoCols ? Math.ceil(items.length / 2) : items.length
    const gap = 40
    const cellH = (1080 - s.margin - top - (rows - 1) * gap) / Math.max(rows, 1)
    const cols = columns(s, twoCols ? 2 : 1, 80)
    const els: Element[] = [...h.els]
    items.forEach((it, i) => {
      const n = i + 1
      const { x, w } = cols[twoCols ? i % 2 : 0]
      const y = top + (twoCols ? Math.floor(i / 2) : i) * (cellH + gap)
      els.push(
        hline(`rule-${n}`, 'rule', x, y, w, s.color.line, 2, step(s, n, 0)),
        strong(`question-${n}`, 'question', { x, y: y + 22, w, h: 96 }, it.question, s, 38, { lineHeight: 1.2 }, step(s, n, 1)),
        body(`answer-${n}`, 'answer', { x, y: y + 124, w, h: cellH - 130 }, it.answer, s, 32, {}, step(s, n, 2)),
      )
    })
    return els
  },
}

export const definition: Pattern<{ term: string; kind: string; definition: string; example: string }> = {
  id: 'definition',
  name: 'Definition',
  intent: 'teaching',
  summary: 'A word, what kind of word it is, what it means and an example, like a dictionary entry.',
  whenToUse: 'Introducing a key term in a lesson, defining jargon before using it, naming a concept the whole talk relies on.',
  headline: 'term',
  fields: { term: 'The word or phrase (1–3 words)', kind: 'Word type or field, e.g. "noun · biology"', definition: 'What it means (≤ 20 words)', example: 'An example sentence or case (≤ 18 words)' },
  tags: ['definition', 'glossary', 'term', 'meaning', 'vocabulary', 'concept', 'jargon', 'what is'],
  samples: [
    { term: 'Churn', kind: 'noun, business', definition: 'The share of customers who stop paying in a given month.', example: 'For example: 21 of our 1,000 customers left in May, so churn was 2.1%.' },
    { term: 'Photosynthesis', kind: 'noun, biology', definition: 'How plants turn light, water and carbon dioxide into sugar and oxygen.', example: 'For example: a leaf in sunlight is making its own food right now.' },
    { term: 'Runway', kind: 'noun, finance', definition: 'How many months a company can operate before its cash runs out.', example: 'For example: $6M in the bank, spending $400k a month, is 15 months of runway.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      display('term', 'term', { x: m - 6, y: 150, w: W - 2 * m, h: 300 }, c.term, s, 220, { valign: 'bottom', lineHeight: 1, fit: { min: 110, balance: true } }, step(s, 0, 0)),
      body('kind', 'kind', { x: m, y: 470, w: 1200, h: 54 }, c.kind, s, 38, {}, step(s, 0, 1)),
      hline('rule', 'rule', m, 560, W - 2 * m, s.color.line, 2, step(s, 0, 2)),
      strong('definition', 'definition', { x: m, y: 600, w: 1500, h: 200 }, c.definition, s, 56, { weight: 400, lineHeight: 1.25 }, step(s, 1)),
      body('example', 'example', { x: m, y: 830, w: 1500, h: 110 }, c.example, s, 34, {}, step(s, 2)),
    ]
  },
}
