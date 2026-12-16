import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, display, hline, label, step, strong } from './kit.ts'

export const title: Pattern<{ kicker: string; title: string; subtitle: string }> = {
  id: 'title',
  name: 'Title',
  intent: 'opener',
  summary: 'A big, confident opening line with a short promise underneath.',
  whenToUse: 'First slide of a deck or talk, when the room should know the one idea in five seconds.',
  fields: { kicker: 'Tiny label above the title (1–4 words), e.g. event, date or round', title: 'The opening line (3–8 words)', subtitle: 'One-sentence promise or context (≤ 16 words)' },
  tags: ['cover', 'opening', 'first slide', 'intro', 'headline', 'hero'],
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
      hline('rule', 'rule', m, 820, 160, s.color.accent, 6, step(s, 0, 2)),
      body('subtitle', 'subtitle', { x: m, y: 860, w: 1150, h: 110 }, c.subtitle, s, 40, {}, step(s, 0, 3)),
    ]
  },
}

export const agenda: Pattern<{ kicker: string; title: string; items: string[] }> = {
  id: 'agenda',
  name: 'Agenda',
  intent: 'opener',
  summary: 'Numbered roadmap of the talk so the audience knows where it is going.',
  whenToUse: 'Right after the title in talks longer than ten minutes, workshops and reviews. Three to six items.',
  fields: { kicker: 'Label, usually "Agenda" or "Today"', title: 'Short framing line (≤ 6 words)', items: '3–6 section names (≤ 6 words each)' },
  tags: ['agenda', 'outline', 'contents', 'table of contents', 'today', 'plan', 'overview', 'sections'],
  samples: [
    { kicker: 'Agenda', title: 'Where we are going today', items: ['The problem we kept hearing', 'What we built', 'Early traction', 'The plan for 2027', 'What we need'] },
    { kicker: 'Today', title: 'Four ideas in forty minutes', items: ['Light is a wave', 'Air scatters some colours more', 'Why sunsets turn red', 'Try it yourself'] },
    { kicker: 'Agenda', title: 'Quarterly review', items: ['Results against goals', 'Customer stories', 'Risks and blockers', 'Next quarter'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const items = c.items.slice(0, 6)
    const top = 380
    const rowH = Math.min(110, (H - m - top) / items.length)
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: 800, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: m + 64, w: W - 2 * m, h: 200 }, c.title, s, 100, {}, step(s, 0, 1)),
    ]
    items.forEach((it, i) => {
      const y = top + i * rowH
      els.push(
        hline(`rule-${i + 1}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, i * 3)),
        display(`num-${i + 1}`, 'index', { x: m, y: y + 18, w: 140, h: rowH - 24 }, String(i + 1).padStart(2, '0'), s, 52, { color: s.color.accentText, upper: false, fit: { min: 36 } }, step(s, 1, i * 3 + 1)),
        strong(`item-${i + 1}`, 'item', { x: m + 180, y: y + 22, w: W - 2 * m - 180, h: rowH - 28 }, it, s, 48, {}, step(s, 1, i * 3 + 2)),
      )
    })
    return els
  },
}

export const sectionBreak: Pattern<{ number: string; title: string; subtitle: string }> = {
  id: 'section-break',
  name: 'Section break',
  intent: 'opener',
  summary: 'A pause slide that opens a new chapter with a big number.',
  whenToUse: 'Between the parts of a long deck, so people feel the structure and can reset their attention.',
  fields: { number: 'Section number, e.g. "02"', title: 'Section name (2–6 words)', subtitle: 'Optional one-line teaser (≤ 12 words)' },
  tags: ['section', 'chapter', 'divider', 'part', 'break', 'transition'],
  samples: [
    { number: '02', title: 'What we built', subtitle: 'Three months, forty customer calls, one product.' },
    { number: '03', title: 'Why sunsets turn red', subtitle: 'The same physics, a longer path through the air.' },
    { number: '04', title: 'Risks and blockers', subtitle: 'What could slow us down, and what we are doing about it.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      display('number', 'number', { x: m - 10, y: 120, w: 1100, h: 520 }, c.number, s, 480, { color: s.color.accentText, lineHeight: 0.9, upper: false, valign: 'bottom', fit: { min: 300 } }, step(s, 0, 0)),
      hline('rule', 'rule', m, 690, W - 2 * m, s.color.line, 2, step(s, 0, 1)),
      display('title', 'title', { x: m, y: 730, w: 1300, h: 160 }, c.title, s, 110, {}, step(s, 0, 2)),
      body('subtitle', 'subtitle', { x: m, y: 905, w: 1300, h: 60 }, c.subtitle, s, 36, {}, step(s, 0, 3)),
    ]
  },
}
