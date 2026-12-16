import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, label, rect, step, strong } from './kit.ts'

type Item = { heading: string; body: string }

export const prosCons: Pattern<{ kicker: string; title: string; plusLabel: string; minusLabel: string; pros: string[]; cons: string[] }> = {
  id: 'pros-cons',
  name: 'Pros and cons',
  intent: 'structure',
  summary: 'The case for and against, side by side, so a decision can be weighed fairly.',
  whenToUse: 'Weighing one option honestly, debates in class, trade-offs in a proposal. Keep both lists about the same length.',
  fields: { kicker: 'Label (1–3 words)', title: 'The question being weighed (≤ 8 words)', plusLabel: 'Heading for the good side, e.g. "Pros" or "For"', minusLabel: 'Heading for the other side, e.g. "Cons" or "Against"', pros: '2–5 points (≤ 8 words each)', cons: '2–5 points (≤ 8 words each)' },
  tags: ['pros and cons', 'advantages', 'disadvantages', 'for and against', 'trade-offs', 'debate', 'weigh', 'decision'],
  samples: [
    { kicker: 'Decision', title: 'Should we open a second warehouse?', plusLabel: 'For', minusLabel: 'Against', pros: ['Next-day delivery in two more states', 'Cuts shipping cost by a fifth', 'Backup if the first one floods'], cons: ['$2M to set up', 'Twelve new hires to train', 'Stock split across two sites'] },
    { kicker: 'Debate', title: 'Should school start an hour later?', plusLabel: 'Advantages', minusLabel: 'Disadvantages', pros: ['Teenagers sleep closer to their body clock', 'Better attention in first lessons', 'Fewer late arrivals'], cons: ['Clubs and sport finish in the dark', 'Harder for parents who start work early', 'Buses need new routes'] },
    { kicker: 'Trade-offs', title: 'Moving support to a chat-first model', plusLabel: 'Pros', minusLabel: 'Cons', pros: ['Answers in minutes, not hours', 'Agents handle three chats at once', 'Transcripts improve our help centre'], cons: ['Harder for complex billing questions', 'Needs coverage across time zones'] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = h.y + 70
    const els: Element[] = [...h.els]
    const sides = [[c.plusLabel, c.pros, '+', s.color.accentText, s.color.accent], [c.minusLabel, c.cons, '–', s.color.muted, s.color.line]] as const
    columns(s, 2, 110).forEach(({ x, w }, i) => {
      const [name, items, mark, markColor, ruleColor] = sides[i]
      const n = i + 1
      const list = items.slice(0, 5)
      const rowH = Math.min(118, (H - s.margin - top - 90) / Math.max(list.length, 1))
      els.push(
        label(`side-${n}`, 'side', { x, y: top, w, h: 40 }, name, s, { color: markColor }, step(s, n, 0)),
        hline(`rule-${n}`, 'rule', x, top + 62, w, ruleColor, i === 0 ? 4 : 2, step(s, n, 1)),
      )
      list.forEach((p, j) => {
        const y = top + 96 + j * rowH
        els.push(
          display(`mark-${n}-${j + 1}`, 'marker', { x, y: y - 6, w: 50, h: 60 }, mark, s, 52, { color: markColor, upper: false, lineHeight: 1, fit: { min: 52 } }, step(s, n, 2 + j)),
          body(`point-${n}-${j + 1}`, 'point', { x: x + 64, y, w: w - 64, h: rowH - 14 }, p, s, 34, { color: s.color.ink, lineHeight: 1.3 }, step(s, n, 2 + j)),
        )
      })
    })
    return els
  },
}

export const matrix: Pattern<{ kicker: string; title: string; note: string; xLabel: string; yLabel: string; quadrants: string[]; items: { label: string; x: number; y: number }[] }> = {
  id: 'matrix',
  name: 'Priority matrix',
  intent: 'structure',
  summary: 'Ideas placed on two axes, so the quick wins and the traps stand out.',
  whenToUse: 'Impact vs effort, urgent vs important, risk vs reward. Place two to eight items; positions are 0–100 on each axis.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the matrix decides (≤ 8 words)', note: 'How to read it or what to do first (≤ 20 words)', xLabel: 'Horizontal axis, low to high (1–3 words)', yLabel: 'Vertical axis, low to high (1–3 words)', quadrants: 'Exactly 4 names: top-left, top-right, bottom-left, bottom-right (1–2 words each)', items: '2–8 items: label (≤ 3 words), x 0–100, y 0–100' },
  tags: ['matrix', '2x2 matrix', 'quadrant', 'prioritize', 'impact effort', 'eisenhower', 'urgent important', 'risk', 'positioning'],
  samples: [
    { kicker: 'Roadmap', title: 'What to build first', note: 'Start top-left: high impact for little effort. Avoid the bottom-right.', xLabel: 'Effort', yLabel: 'Impact', quadrants: ['Quick wins', 'Big bets', 'Fill-ins', 'Money pits'], items: [{ label: 'Saved carts', x: 20, y: 82 }, { label: 'Offline mode', x: 72, y: 76 }, { label: 'Dark theme', x: 26, y: 30 }, { label: 'Own delivery fleet', x: 80, y: 24 }, { label: 'Price alerts', x: 38, y: 62 }] },
    { kicker: 'Time', title: 'Sorting homework by what matters', note: 'Do the top-right now, plan the top-left, and question everything at the bottom.', xLabel: 'Urgency', yLabel: 'Importance', quadrants: ['Plan it', 'Do it now', 'Drop it', 'Quick reply'], items: [{ label: 'Exam revision', x: 34, y: 84 }, { label: 'Essay due Friday', x: 80, y: 78 }, { label: 'Scrolling videos', x: 22, y: 16 }, { label: 'Group chat', x: 76, y: 28 }] },
    { kicker: 'Risks', title: 'Where the launch could go wrong', note: 'Mitigate the top-right before launch; watch the rest weekly.', xLabel: 'Likelihood', yLabel: 'Impact', quadrants: ['Watch', 'Act now', 'Accept', 'Monitor'], items: [{ label: 'Payment outage', x: 30, y: 86 }, { label: 'Late supplier', x: 78, y: 74 }, { label: 'Typo in emails', x: 74, y: 18 }, { label: 'App store delay', x: 52, y: 52 }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const P = 700
    const px = W - m - P
    const py = (H - P) / 2 + 30
    const lw = px - m - 90
    const q = c.quadrants
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: 250, w: lw, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: 310, w: lw, h: 300 }, c.title, s, 84, {}, step(s, 0, 1)),
      body('note', 'note', { x: m, y: 650, w: lw, h: 170 }, c.note, s, 34, {}, step(s, 0, 2)),
      rect('plot', 'plot', { x: px, y: py, w: P, h: P }, { fill: s.color.surface, radius: Math.min(s.radius, 12) }, step(s, 1, 0)),
      rect('axis-y', 'axis', { x: px + P / 2 - 1.5, y: py, w: 3, h: P }, { fill: s.color.line }, step(s, 1, 1)),
      hline('axis-x', 'axis', px, py + P / 2, P, s.color.line, 3, step(s, 1, 1)),
      body('y-label', 'axis-label', { x: px, y: py - 54, w: P / 2, h: 44 }, `${c.yLabel} ↑`, s, 30, { color: s.color.muted }, step(s, 1, 2)),
      body('x-label', 'axis-label', { x: px + P / 2, y: py + P + 12, w: P / 2, h: 44 }, `${c.xLabel} →`, s, 30, { color: s.color.muted, align: 'right' }, step(s, 1, 2)),
    ]
    const corner = [[0, 0, 'left'], [1, 0, 'right'], [0, 1, 'left'], [1, 1, 'right']] as const
    corner.forEach(([cx, cy, align], i) => {
      if (!q[i]) return
      els.push(label(`quadrant-${i + 1}`, 'quadrant', { x: px + 24 + cx * (P / 2), y: py + 22 + cy * (P - 66), w: P / 2 - 48, h: 36 }, q[i], s, { color: s.color.muted, align }, step(s, 1, 3)))
    })
    c.items.slice(0, 8).forEach((it, i) => {
      const n = i + 1
      const dx = px + (Math.max(0, Math.min(100, it.x)) / 100) * P
      const dy = py + (1 - Math.max(0, Math.min(100, it.y)) / 100) * P
      const right = it.x > 62
      els.push(
        ellipse(`dot-${n}`, 'dot', { x: dx - 14, y: dy - 14, w: 28, h: 28 }, { fill: s.color.accent }, step(s, 2, i * 2)),
        strong(`item-${n}`, 'item', { x: right ? dx - 26 - 300 : dx + 26, y: dy - 22, w: 300, h: 44 }, it.label, s, 30, { align: right ? 'right' : 'left', fit: { min: 22 } }, step(s, 2, i * 2 + 1)),
      )
    })
    return els
  },
}

export const cycle: Pattern<{ kicker: string; title: string; steps: Item[] }> = {
  id: 'cycle',
  name: 'Cycle',
  intent: 'structure',
  summary: 'Steps that loop back to the start, shown as a ring beside the explanation.',
  whenToUse: 'Feedback loops, life cycles, sprints, the water cycle: any process with no real end. Three to six steps.',
  fields: { kicker: 'Label (1–3 words)', title: 'The loop in a line (≤ 8 words)', steps: '3–6 items: heading (1–3 words) + body (≤ 12 words)' },
  tags: ['cycle', 'loop', 'feedback loop', 'circular', 'life cycle', 'flywheel', 'iteration', 'sprint', 'repeat'],
  samples: [
    { kicker: 'Our flywheel', title: 'Why growth gets easier every month', steps: [{ heading: 'Better prices', body: 'More orders let us negotiate with stores.' }, { heading: 'Happier families', body: 'Lower prices keep customers coming back.' }, { heading: 'More orders', body: 'Busy families tell their friends.' }, { heading: 'More data', body: 'Every order improves our meal plans.' }] },
    { kicker: 'Life cycle', title: 'How a butterfly grows', steps: [{ heading: 'Egg', body: 'Laid on a leaf the caterpillar will eat.' }, { heading: 'Caterpillar', body: 'Eats and grows, shedding its skin several times.' }, { heading: 'Chrysalis', body: 'Its body is rebuilt inside a hard case.' }, { heading: 'Butterfly', body: 'Flies off, mates and lays new eggs.' }] },
    { kicker: 'How we work', title: 'Our two-week product cycle', steps: [{ heading: 'Plan', body: 'Pick the few problems worth solving now.' }, { heading: 'Build', body: 'Ship small pieces behind feature flags.' }, { heading: 'Measure', body: 'Watch usage and talk to five customers.' }, { heading: 'Learn', body: 'Keep what worked and drop what did not.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const steps = c.steps.slice(0, 6)
    const d = 600
    const cx = W - m - d / 2 - 10
    const cy = H / 2 + 20
    const r = d / 2
    const lw = W - 2 * m - d - 120
    const top = m + 64 + 200
    const rowH = Math.min(160, (H - m - top) / Math.max(steps.length, 1))
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: lw, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: m + 64, w: lw, h: 180 }, c.title, s, 80, {}, step(s, 0, 1)),
      ellipse('ring', 'ring', { x: cx - r, y: cy - r, w: d, h: d }, { stroke: { color: s.color.line, width: 6 } }, step(s, 0, 2)),
    ]
    steps.forEach((st, i) => {
      const n = i + 1
      const a = (-90 + (i * 360) / steps.length) * (Math.PI / 180)
      const nx = cx + r * Math.cos(a)
      const ny = cy + r * Math.sin(a)
      const y = top + i * rowH
      els.push(
        ellipse(`node-${n}`, 'node', { x: nx - 46, y: ny - 46, w: 92, h: 92 }, { fill: s.color.accent }, step(s, n, 0)),
        display(`node-num-${n}`, 'node-number', { x: nx - 46, y: ny - 46, w: 92, h: 92 }, String(n), s, 46, { align: 'center', valign: 'middle', color: s.color.onAccent, upper: false, lineHeight: 1, fit: { min: 46 } }, step(s, n, 1)),
        display(`index-${n}`, 'index', { x: m, y, w: 70, h: 50 }, String(n).padStart(2, '0'), s, 40, { color: s.color.accentText, upper: false, lineHeight: 1.2, fit: { min: 30 } }, step(s, n, 2)),
        strong(`heading-${n}`, 'heading', { x: m + 84, y, w: lw - 84, h: 48 }, st.heading, s, 36, {}, step(s, n, 3)),
        body(`body-${n}`, 'body', { x: m + 84, y: y + 50, w: lw - 84, h: rowH - 60 }, st.body, s, 32, {}, step(s, n, 4)),
      )
    })
    return els
  },
}

export const pyramid: Pattern<{ kicker: string; title: string; levels: Item[] }> = {
  id: 'pyramid',
  name: 'Pyramid',
  intent: 'structure',
  summary: 'Layers that build on each other, from the broad base to the narrow top.',
  whenToUse: 'Hierarchies, needs, foundations of a strategy, learning levels. Three to five levels, top first.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the layers build (≤ 8 words)', levels: '3–5 items, top first: heading (1–3 words) + body (≤ 12 words)' },
  tags: ['pyramid', 'hierarchy', 'layers', 'levels', 'foundation', 'maslow', 'tiers', 'stack', 'priorities'],
  samples: [
    { kicker: 'Strategy', title: 'What our product is built on', levels: [{ heading: 'Delight', body: 'Meal plans that feel made for your family.' }, { heading: 'Habit', body: 'Weekly shops that take one tap.' }, { heading: 'Trust', body: 'Right items, on time, every time.' }, { heading: 'Price', body: 'Never more expensive than the store.' }] },
    { kicker: 'Psychology', title: 'Maslow’s hierarchy of needs', levels: [{ heading: 'Purpose', body: 'Becoming the best version of yourself.' }, { heading: 'Esteem', body: 'Respect, recognition and confidence.' }, { heading: 'Belonging', body: 'Friends, family and community.' }, { heading: 'Safety', body: 'Security, health and a steady income.' }, { heading: 'Body', body: 'Food, water, warmth and rest.' }] },
    { kicker: 'Data', title: 'How we turn data into decisions', levels: [{ heading: 'Decisions', body: 'Leaders act on a few clear numbers.' }, { heading: 'Insight', body: 'Analysts explain why the numbers moved.' }, { heading: 'Reports', body: 'Dashboards refresh every morning.' }, { heading: 'Raw data', body: 'Every order, route and review, stored safely.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const levels = c.levels.slice(0, 5)
    const top = h.y + 50
    const rowH = Math.min(150, (H - m - top) / Math.max(levels.length, 1))
    const base = 760
    const cx = m + base / 2
    const tx = m + base + 90
    const els: Element[] = [...h.els]
    levels.forEach((lv, i) => {
      const n = i + 1
      const y = top + i * rowH
      const w = 240 + ((base - 240) * i) / Math.max(levels.length - 1, 1)
      const mid = y + (rowH - 12) / 2
      els.push(
        rect(`level-${n}`, 'level', { x: cx - w / 2, y, w, h: rowH - 12 }, { fill: s.color.accent, opacity: 1 - i * 0.17, radius: Math.min(s.radius, 10) }, step(s, 1, i * 3)),
        strong(`heading-${n}`, 'heading', { x: tx, y: mid - 48, w: W - m - tx, h: 48 }, lv.heading, s, 38, {}, step(s, 1, i * 3 + 1)),
        body(`body-${n}`, 'body', { x: tx, y: mid + 2, w: W - m - tx, h: 50 }, lv.body, s, 32, {}, step(s, 1, i * 3 + 2)),
      )
    })
    return els
  },
}

export const venn: Pattern<{ kicker: string; title: string; a: { label: string; body: string }; b: { label: string; body: string }; both: string }> = {
  id: 'venn',
  name: 'Venn',
  intent: 'structure',
  summary: 'Two overlapping circles: what is unique to each side and what they share.',
  whenToUse: 'Comparing two things that overlap, finding the sweet spot between two needs, showing common ground.',
  fields: { kicker: 'Label (1–3 words)', title: 'The comparison (≤ 8 words)', a: 'label (1–3 words) + body (≤ 10 words) for the left circle', b: 'label + body for the right circle', both: 'What they share (1–4 words)' },
  tags: ['venn', 'overlap', 'common ground', 'intersection', 'sweet spot', 'compare', 'similarities', 'differences'],
  samples: [
    { kicker: 'Our niche', title: 'Where Pantry wins', a: { label: 'Meal planners', body: 'Great ideas, but you still shop alone.' }, b: { label: 'Grocery apps', body: 'Fast delivery, no idea what to cook.' }, both: 'Pantry' },
    { kicker: 'Science', title: 'Frogs and toads compared', a: { label: 'Frogs', body: 'Smooth, wet skin and long legs for leaping.' }, b: { label: 'Toads', body: 'Dry, bumpy skin and short legs for walking.' }, both: 'Amphibians' },
    { kicker: 'Hiring', title: 'The candidate we are looking for', a: { label: 'Skills', body: 'Has shipped mobile apps used by millions.' }, b: { label: 'Values', body: 'Explains decisions and owns mistakes.' }, both: 'Our next lead' },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title, 88, 1)
    const d = 640
    const overlap = 240
    const top = h.y + 36
    const cy = top + d / 2
    const ax = W / 2 - d + overlap / 2
    const bx = W / 2 - overlap / 2
    const tw = d - overlap - 110
    return [
      ...h.els,
      ellipse('circle-a', 'circle', { x: ax, y: top, w: d, h: d }, { fill: s.color.accent, opacity: 0.32 }, step(s, 1, 0)),
      ellipse('circle-b', 'circle', { x: bx, y: top, w: d, h: d }, { fill: s.color.ink, opacity: 0.12 }, step(s, 2, 0)),
      strong('a-label', 'label', { x: ax + 64, y: cy - 90, w: tw, h: 50 }, c.a.label, s, 40, {}, step(s, 1, 1)),
      body('a-body', 'body', { x: ax + 64, y: cy - 34, w: tw, h: 190 }, c.a.body, s, 32, { color: s.color.ink }, step(s, 1, 2)),
      strong('b-label', 'label', { x: bx + overlap + 46, y: cy - 90, w: tw, h: 50 }, c.b.label, s, 40, {}, step(s, 2, 1)),
      body('b-body', 'body', { x: bx + overlap + 46, y: cy - 34, w: tw, h: 190 }, c.b.body, s, 32, { color: s.color.ink }, step(s, 2, 2)),
      // A solid chip keeps the shared label readable over the mid-tone overlap in every look.
      rect('both-chip', 'chip', { x: W / 2 - overlap / 2 + 6, y: cy - 40, w: overlap - 12, h: 80 }, { fill: s.color.bg, stroke: { color: s.color.accent, width: 3 }, radius: 40 }, step(s, 3, 0)),
      strong('both', 'both', { x: W / 2 - overlap / 2 + 22, y: cy - 22, w: overlap - 44, h: 44 }, c.both, s, 32, { align: 'center', fit: { min: 22 } }, step(s, 3, 1)),
    ]
  },
}
