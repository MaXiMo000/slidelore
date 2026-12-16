import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, chart, columns, display, header, rect, step, strong } from './kit.ts'

export const funnel: Pattern<{ kicker: string; title: string; note: string; stages: { label: string; value: string }[] }> = {
  id: 'funnel',
  name: 'Funnel',
  intent: 'numbers',
  summary: 'Stages that narrow, with the number at each step, so the drop-off is obvious.',
  whenToUse: 'Sales pipelines, sign-up flows, hiring: any process where fewer make it through each step. Three to five stages.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the funnel shows (≤ 8 words)', note: 'The insight, e.g. where the biggest drop is (≤ 18 words)', stages: '3–5 items, widest first: label (≤ 4 words) + value (≤ 7 chars)' },
  tags: ['funnel', 'conversion', 'pipeline', 'drop-off', 'stages', 'signup', 'sales', 'hiring', 'retention'],
  samples: [
    { kicker: 'Conversion', title: 'Where visitors become customers', note: 'The biggest drop is before the second use, so onboarding is our first fix.', stages: [{ label: 'Visited the site', value: '48,000' }, { label: 'Started a trial', value: '6,200' }, { label: 'Used it twice', value: '2,900' }, { label: 'Became customers', value: '1,150' }] },
    { kicker: 'Food chains', title: 'How little energy reaches the top', note: 'About 90% of the energy is lost at every step of a food chain.', stages: [{ label: 'Sunlight on plants', value: '100%' }, { label: 'Stored by plants', value: '1%' }, { label: 'Eaten by herbivores', value: '0.1%' }, { label: 'Reaches predators', value: '0.01%' }] },
    { kicker: 'Hiring', title: 'Our hiring funnel this quarter', note: 'Work samples predict success best, so we will move them earlier.', stages: [{ label: 'Applications', value: '1,240' }, { label: 'Phone screens', value: '210' }, { label: 'Work samples', value: '64' }, { label: 'Offers made', value: '9' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const stages = c.stages.slice(0, 5)
    const els: Element[] = [...h.els, body('note', 'note', { x: m, y: h.y + 4, w: W - 2 * m, h: 50 }, c.note, s, 32, {}, step(s, 0, 2))]
    const top = h.y + 90
    const rowH = Math.min(140, (H - m - top) / Math.max(stages.length, 1))
    const fw = 900
    const cx = m + fw / 2
    const vx = m + fw + 70
    stages.forEach((st, i) => {
      const n = i + 1
      const y = top + i * rowH
      const w = fw * (1 - (i * 0.6) / Math.max(stages.length - 1, 1))
      const mid = y + (rowH - 18) / 2
      els.push(
        rect(`bar-${n}`, 'bar', { x: cx - w / 2, y, w, h: rowH - 18 }, { fill: s.color.accent, opacity: 1 - i * 0.16, radius: Math.min(s.radius, 12) }, step(s, 1, i * 3)),
        display(`value-${n}`, 'value', { x: vx, y: mid - 36, w: 290, h: 76 }, st.value, s, 62, { color: s.color.accentText, upper: false, lineHeight: 1.15, fit: { min: 40 } }, step(s, 1, i * 3 + 1)),
        strong(`label-${n}`, 'label', { x: vx + 300, y: mid - 22, w: W - m - vx - 300, h: 48 }, st.label, s, 34, {}, step(s, 1, i * 3 + 2)),
      )
    })
    return els
  },
}

export const kpiGrid: Pattern<{ kicker: string; title: string; kpis: { value: string; label: string; delta: string }[] }> = {
  id: 'kpi-grid',
  name: 'KPI grid',
  intent: 'numbers',
  summary: 'Four to six metrics as tiles, each with the change since last time.',
  whenToUse: 'Business reviews, dashboards in a deck, project health checks: when several numbers matter equally and each needs its trend.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the metrics add up to (≤ 8 words)', kpis: '4–6 items: value (≤ 7 chars), label (≤ 4 words), delta (≤ 16 chars, e.g. "+12% vs Q2")' },
  tags: ['kpi', 'dashboard', 'metrics', 'scorecard', 'tiles', 'business review', 'health check', 'numbers', 'okr'],
  samples: [
    { kicker: 'Q3 dashboard', title: 'Every number moved the right way', kpis: [{ value: '$4.1M', label: 'annual revenue', delta: '+38% vs Q2' }, { value: '412', label: 'paying teams', delta: '+61 this quarter' }, { value: '131%', label: 'net retention', delta: '+9 points' }, { value: '2.1%', label: 'monthly churn', delta: '−0.4 points' }] },
    { kicker: 'Class results', title: 'How the class did this term', kpis: [{ value: '87%', label: 'average score', delta: '+6% vs last term' }, { value: '29', label: 'students passed', delta: 'out of 30' }, { value: '94%', label: 'homework handed in', delta: '+11% vs last term' }, { value: '12', label: 'science projects', delta: 'a new record' }, { value: '4.6', label: 'lesson rating', delta: 'out of 5' }, { value: '3', label: 'trips taken', delta: 'museum, lab, park' }] },
    { kicker: 'Operations', title: 'Delivery health at a glance', kpis: [{ value: '98.7%', label: 'on time', delta: '+7.5 points' }, { value: '−18%', label: 'cost per order', delta: 'since July' }, { value: '4.8', label: 'customer rating', delta: '11,400 reviews' }, { value: '36 min', label: 'average delivery', delta: '−9 min' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const kpis = c.kpis.slice(0, 6)
    const cols = kpis.length <= 4 ? Math.max(kpis.length, 1) : 3
    const rows = Math.ceil(kpis.length / cols)
    const gap = 32
    const top = h.y + 60
    const tileH = Math.min(320, (H - m * 0.75 - top - (rows - 1) * gap) / Math.max(rows, 1))
    const grid = columns(s, cols, gap)
    const els: Element[] = [...h.els]
    kpis.forEach((k, i) => {
      const { x, w } = grid[i % cols]
      const y = top + Math.floor(i / cols) * (tileH + gap)
      const n = i + 1
      const pad = 40
      els.push(
        rect(`tile-${n}`, 'card', { x, y, w, h: tileH }, { fill: s.color.surface, radius: s.radius }, step(s, 1, i * 4)),
        strong(`label-${n}`, 'label', { x: x + pad, y: y + pad, w: w - 2 * pad, h: 44 }, k.label, s, 32, { weight: 400, color: s.color.muted }, step(s, 1, i * 4 + 1)),
        display(`value-${n}`, 'value', { x: x + pad, y: y + pad + 54, w: w - 2 * pad, h: Math.min(120, tileH - 2 * pad - 54 - 52) }, k.value, s, 104, { upper: false, lineHeight: 1.1, valign: 'middle', fit: { min: 56 } }, step(s, 1, i * 4 + 2)),
        strong(`delta-${n}`, 'delta', { x: x + pad, y: y + tileH - pad - 42, w: w - 2 * pad, h: 42 }, k.delta, s, 32, { color: s.color.accentText }, step(s, 1, i * 4 + 3)),
      )
    })
    return els
  },
}

export const lineTrend: Pattern<{ kicker: string; title: string; labels: string[]; values: number[]; unit: string; note: string }> = {
  id: 'line-trend',
  name: 'Trend line',
  intent: 'numbers',
  summary: 'A line chart of how something changed over time, with what it means beside it.',
  whenToUse: 'Prices, temperatures, users or scores over 5–12 points in time, when the shape of the change is the story. Native chart, editable in PowerPoint.',
  fields: { kicker: 'Label (1–3 words)', title: 'The trend in plain words (≤ 8 words)', labels: '5–12 time labels', values: 'One number per label', unit: 'Unit shown on values (may be empty)', note: 'What the trend means (≤ 25 words)' },
  tags: ['line chart', 'trend', 'over time', 'time series', 'graph', 'history', 'temperature', 'prices', 'growth'],
  samples: [
    { kicker: 'Usage', title: 'Daily active users keep climbing', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'], values: [1.2, 1.5, 1.9, 2.4, 2.8, 3.5, 4.1], unit: 'k', note: 'Growth sped up after the May launch of shared lists, which now bring one in three new users.' },
    { kicker: 'Climate', title: 'Global temperatures are rising', labels: ['1960', '1970', '1980', '1990', '2000', '2010', '2020'], values: [0, 0.03, 0.26, 0.45, 0.61, 0.82, 1.1], unit: '°', note: 'Average warming compared with 1960. The last decade was the warmest on record.' },
    { kicker: 'Support', title: 'Tickets fell after the help centre', labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'], values: [940, 910, 880, 700, 560, 520, 480, 455], unit: '', note: 'Weekly tickets halved within a month of publishing forty answers to common questions.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 2)
    const top = h.y + 50
    const cw = 1220
    const nx = m + cw + 90
    return [
      ...h.els,
      chart('chart', { x: m, y: top, w: cw, h: H - m - top }, s, { type: 'line', labels: c.labels, values: c.values, unit: c.unit, showValues: true, size: 26 }, step(s, 1)),
      body('note', 'note', { x: nx, y: top + 40, w: W - m - nx, h: 380 }, c.note, s, 36, { color: s.color.ink, lineHeight: 1.35 }, step(s, 2)),
    ]
  },
}

export const ranking: Pattern<{ kicker: string; title: string; unit: string; items: { label: string; value: number }[] }> = {
  id: 'ranking',
  name: 'Ranking',
  intent: 'numbers',
  summary: 'A top list as horizontal bars, so the leader and the gaps read at a glance.',
  whenToUse: 'Top products, biggest countries, most-requested features, survey answers. Three to six items, largest first.',
  fields: { kicker: 'Label (1–3 words)', title: 'What is being ranked (≤ 8 words)', unit: 'Unit after each value, e.g. "%" or "k" (may be empty)', items: '3–6 items, largest first: label (≤ 4 words) + value (number)' },
  tags: ['ranking', 'top list', 'leaderboard', 'bar chart', 'horizontal bars', 'survey results', 'comparison', 'top 5', 'most popular'],
  samples: [
    { kicker: 'Feature requests', title: 'What customers asked for most', unit: '%', items: [{ label: 'Offline mode', value: 41 }, { label: 'Shared budgets', value: 27 }, { label: 'Recipe import', value: 18 }, { label: 'Dark theme', value: 9 }, { label: 'Apple Watch app', value: 5 }] },
    { kicker: 'Big rivers', title: 'The longest rivers on Earth', unit: ' km', items: [{ label: 'Nile', value: 6650 }, { label: 'Amazon', value: 6400 }, { label: 'Yangtze', value: 6300 }, { label: 'Mississippi', value: 6275 }] },
    { kicker: 'Regions', title: 'Revenue by region this year', unit: 'M', items: [{ label: 'North America', value: 18.2 }, { label: 'Europe', value: 11.6 }, { label: 'Asia Pacific', value: 7.9 }, { label: 'Latin America', value: 2.4 }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const items = c.items.slice(0, 6)
    const max = Math.max(...items.map((i) => i.value), 1)
    const top = h.y + 70
    const rowH = Math.min(120, (H - m - top) / Math.max(items.length, 1))
    const lw = 460
    const x0 = m + lw + 40
    const span = W - m - x0 - 260
    const fmt = (v: number) => `${v.toLocaleString('en-US')}${c.unit}`
    const els: Element[] = [...h.els]
    items.forEach((it, i) => {
      const n = i + 1
      const y = top + i * rowH
      const bh = Math.min(64, rowH * 0.55)
      const len = Math.max(8, (span * it.value) / max)
      els.push(
        strong(`label-${n}`, 'label', { x: m, y: y + (bh - 44) / 2, w: lw, h: 48 }, it.label, s, 36, {}, step(s, 1, i * 3)),
        rect(`bar-${n}`, 'bar', { x: x0, y, w: len, h: bh }, { fill: s.color.accent, opacity: i === 0 ? 1 : 0.5, radius: Math.min(s.radius, 8) }, step(s, 1, i * 3 + 1)),
        display(`value-${n}`, 'value', { x: x0 + len + 24, y: y + (bh - 56) / 2, w: 236, h: 60 }, fmt(it.value), s, 48, { upper: false, lineHeight: 1.15, color: i === 0 ? s.color.accentText : s.color.ink, fit: { min: 30 } }, step(s, 1, i * 3 + 2)),
      )
    })
    return els
  },
}
