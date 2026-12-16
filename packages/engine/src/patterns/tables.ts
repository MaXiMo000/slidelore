import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, display, ellipse, header, hline, label, prose, rect, step, strong, tint } from './kit.ts'

const NUMERIC = /^[\s$€£¥+−–-]*[\d][\d.,]*\s*(%|[kKmMbB]|x|×|pts?|°C?)?\s*$/
const fmt = (v: number, prefix = '', unit = '') => `${prefix}${Math.abs(v).toLocaleString('en-US')}${unit}`

export const dataTable: Pattern<{ kicker: string; title: string; columns: string[]; rows: string[][]; highlight: number }> = {
  id: 'data-table',
  name: 'Table',
  intent: 'numbers',
  summary: 'A clean table of rows and columns, numbers aligned, with one row highlighted.',
  whenToUse: 'Any small grid of facts: plans, results, specs, prices or schedules. Two to five columns and up to six rows of short cells.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the table shows (≤ 8 words)', columns: '2–5 column headings (≤ 3 words each)', rows: '2–6 rows, each a list of cells matching the columns (≤ 5 words each)', highlight: 'Row to highlight (1-based), 0 for none' },
  tags: ['table', 'data table', 'grid', 'rows and columns', 'spreadsheet', 'comparison', 'specs', 'results', 'matrix', 'list'],
  samples: [
    { kicker: 'Plans', title: 'What each plan includes', columns: ['Plan', 'Price', 'People', 'Stores'], rows: [['Solo', '$4', '1', '2'], ['Family', '$9', '6', 'All'], ['School', '$290', '500', 'All']], highlight: 2 },
    { kicker: 'Results', title: 'Our bean plants after three weeks', columns: ['Group', 'Light', 'Water', 'Height'], rows: [['A', 'Window', 'Daily', '14 cm'], ['B', 'Cupboard', 'Daily', '6 cm'], ['C', 'Window', 'Weekly', '9 cm'], ['D', 'Lamp', 'Daily', '12 cm']], highlight: 1 },
    { kicker: 'Q3 by region', title: 'Sales, margin and growth by region', columns: ['Region', 'Sales', 'Margin', 'Growth'], rows: [['North America', '$18.2M', '41%', '+12%'], ['Europe', '$11.6M', '38%', '+9%'], ['Asia Pacific', '$7.9M', '35%', '+21%'], ['Latin America', '$2.4M', '29%', '+4%']], highlight: 3 },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const cols = c.columns.slice(0, 5)
    const rows = c.rows.slice(0, 6).map((r) => cols.map((_, j) => r[j] ?? ''))
    const weights = cols.map((_, j) => (j === 0 ? 1.7 : 1))
    const total = weights.reduce((a, b) => a + b, 0)
    const gap = 72
    const span = W - 2 * m - gap * (cols.length - 1)
    const xs: { x: number; w: number }[] = []
    weights.reduce((x, wt) => { const w = (span * wt) / total; xs.push({ x, w }); return x + w + gap }, m)
    const numeric = cols.map((_, j) => j > 0 && rows.every((r) => r[j] === '' || NUMERIC.test(r[j])))
    const headY = h.y + 50
    const top = headY + 64
    const rowH = Math.min(110, (H - m - top) / Math.max(rows.length, 1))
    const els: Element[] = [...h.els]
    cols.forEach((col, j) => {
      els.push(label(`head-${j + 1}`, 'column-head', { x: xs[j].x, y: headY, w: xs[j].w, h: 40 }, col, s, { color: s.color.muted, align: numeric[j] ? 'right' : 'left' }, step(s, 1, 0)))
    })
    rows.forEach((r, i) => {
      const n = i + 1
      const y = top + i * rowH
      const hi = Math.round(c.highlight) === n
      if (hi) {
        els.push(
          rect('highlight', 'highlight', { x: m - 24, y, w: W - 2 * m + 48, h: rowH }, { fill: s.color.surface, radius: Math.min(s.radius, 12) }, step(s, 2, 0)),
          rect('highlight-bar', 'accent', { x: m - 24, y, w: 8, h: rowH }, { fill: s.color.accent }, step(s, 2, 0)),
        )
      } else {
        els.push(hline(`rule-${n}`, 'rule', m, y + rowH, W - 2 * m, s.color.line, 2, step(s, 1, 1 + i)))
      }
      r.forEach((cell, j) => {
        const box = { x: xs[j].x, y: y + (rowH - 52) / 2, w: xs[j].w, h: 52 }
        const look = { align: numeric[j] ? ('right' as const) : ('left' as const), fit: { min: 26 } }
        els.push(j === 0
          ? strong(`cell-${n}-${j + 1}`, 'cell', box, cell, s, 38, look, step(s, 1, 1 + i))
          : body(`cell-${n}-${j + 1}`, 'cell', box, cell, s, 38, { color: s.color.ink, ...look }, step(s, 1, 1 + i)))
      })
    })
    return els
  },
}

export const waterfall: Pattern<{ kicker: string; title: string; prefix: string; unit: string; start: { label: string; value: number }; changes: { label: string; value: number }[]; end: string }> = {
  id: 'waterfall',
  name: 'Waterfall',
  intent: 'numbers',
  summary: 'A bridge from a starting number to an end number, showing every rise and fall on the way.',
  whenToUse: 'Explaining what moved a total: revenue bridges, budget changes, profit and loss, headcount or time saved. Two to five changes.',
  fields: { kicker: 'Label (1–3 words)', title: 'What changed the total (≤ 8 words)', prefix: 'Before each value, e.g. "$" (may be empty)', unit: 'After each value, e.g. "M" (may be empty)', start: 'label (≤ 2 words) + value', changes: '2–5 items: label (≤ 2 words) + value (positive adds, negative subtracts)', end: 'Label for the final total (≤ 2 words)' },
  tags: ['waterfall', 'bridge', 'revenue bridge', 'budget', 'profit and loss', 'variance', 'what changed', 'walk', 'breakdown'],
  samples: [
    { kicker: 'Revenue bridge', title: 'How revenue grew from last year', prefix: '$', unit: 'M', start: { label: 'Last year', value: 2.4 }, changes: [{ label: 'New families', value: 1.1 }, { label: 'Price change', value: 0.6 }, { label: 'Schools', value: 0.4 }, { label: 'Churn', value: -0.4 }], end: 'This year' },
    { kicker: 'Pocket money', title: 'Where my monthly money went', prefix: '$', unit: '', start: { label: 'Start', value: 40 }, changes: [{ label: 'Chores', value: 15 }, { label: 'Snacks', value: -12 }, { label: 'Book', value: -9 }, { label: 'Birthday', value: 20 }], end: 'Saved' },
    { kicker: 'Budget', title: 'Why the office budget is lower', prefix: '$', unit: 'k', start: { label: 'Plan', value: 820 }, changes: [{ label: 'Smaller lease', value: -180 }, { label: 'New furniture', value: 90 }, { label: 'Energy', value: -40 }], end: 'Forecast' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const changes = c.changes.slice(0, 5)
    const totals = [c.start.value]
    changes.forEach((ch) => totals.push(totals[totals.length - 1] + ch.value))
    const endV = totals[totals.length - 1]
    const hi = Math.max(...totals, 0)
    const lo = Math.min(...totals, 0)
    const n = changes.length + 2
    const colW = (W - 2 * m) / n
    const barW = colW * 0.56
    const plotTop = h.y + 120
    const base = H - m - 70
    const k = (base - plotTop) / Math.max(hi - lo, 1e-9)
    const yOf = (v: number) => plotTop + (hi - v) * k
    const els: Element[] = [...h.els]
    const bars: { label: string; from: number; to: number; text: string; kind: 'total' | 'up' | 'down' }[] = [
      { label: c.start.label, from: 0, to: c.start.value, text: fmt(c.start.value, c.prefix, c.unit), kind: 'total' },
      ...changes.map((ch, i) => ({ label: ch.label, from: totals[i], to: totals[i + 1], text: `${ch.value < 0 ? '−' : '+'}${fmt(ch.value, c.prefix, c.unit)}`, kind: ch.value < 0 ? ('down' as const) : ('up' as const) })),
      { label: c.end, from: 0, to: endV, text: fmt(endV, c.prefix, c.unit), kind: 'total' },
    ]
    els.push(hline('baseline', 'axis', m, yOf(0), W - 2 * m, s.color.line, 2, step(s, 1, 0)))
    bars.forEach((b, i) => {
      const id = i + 1
      const x = m + i * colW + (colW - barW) / 2
      const top = yOf(Math.max(b.from, b.to))
      const bh = Math.max(4, Math.abs(b.to - b.from) * k)
      const look = b.kind === 'total' ? { fill: s.color.accent } : b.kind === 'up' ? { fill: s.color.accent, opacity: 0.5 } : { fill: s.color.muted, opacity: 0.45 }
      els.push(
        rect(`bar-${id}`, 'bar', { x, y: top, w: barW, h: bh }, { ...look, radius: Math.min(s.radius, 6) }, step(s, 1, 1 + i * 2)),
        display(`value-${id}`, 'value', { x: m + i * colW, y: top - 64, w: colW, h: 54 }, b.text, s, 44, { align: 'center', upper: false, lineHeight: 1.15, color: b.kind === 'total' ? s.color.accentText : s.color.ink, fit: { min: 26 } }, step(s, 1, 2 + i * 2)),
        body(`label-${id}`, 'label', { x: m + i * colW + 8, y: base + 18, w: colW - 16, h: 44 }, b.label, s, 30, { align: 'center', fit: { min: 24 } }, step(s, 1, 1 + i * 2)),
      )
      if (i < bars.length - 1) els.push(hline(`link-${id}`, 'connector', x + barW, yOf(b.to), colW - barW, s.color.line, 2, step(s, 1, 2 + i * 2)))
    })
    return els
  },
}

export const stackedBars: Pattern<{ kicker: string; title: string; parts: string[]; rows: { label: string; values: number[] }[] }> = {
  id: 'stacked-bars',
  name: 'Stacked bars',
  intent: 'numbers',
  summary: 'How each group splits into the same parts, as full-width bars that add up to 100%.',
  whenToUse: 'Survey answers by group, time spent by team, market share by year or budget split by department. Two to four parts, two to five groups.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the split shows (≤ 8 words)', parts: '2–4 part names (≤ 3 words each)', rows: '2–5 items: label (≤ 3 words) + values (one number per part; shown as shares of the row)' },
  tags: ['stacked bar', '100% bar', 'split', 'composition', 'share', 'breakdown', 'survey results', 'distribution', 'mix', 'percentages'],
  samples: [
    { kicker: 'Survey', title: 'How families decide what to cook', parts: ['Plan ahead', 'Decide that day', 'Takeaway'], rows: [{ label: 'Our users', values: [64, 28, 8] }, { label: 'Everyone else', values: [22, 51, 27] }] },
    { kicker: 'Our class', title: 'How we travel to school', parts: ['Walk', 'Bike', 'Bus', 'Car'], rows: [{ label: 'Autumn', values: [11, 3, 6, 10] }, { label: 'Winter', values: [8, 1, 9, 12] }, { label: 'Spring', values: [13, 6, 5, 6] }] },
    { kicker: 'Time use', title: 'Where each team spends its week', parts: ['Deep work', 'Meetings', 'Support'], rows: [{ label: 'Engineering', values: [62, 23, 15] }, { label: 'Design', values: [55, 35, 10] }, { label: 'Sales', values: [30, 50, 20] }, { label: 'Support', values: [20, 15, 65] }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const parts = c.parts.slice(0, 4)
    const strengths = [1, 0.62, 0.36, 0.18]
    const rows = c.rows.slice(0, 5)
    const legY = h.y + 40
    const legW = (W - 2 * m) / Math.max(parts.length, 1)
    const els: Element[] = [...h.els]
    parts.forEach((p, i) => {
      els.push(
        rect(`swatch-${i + 1}`, 'swatch', { x: m + i * legW, y: legY + 8, w: 32, h: 32 }, { fill: s.color.accent, opacity: strengths[i], radius: Math.min(s.radius, 6) }, step(s, 1, 0)),
        strong(`part-${i + 1}`, 'legend', { x: m + i * legW + 48, y: legY, w: legW - 64, h: 48 }, p, s, 32, { weight: 400, fit: { min: 24 } }, step(s, 1, 0)),
      )
    })
    const lw = 360
    const bx = m + lw + 40
    const bw = W - m - bx
    const top = legY + 110
    const rowH = Math.min(150, (H - m - top) / Math.max(rows.length, 1))
    rows.forEach((r, i) => {
      const n = i + 1
      const vals = parts.map((_, j) => Math.max(0, r.values[j] ?? 0))
      const sum = vals.reduce((a, b) => a + b, 0) || 1
      const y = top + i * rowH
      const bh = Math.min(96, rowH - 24)
      els.push(strong(`label-${n}`, 'label', { x: m, y: y + (bh - 48) / 2, w: lw, h: 48 }, r.label, s, 36, { fit: { min: 26 } }, step(s, 2, i * 5)))
      let x = bx
      vals.forEach((v, j) => {
        const w = (bw * v) / sum
        if (w < 1) return
        const t = tint(s, strengths[j])
        const pct = Math.round((v / sum) * 100)
        els.push(rect(`seg-${n}-${j + 1}`, 'segment', { x: x + 2, y, w: Math.max(1, w - 4), h: bh }, { fill: t.fill, opacity: t.opacity }, step(s, 2, i * 5 + 1 + j)))
        if (w > 120) els.push(strong(`pct-${n}-${j + 1}`, 'value', { x: x + 8, y: y + (bh - 44) / 2, w: w - 16, h: 44 }, `${pct}%`, s, 32, { align: 'center', color: t.text, fit: { min: 24 } }, step(s, 2, i * 5 + 1 + j)))
        x += w
      })
    })
    return els
  },
}

export const progressGoal: Pattern<{ kicker: string; title: string; current: number; goal: number; prefix: string; unit: string; note: string }> = {
  id: 'progress-goal',
  name: 'Progress to goal',
  intent: 'numbers',
  summary: 'How far along you are: the number so far, the goal and a big progress bar.',
  whenToUse: 'Fundraising, sales targets, sign-ups, reading challenges and savings goals, when distance to the goal is the story.',
  fields: { kicker: 'Label (1–3 words)', title: 'The goal in plain words (≤ 8 words)', current: 'Number reached so far', goal: 'Target number', prefix: 'Before values, e.g. "$" (may be empty)', unit: 'After values, e.g. "k" (may be empty)', note: 'What it means or what is next (≤ 18 words)' },
  tags: ['progress', 'goal', 'target', 'progress bar', 'fundraising', 'thermometer', 'how far', 'percent complete', 'milestone', 'quota'],
  samples: [
    { kicker: 'Seed round', title: 'We are close to our raise', current: 1.8, goal: 2.5, prefix: '$', unit: 'M', note: 'Two funds have confirmed. We are looking for one partner who knows grocery.' },
    { kicker: 'Reading challenge', title: 'Books read by our class this year', current: 312, goal: 500, prefix: '', unit: '', note: 'That is ten books each so far. Keep your reading log up to date.' },
    { kicker: 'Q3 target', title: 'New customers this quarter', current: 742, goal: 1000, prefix: '', unit: '', note: 'Three weeks left. The school plan is converting best, so we will push it.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const pct = Math.max(0, Math.min(100, (c.current / Math.max(c.goal, 1e-9)) * 100))
    const top = h.y + 60
    const barY = H - m - 140
    const barH = 64
    const bw = W - 2 * m
    const fillW = Math.max(barH, (bw * pct) / 100)
    const r = Math.min(s.radius, barH / 2)
    const nx = m + 980
    // The percentage sits under the end of the bar, or right-aligned when the bar is nearly full.
    const pctBox = pct > 85 ? { x: m, y: barY + barH + 16, w: bw, h: 48 } : { x: m + Math.max(0, fillW - 120), y: barY + barH + 16, w: 240, h: 48 }
    return [
      ...h.els,
      display('current', 'value', { x: m, y: top, w: 900, h: 260 }, fmt(c.current, c.prefix, c.unit), s, 230, { upper: false, lineHeight: 1, color: s.color.accentText, fit: { min: 110 } }, step(s, 1, 0)),
      strong('goal', 'goal', { x: m, y: top + 280, w: 900, h: 56 }, `of ${fmt(c.goal, c.prefix, c.unit)}`, s, 44, { weight: 400, color: s.color.muted }, step(s, 1, 1)),
      prose('note', 'note', { x: nx, y: top + 30, w: W - m - nx, h: barY - top - 90 }, c.note, s, 36, { color: s.color.ink }, step(s, 2, 0)),
      rect('track', 'track', { x: m, y: barY, w: bw, h: barH }, { fill: s.color.surface, radius: r }, step(s, 1, 2)),
      rect('fill', 'bar', { x: m, y: barY, w: fillW, h: barH }, { fill: s.color.accent, radius: r }, step(s, 1, 3)),
      strong('pct', 'value', pctBox, `${Math.round(pct)}%`, s, 36, { align: pct > 85 ? 'right' : 'center', color: s.color.accentText }, step(s, 1, 4)),
    ]
  },
}

export const dotShare: Pattern<{ kicker: string; title: string; value: string; share: number; label: string; note: string }> = {
  id: 'dot-share',
  name: 'Dot share',
  intent: 'numbers',
  summary: 'A share made human: a hundred dots with the part that matters filled in.',
  whenToUse: '"1 in 4" facts, survey results and public-health numbers, when a percentage should feel like people rather than a statistic.',
  fields: { kicker: 'Label (1–3 words)', title: 'The finding (≤ 10 words)', value: 'The share in words or numbers, e.g. "1 in 4" (≤ 7 chars)', share: 'Percentage to fill, 0–100', label: 'Who or what it describes (≤ 8 words)', note: 'Why it matters (≤ 18 words)' },
  tags: ['1 in 4', 'percentage', 'dot chart', 'waffle chart', 'icon array', 'share', 'proportion', 'out of 100', 'statistic', 'survey'],
  samples: [
    { kicker: 'The problem', title: 'Most families decide dinner at the last minute', value: '3 in 5', share: 60, label: 'decide what to eat after 5 pm', note: 'Late decisions mean takeaway, waste and stress. That is the moment we want to fix.' },
    { kicker: 'Our planet', title: 'Most of the Earth is covered by water', value: '71%', share: 71, label: 'of the surface is ocean, lakes and rivers', note: 'Yet only about 3% of all that water is fresh enough to drink.' },
    { kicker: 'Engagement', title: 'Who joined the wellbeing programme', value: '1 in 4', share: 25, label: 'employees signed up in month one', note: 'Twice our target. Night-shift teams joined least, so we will add evening sessions.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 80, 2)
    const top = h.y + 50
    const size = Math.min(540, H - m - top)
    const pitch = size / 10
    const d = pitch * 0.72
    const filled = Math.round(Math.max(0, Math.min(100, c.share)))
    const els: Element[] = [...h.els]
    for (let i = 0; i < 100; i++) {
      const x = m + (i % 10) * pitch
      const y = top + Math.floor(i / 10) * pitch
      els.push(ellipse(`dot-${i + 1}`, 'dot', { x, y, w: d, h: d }, { fill: s.color.line }, step(s, 1, 0)))
      if (i < filled) els.push(ellipse(`fill-${i + 1}`, 'dot-filled', { x, y, w: d, h: d }, { fill: s.color.accent }, step(s, 2, Math.floor(i / 10))))
    }
    const x = m + size + 100
    const w = W - m - x
    els.push(
      display('value', 'value', { x, y: top - 10, w, h: 230 }, c.value, s, 200, { upper: false, lineHeight: 1, color: s.color.accentText, fit: { min: 100 } }, step(s, 2, 0)),
      strong('label', 'label', { x, y: top + 240, w, h: 120 }, c.label, s, 44, { fit: { min: 32 } }, step(s, 2, 1)),
      prose('note', 'note', { x, y: top + 380, w, h: Math.max(90, size - 380) }, c.note, s, 32, {}, step(s, 3, 0)),
    )
    return els
  },
}

export const equation: Pattern<{ kicker: string; title: string; terms: { value: string; label: string }[]; op: string; result: { value: string; label: string }; note: string }> = {
  id: 'equation',
  name: 'Equation',
  intent: 'numbers',
  summary: 'A simple sum laid out in boxes, like price × customers = revenue.',
  whenToUse: 'Business models, unit economics, maths and physics formulas and back-of-the-envelope estimates. Two or three inputs and one result.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the sum shows (≤ 8 words)', terms: '2–3 inputs: value (≤ 7 chars) + label (≤ 5 words)', op: 'Operator between inputs: "×", "+", "−" or "÷"', result: 'value (≤ 7 chars) + label (≤ 5 words)', note: 'What the result means (≤ 18 words)' },
  tags: ['equation', 'formula', 'business model', 'unit economics', 'calculation', 'math', 'how we make money', 'revenue model', 'estimate', 'sum'],
  samples: [
    { kicker: 'Business model', title: 'How Pantry makes money', terms: [{ value: '$9', label: 'per family a month' }, { value: '12', label: 'months a year' }, { value: '40k', label: 'families by next year' }], op: '×', result: { value: '$4.3M', label: 'yearly revenue' }, note: 'We need 40,000 families paying monthly, about 1% of planners in our first two cities.' },
    { kicker: 'Physics', title: 'Newton’s second law', terms: [{ value: 'm', label: 'mass in kilograms' }, { value: 'a', label: 'acceleration in m/s²' }], op: '×', result: { value: 'F', label: 'force in newtons' }, note: 'Push a heavier trolley and you need more force for the same speed-up.' },
    { kicker: 'Savings', title: 'What the four-day rota saves', terms: [{ value: '18', label: 'people on the team' }, { value: '6 h', label: 'overtime saved weekly' }, { value: '$45', label: 'cost of an hour' }], op: '×', result: { value: '$4.9k', label: 'saved every week' }, note: 'That is about a quarter of a million dollars a year, without slower replies.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const terms = c.terms.slice(0, 3)
    const count = terms.length + 1
    const opW = 110
    const boxW = (W - 2 * m - terms.length * opW) / count
    const top = h.y + 110
    const boxH = 320
    const els: Element[] = [...h.els]
    const box = (i: number, v: { value: string; label: string }, result: boolean) => {
      const x = m + i * (boxW + opW)
      const ink = result ? s.color.onAccent : s.color.ink
      els.push(
        rect(`box-${i + 1}`, result ? 'result' : 'card', { x, y: top, w: boxW, h: boxH }, { fill: result ? s.color.accent : s.color.surface, radius: s.radius }, step(s, result ? 2 : 1, result ? 0 : i * 2)),
        display(`value-${i + 1}`, 'value', { x: x + 24, y: top + 44, w: boxW - 48, h: 140 }, v.value, s, 110, { align: 'center', valign: 'middle', upper: false, lineHeight: 1.1, color: ink, fit: { min: 52 } }, step(s, result ? 2 : 1, result ? 1 : i * 2)),
        strong(`label-${i + 1}`, 'label', { x: x + 24, y: top + 200, w: boxW - 48, h: 96 }, v.label, s, 32, { align: 'center', weight: 400, color: result ? s.color.onAccent : s.color.muted, fit: { min: 24 } }, step(s, result ? 2 : 1, result ? 1 : i * 2)),
      )
    }
    terms.forEach((t, i) => {
      box(i, t, false)
      const ox = m + i * (boxW + opW) + boxW
      const sign = i < terms.length - 1 ? c.op || '×' : '='
      els.push(display(`op-${i + 1}`, 'operator', { x: ox, y: top + boxH / 2 - 60, w: opW, h: 120 }, sign, s, 96, { align: 'center', valign: 'middle', upper: false, lineHeight: 1, color: s.color.muted, fit: { min: 60 } }, step(s, i < terms.length - 1 ? 1 : 2, i * 2 + 1)))
    })
    box(terms.length, c.result, true)
    els.push(prose('note', 'note', { x: m, y: top + boxH + 50, w: W - 2 * m, h: H - m - top - boxH - 50 }, c.note, s, 34, { color: s.color.ink }, step(s, 3, 0)))
    return els
  },
}
