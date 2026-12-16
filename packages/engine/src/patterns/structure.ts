import { W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, label, rect, step, strong } from './kit.ts'

type Item = { heading: string; body: string }
type Side = { label: string; heading: string; points: string[] }

export const threePillars: Pattern<{ kicker: string; title: string; items: Item[] }> = {
  id: 'three-pillars',
  name: 'Three pillars',
  intent: 'structure',
  summary: 'A headline and three parallel ideas, revealed one at a time.',
  whenToUse: 'Steps, values, reasons or features of equal weight. Three is memorable; four or more belongs in a grid.',
  fields: { kicker: 'Label (1–3 words)', title: 'The idea that ties them together (≤ 8 words)', items: 'Exactly 3 items: heading (1–3 words) + body (≤ 14 words)' },
  tags: ['three', 'pillars', 'columns', 'values', 'reasons', 'features', 'benefits', 'how it works', 'principles'],
  samples: [
    { kicker: 'How it works', title: 'Three steps from idea to launch', items: [{ heading: 'Sketch', body: 'Draw the screens you imagine on paper or a whiteboard.' }, { heading: 'Shape', body: 'Turn them into a clickable prototype in an afternoon.' }, { heading: 'Ship', body: 'Test with five real users, fix what trips them, launch.' }] },
    { kicker: 'Our values', title: 'What we will not compromise on', items: [{ heading: 'Honesty', body: 'We say what we know and admit what we do not.' }, { heading: 'Craft', body: 'Small details are where trust is won or lost.' }, { heading: 'Care', body: 'Every decision starts with the people it affects.' }] },
    { kicker: 'Photosynthesis', title: 'How a leaf turns light into food', items: [{ heading: 'Capture', body: 'Chlorophyll absorbs red and blue light from the sun.' }, { heading: 'Split', body: 'That energy splits water, releasing oxygen into the air.' }, { heading: 'Build', body: 'Carbon dioxide is fixed into sugar the plant can use.' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const els: Element[] = [...h.els]
    const top = Math.max(h.y + 90, 540)
    columns(s, 3, 72).forEach(({ x, w }, i) => {
      const it = c.items[i]
      if (!it) return
      const n = i + 1
      els.push(
        display(`index-${n}`, 'index', { x, y: top, w, h: 80 }, String(n).padStart(2, '0'), s, 64, { color: s.color.accentText, lineHeight: 1, upper: false, fit: { min: 48 } }, step(s, n, 0)),
        hline(`rule-${n}`, 'rule', x, top + 100, w, s.color.line, 2, step(s, n, 1)),
        strong(`heading-${n}`, 'heading', { x, y: top + 130, w, h: 70 }, it.heading, s, 52, {}, step(s, n, 2)),
        body(`body-${n}`, 'body', { x, y: top + 220, w, h: 180 }, it.body, s, 36, {}, step(s, n, 3)),
      )
    })
    return els
  },
}

export const twoOptions: Pattern<{ kicker: string; title: string; left: Side; right: Side; pick: 'left' | 'right' | 'none' }> = {
  id: 'two-options',
  name: 'Two options',
  intent: 'structure',
  summary: 'Two choices side by side, with the recommended one highlighted.',
  whenToUse: 'Decisions, build-vs-buy, old way vs new way, plan A vs plan B. Keep the points parallel so the difference is clear.',
  fields: { kicker: 'Label (1–3 words)', title: 'The decision (≤ 8 words)', left: 'label (1–3 words), heading (≤ 5 words), points (2–4, ≤ 8 words each)', right: 'Same shape as left', pick: '"left", "right" or "none" to highlight a recommendation' },
  tags: ['comparison', 'versus', 'vs', 'options', 'decision', 'choice', 'old vs new', 'pros and cons', 'two columns'],
  samples: [
    { kicker: 'The choice', title: 'Build it ourselves or buy it', left: { label: 'Build', heading: 'Own every detail', points: ['Six months of engineering', 'Full control of the roadmap', 'We carry the maintenance'] }, right: { label: 'Buy', heading: 'Ship this quarter', points: ['Live in three weeks', 'Vendor handles upkeep', '$40k a year in licences'] }, pick: 'right' },
    { kicker: 'Two theories', title: 'What made the dinosaurs disappear', left: { label: 'Theory A', heading: 'An asteroid impact', points: ['Crater found in Mexico', 'Iridium layer worldwide', 'Sudden, within years'] }, right: { label: 'Theory B', heading: 'Volcanic eruptions', points: ['Huge lava flows in India', 'Climate changed for millennia', 'Slower, over thousands of years'] }, pick: 'none' },
    { kicker: 'Proposal', title: 'How we roll out the new pricing', left: { label: 'Option 1', heading: 'Everyone at once', points: ['Simple to explain', 'Higher churn risk', 'Done in one month'] }, right: { label: 'Option 2', heading: 'New customers first', points: ['Learn before touching existing users', 'Lower risk', 'Takes two quarters'] }, pick: 'right' },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const els: Element[] = [...h.els]
    const top = Math.max(h.y + 60, 420)
    const cardH = 1080 - s.margin - top
    const r = s.radius
    columns(s, 2, 56).forEach(({ x, w }, i) => {
      const side = i === 0 ? c.left : c.right
      const picked = (c.pick === 'left' && i === 0) || (c.pick === 'right' && i === 1)
      const n = i + 1
      const pad = 56
      els.push(
        rect(`card-${n}`, 'card', { x, y: top, w, h: cardH }, { fill: s.color.surface, radius: r, stroke: picked ? { color: s.color.accentText, width: 4 } : undefined }, step(s, n, 0)),
        label(`label-${n}`, 'label', { x: x + pad, y: top + pad, w: w - 2 * pad, h: 40 }, side.label + (picked ? '  ·  Recommended' : ''), s, { color: picked ? s.color.accentText : s.color.muted }, step(s, n, 1)),
        strong(`heading-${n}`, 'heading', { x: x + pad, y: top + pad + 60, w: w - 2 * pad, h: 70 }, side.heading, s, 52, {}, step(s, n, 2)),
      )
      const pts = side.points.slice(0, 4)
      const rowH = Math.min(100, (cardH - pad * 2 - 170) / Math.max(pts.length, 1))
      pts.forEach((p, j) => {
        const y = top + pad + 170 + j * rowH
        els.push(
          ellipse(`dot-${n}-${j + 1}`, 'bullet', { x: x + pad, y: y + 16, w: 14, h: 14 }, { fill: picked ? s.color.accent : s.color.muted }, step(s, n, 3 + j)),
          body(`point-${n}-${j + 1}`, 'point', { x: x + pad + 36, y, w: w - 2 * pad - 36, h: rowH - 6 }, p, s, 34, { color: s.color.ink }, step(s, n, 3 + j)),
        )
      })
    })
    return els
  },
}

export const grid2x2: Pattern<{ kicker: string; title: string; items: Item[] }> = {
  id: 'grid-2x2',
  name: 'Four-up grid',
  intent: 'structure',
  summary: 'Four equal ideas in a two-by-two grid.',
  whenToUse: 'Four features, four risks, four segments. If one matters more, use a different pattern.',
  fields: { kicker: 'Label (1–3 words)', title: 'What groups the four (≤ 8 words)', items: 'Exactly 4 items: heading (1–4 words) + body (≤ 16 words)' },
  tags: ['grid', 'four', '2x2', 'features', 'quadrants', 'risks', 'segments', 'cards', 'overview'],
  samples: [
    { kicker: 'Features', title: 'Everything a small team needs', items: [{ heading: 'Shared inbox', body: 'Every customer email in one place, assigned and tracked.' }, { heading: 'Saved replies', body: 'Answer the common questions in two clicks.' }, { heading: 'Live chat', body: 'Talk to visitors while they are still on the page.' }, { heading: 'Reports', body: 'See response times and busy hours at a glance.' }] },
    { kicker: 'States of matter', title: 'Four ways matter can exist', items: [{ heading: 'Solid', body: 'Particles locked in place; keeps its own shape.' }, { heading: 'Liquid', body: 'Particles slide past each other; takes the shape of its container.' }, { heading: 'Gas', body: 'Particles fly apart and fill any space.' }, { heading: 'Plasma', body: 'So hot that electrons break free, as in lightning and stars.' }] },
    { kicker: 'Risks', title: 'What could slow us down next year', items: [{ heading: 'Hiring', body: 'Senior engineers take four months to hire in our market.' }, { heading: 'Supplier', body: 'One vendor makes 60% of our hardware parts.' }, { heading: 'Regulation', body: 'New data rules in the EU take effect in March.' }, { heading: 'Pricing', body: 'A larger rival may cut prices to win share.' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title, 84, 1)
    const els: Element[] = [...h.els]
    const top = h.y + 48
    const gap = 32
    const cols = columns(s, 2, gap)
    const cellH = (1080 - s.margin * 0.75 - top - gap) / 2
    c.items.slice(0, 4).forEach((it, i) => {
      const { x, w } = cols[i % 2]
      const y = top + Math.floor(i / 2) * (cellH + gap)
      const n = i + 1
      const pad = 40
      els.push(
        rect(`cell-${n}`, 'card', { x, y, w, h: cellH }, { fill: s.color.surface, radius: s.radius }, step(s, n, 0)),
        label(`index-${n}`, 'index', { x: x + pad, y: y + pad + 8, w: 70, h: 36 }, String(n).padStart(2, '0'), s, {}, step(s, n, 1)),
        strong(`heading-${n}`, 'heading', { x: x + pad + 80, y: y + pad, w: w - 2 * pad - 80, h: 56 }, it.heading, s, 44, {}, step(s, n, 2)),
        body(`body-${n}`, 'body', { x: x + pad + 80, y: y + pad + 68, w: w - 2 * pad - 80, h: cellH - 2 * pad - 68 }, it.body, s, 32, {}, step(s, n, 3)),
      )
    })
    return els
  },
}

export const processSteps: Pattern<{ kicker: string; title: string; steps: Item[] }> = {
  id: 'process-steps',
  name: 'Process steps',
  intent: 'structure',
  summary: 'A left-to-right process with connected steps.',
  whenToUse: 'How something works, a customer journey or a workflow with 3–5 ordered steps.',
  fields: { kicker: 'Label (1–3 words)', title: 'The process in a line (≤ 8 words)', steps: '3–5 items: heading (1–3 words) + body (≤ 12 words)' },
  tags: ['process', 'steps', 'workflow', 'journey', 'how it works', 'flow', 'sequence', 'pipeline', 'stages'],
  samples: [
    { kicker: 'How it works', title: 'From order to doorstep in a day', steps: [{ heading: 'Order', body: 'Customer checks out on the website or app.' }, { heading: 'Pick', body: 'The nearest store packs it within an hour.' }, { heading: 'Route', body: 'Orders are batched into the shortest drives.' }, { heading: 'Deliver', body: 'Drivers drop off with a photo confirmation.' }] },
    { kicker: 'The water cycle', title: 'How water travels around the planet', steps: [{ heading: 'Evaporation', body: 'The sun warms water until it rises as vapour.' }, { heading: 'Condensation', body: 'Vapour cools into droplets that form clouds.' }, { heading: 'Precipitation', body: 'Droplets join and fall as rain or snow.' }, { heading: 'Collection', body: 'Water gathers in rivers, lakes and oceans.' }] },
    { kicker: 'Hiring', title: 'Our interview process', steps: [{ heading: 'Intro call', body: 'Thirty minutes to learn what you want next.' }, { heading: 'Work sample', body: 'A short, paid task close to the real job.' }, { heading: 'Team day', body: 'Meet the people you would work with.' }, { heading: 'Offer', body: 'A decision within five working days.' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const steps = c.steps.slice(0, 5)
    const cols = columns(s, steps.length, 48)
    const top = Math.max(h.y + 100, 520)
    const els: Element[] = [...h.els, hline('track', 'rule', s.margin, top + 22, W - 2 * s.margin, s.color.line, 3, step(s, 1, 0))]
    steps.forEach((st, i) => {
      const { x, w } = cols[i]
      const n = i + 1
      els.push(
        ellipse(`dot-${n}`, 'node', { x, y: top, w: 44, h: 44 }, { fill: s.color.accent }, step(s, 1, 1 + i * 3)),
        strong(`heading-${n}`, 'heading', { x, y: top + 84, w, h: 60 }, st.heading, s, 44, {}, step(s, 1, 2 + i * 3)),
        body(`body-${n}`, 'body', { x, y: top + 150, w, h: 180 }, st.body, s, 32, {}, step(s, 1, 3 + i * 3)),
      )
    })
    return els
  },
}

export const timeline: Pattern<{ kicker: string; title: string; events: { when: string; what: string }[] }> = {
  id: 'timeline',
  name: 'Timeline',
  intent: 'structure',
  summary: 'Dated milestones along a line, from past to future.',
  whenToUse: 'Company history, a project plan, a historical sequence. Four to six dates read best.',
  fields: { kicker: 'Label (1–3 words)', title: 'The story the dates tell (≤ 8 words)', events: '3–6 items: when (≤ 8 chars, e.g. "2019" or "Q3") + what (≤ 10 words)' },
  tags: ['timeline', 'history', 'milestones', 'dates', 'chronology', 'journey', 'schedule', 'years'],
  samples: [
    { kicker: 'Our story', title: 'Five years from garage to 400 teams', events: [{ when: '2022', what: 'Two founders, one spreadsheet, first customer' }, { when: '2023', what: 'Seed round and the first ten hires' }, { when: '2024', what: 'Launched the mobile app' }, { when: '2025', what: '100 paying teams' }, { when: '2026', what: '400 teams in 12 countries' }] },
    { kicker: 'Space race', title: 'Ten years that took us to the Moon', events: [{ when: '1957', what: 'Sputnik becomes the first satellite' }, { when: '1961', what: 'Yuri Gagarin orbits Earth' }, { when: '1965', what: 'First spacewalk' }, { when: '1969', what: 'Apollo 11 lands on the Moon' }] },
    { kicker: 'Project plan', title: 'The migration in four phases', events: [{ when: 'Jan', what: 'Audit every system and owner' }, { when: 'Mar', what: 'Move internal tools first' }, { when: 'Jun', what: 'Customer accounts in batches' }, { when: 'Sep', what: 'Switch off the old platform' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const ev = c.events.slice(0, 6)
    const cols = columns(s, ev.length, 40)
    const top = Math.max(h.y + 120, 560)
    const els: Element[] = [...h.els, hline('axis', 'rule', s.margin, top + 110, W - 2 * s.margin, s.color.line, 3, step(s, 1, 0))]
    ev.forEach((e, i) => {
      const { x, w } = cols[i]
      const n = i + 1
      els.push(
        display(`when-${n}`, 'when', { x, y: top, w, h: 80 }, e.when, s, 64, { color: s.color.accentText, upper: false, lineHeight: 1, fit: { min: 40 } }, step(s, 1, 1 + i * 3)),
        ellipse(`tick-${n}`, 'node', { x, y: top + 98, w: 24, h: 24 }, { fill: s.color.ink }, step(s, 1, 2 + i * 3)),
        body(`what-${n}`, 'what', { x, y: top + 150, w: w - 8, h: 170 }, e.what, s, 32, { color: s.color.ink }, step(s, 1, 3 + i * 3)),
      )
    })
    return els
  },
}

export const roadmap: Pattern<{ kicker: string; title: string; now: string[]; next: string[]; later: string[] }> = {
  id: 'roadmap',
  name: 'Now · Next · Later',
  intent: 'structure',
  summary: 'A roadmap in three horizons instead of fragile dates.',
  whenToUse: 'Product plans, strategy and priorities, when commitments get softer further out.',
  fields: { kicker: 'Label (1–3 words)', title: 'The direction (≤ 8 words)', now: '1–4 items (≤ 7 words each)', next: '1–4 items', later: '1–4 items' },
  tags: ['roadmap', 'plan', 'priorities', 'now next later', 'future', 'strategy', 'product plan', 'horizons'],
  samples: [
    { kicker: 'Roadmap', title: 'Where the product goes next', now: ['Offline mode', 'Faster search', 'Team permissions'], next: ['Calendar sync', 'Public API'], later: ['Desktop app', 'AI summaries', 'Marketplace'] },
    { kicker: 'Study plan', title: 'Getting ready for the final exam', now: ['Finish chapter 7 notes', 'Practice paper 1'], next: ['Group revision sessions', 'Practice papers 2–4'], later: ['Mock exam', 'Review weak topics'] },
    { kicker: 'Strategy', title: 'Our priorities for the year', now: ['Fix onboarding drop-off', 'Hire two account managers'], next: ['Enter the German market', 'Partner program'], later: ['Enterprise plan', 'Second product line'] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const els: Element[] = [...h.els]
    const top = Math.max(h.y + 70, 440)
    const lanes = [['Now', c.now], ['Next', c.next], ['Later', c.later]] as const
    columns(s, 3, 56).forEach(({ x, w }, i) => {
      const [name, items] = lanes[i]
      const n = i + 1
      els.push(
        label(`lane-${n}`, 'lane', { x, y: top, w, h: 40 }, name, s, { color: i === 0 ? s.color.accentText : s.color.muted }, step(s, n, 0)),
        hline(`rule-${n}`, 'rule', x, top + 62, w, i === 0 ? s.color.accent : s.color.line, i === 0 ? 4 : 2, step(s, n, 1)),
      )
      items.slice(0, 4).forEach((it, j) => {
        els.push(strong(`item-${n}-${j + 1}`, 'item', { x, y: top + 100 + j * 104, w, h: 90 }, it, s, 40, { weight: i === 0 ? 600 : 400, color: i === 2 ? s.color.muted : s.color.ink }, step(s, n, 2 + j)))
      })
    })
    return els
  },
}
