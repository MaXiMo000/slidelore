import { W, type Element, type Pattern } from '../spec.ts'
import { body, chart, columns, display, header, hline, label, step, strong } from './kit.ts'

type Stat = { value: string; label: string; note: string }

export const bigNumber: Pattern<{ kicker: string; number: string; label: string; context: string }> = {
  id: 'big-number',
  headline: 'label',
  name: 'Big number',
  intent: 'numbers',
  summary: 'One number, huge, with what it means and why it matters.',
  whenToUse: 'When a single metric carries the point: traction, a result, a surprising fact. Once or twice per deck so it keeps its punch.',
  fields: { kicker: 'Label (1–3 words)', number: 'The number with its unit, e.g. "3.4×", "71%", "$4.1M" (≤ 6 characters reads best)', label: 'What the number is (≤ 8 words)', context: 'Why it matters or how it compares (≤ 20 words)' },
  tags: ['metric', 'kpi', 'stat', 'statistic', 'traction', 'result', 'number', 'growth', 'fact'],
  samples: [
    { kicker: 'Traction', number: '3.4×', label: 'revenue growth in twelve months', context: 'From $1.2M to $4.1M ARR with the same sales team of four.' },
    { kicker: 'Did you know', number: '71%', label: 'of Earth is covered by ocean', context: 'Yet more than 80% of the ocean floor has never been mapped in detail.' },
    { kicker: 'Q3 results', number: '98.7%', label: 'on-time delivery', context: 'Up from 91.2% after the new routing system went live in July.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('number', 'number', { x: m - 12, y: 210, w: W - 2 * m, h: 400 }, c.number, s, 380, { color: s.color.accentText, lineHeight: 1, valign: 'bottom', upper: false, fit: { min: 200 } }, step(s, 0, 1)),
      strong('label', 'label', { x: m, y: 640, w: 1400, h: 90 }, c.label, s, 60, { lineHeight: 1.15 }, step(s, 1)),
      body('context', 'context', { x: m, y: 770, w: 1050, h: 150 }, c.context, s, 36, {}, step(s, 2)),
    ]
  },
}

export const statTrio: Pattern<{ kicker: string; title: string; stats: Stat[] }> = {
  id: 'stat-trio',
  name: 'Stat trio',
  intent: 'numbers',
  summary: 'Three numbers side by side that together tell one story.',
  whenToUse: 'Highlights of a quarter, proof points for a pitch, or three facts that frame a topic. Keep labels parallel.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the three numbers prove (≤ 8 words)', stats: 'Exactly 3 items: value (≤ 6 chars), label (≤ 5 words), note (≤ 12 words)' },
  tags: ['metrics', 'kpis', 'numbers', 'highlights', 'stats', 'results', 'scorecard', 'traction'],
  samples: [
    { kicker: 'Traction', title: 'Customers stay, and they spend more', stats: [{ value: '412', label: 'paying teams', note: 'Up from 96 a year ago' }, { value: '131%', label: 'net revenue retention', note: 'Teams expand into new departments' }, { value: '2.1%', label: 'monthly churn', note: 'Half the category average' }] },
    { kicker: 'Our planet', title: 'Water, by the numbers', stats: [{ value: '97%', label: 'is salt water', note: 'Oceans and salty lakes' }, { value: '2%', label: 'is frozen', note: 'Ice caps and glaciers' }, { value: '1%', label: 'is fresh and liquid', note: 'Rivers, lakes and groundwater' }] },
    { kicker: 'Q3 highlights', title: 'A strong quarter for operations', stats: [{ value: '98.7%', label: 'on-time delivery', note: 'Best quarter on record' }, { value: '−18%', label: 'cost per order', note: 'Thanks to route batching' }, { value: '4.8', label: 'customer rating', note: 'From 11,400 reviews' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const els: Element[] = [...h.els]
    const top = Math.max(h.y + 80, 520)
    columns(s, 3).forEach(({ x, w }, i) => {
      const st = c.stats[i]
      if (!st) return
      const n = i + 1
      els.push(
        hline(`rule-${n}`, 'rule', x, top, w, s.color.accent, 4, step(s, n, 0)),
        display(`value-${n}`, 'value', { x, y: top + 36, w, h: 190 }, st.value, s, 170, { upper: false, lineHeight: 1, fit: { min: 90 } }, step(s, n, 1)),
        strong(`label-${n}`, 'label', { x, y: top + 240, w, h: 60 }, st.label, s, 40, {}, step(s, n, 2)),
        body(`note-${n}`, 'note', { x, y: top + 310, w, h: 100 }, st.note, s, 32, {}, step(s, n, 3)),
      )
    })
    return els
  },
}

export const beforeAfter: Pattern<{ kicker: string; title: string; before: { value: string; label: string }; after: { value: string; label: string }; note: string }> = {
  id: 'before-after',
  name: 'Before / after',
  intent: 'numbers',
  summary: 'The same measure before and after a change, with the jump made obvious.',
  whenToUse: 'Showing the effect of a product, a fix or an experiment. The "after" is the hero.',
  fields: { kicker: 'Label (1–3 words)', title: 'The change in plain words (≤ 8 words)', before: 'value (≤ 7 chars) + label (≤ 5 words)', after: 'value (≤ 7 chars) + label (≤ 5 words)', note: 'How or why it changed (≤ 18 words)' },
  tags: ['before after', 'comparison', 'improvement', 'impact', 'change', 'delta', 'case study', 'result'],
  samples: [
    { kicker: 'Impact', title: 'Month-end close, before and after', before: { value: '9 days', label: 'with spreadsheets' }, after: { value: '2 days', label: 'with Ledgerly' }, note: 'Finance teams reconcile as they go instead of all at once.' },
    { kicker: 'Experiment', title: 'Plants with and without light', before: { value: '3 cm', label: 'in a dark cupboard' }, after: { value: '14 cm', label: 'on the windowsill' }, note: 'Same seeds, same water, two weeks. Only the light changed.' },
    { kicker: 'Support', title: 'Response times after the new triage', before: { value: '11 h', label: 'median first reply' }, after: { value: '38 min', label: 'median first reply' }, note: 'Urgent tickets are routed first and simple ones answered by templates.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title)
    const half = (W - 2 * m - 120) / 2
    const top = Math.max(h.y + 70, 460)
    const right = m + half + 120
    return [
      ...h.els,
      label('before-tag', 'tag', { x: m, y: top, w: half, h: 40 }, 'Before', s, { color: s.color.muted }, step(s, 1, 0)),
      display('before-value', 'value', { x: m, y: top + 50, w: half, h: 220 }, c.before.value, s, 190, { color: s.color.muted, upper: false, lineHeight: 1, fit: { min: 100 } }, step(s, 1, 1)),
      body('before-label', 'label', { x: m, y: top + 290, w: half, h: 60 }, c.before.label, s, 36, {}, step(s, 1, 2)),
      label('after-tag', 'tag', { x: right, y: top, w: half, h: 40 }, 'After', s, {}, step(s, 2, 0)),
      display('after-value', 'value', { x: right, y: top + 50, w: half, h: 220 }, c.after.value, s, 190, { color: s.color.accentText, upper: false, lineHeight: 1, fit: { min: 100 } }, step(s, 2, 1)),
      strong('after-label', 'label', { x: right, y: top + 290, w: half, h: 60 }, c.after.label, s, 36, { weight: 400 }, step(s, 2, 2)),
      body('note', 'note', { x: m, y: top + 400, w: 1300, h: 100 }, c.note, s, 32, {}, step(s, 3)),
    ]
  },
}

export const growthChart: Pattern<{ kicker: string; title: string; labels: string[]; values: number[]; unit: string; callout: { value: string; label: string } }> = {
  id: 'growth-chart',
  name: 'Growth chart',
  intent: 'numbers',
  summary: 'A clean bar chart of growth over time with the headline number called out.',
  whenToUse: 'Revenue, users or any metric over 4–8 periods where the trend is the point. Native chart, editable in PowerPoint.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the trend shows (≤ 8 words)', labels: '4–8 period names, e.g. quarters', values: 'One number per label', unit: 'Unit appended to bar values, e.g. "k" or "%" (may be empty)', callout: 'Headline value (≤ 6 chars) + label (≤ 6 words)' },
  tags: ['chart', 'bar chart', 'growth', 'revenue', 'trend', 'over time', 'traction', 'graph', 'mrr', 'users'],
  samples: [
    { kicker: 'Growth', title: 'Revenue has doubled twice this year', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [120, 210, 340, 520], unit: 'k', callout: { value: '+333%', label: 'revenue since Q1' } },
    { kicker: 'Population', title: 'World population is still rising', labels: ['1950', '1970', '1990', '2010', '2030'], values: [2.5, 3.7, 5.3, 6.9, 8.5], unit: 'B', callout: { value: '8.5B', label: 'projected by 2030' } },
    { kicker: 'Adoption', title: 'Teams using the new dashboard', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], values: [12, 19, 31, 44, 58, 73], unit: '', callout: { value: '73', label: 'teams by June' } },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88)
    const top = Math.max(h.y + 60, 400)
    const chartW = 1100
    return [
      ...h.els,
      chart('chart', { x: m, y: top, w: chartW, h: 1080 - top - m }, s, { type: 'bar', labels: c.labels, values: c.values, unit: c.unit, showValues: true }, step(s, 1)),
      display('callout-value', 'value', { x: m + chartW + 100, y: top + 80, w: W - 2 * m - chartW - 100, h: 200 }, c.callout.value, s, 160, { color: s.color.accentText, upper: false, lineHeight: 1, fit: { min: 80 } }, step(s, 2, 0)),
      body('callout-label', 'label', { x: m + chartW + 100, y: top + 300, w: W - 2 * m - chartW - 100, h: 120 }, c.callout.label, s, 36, { color: s.color.ink }, step(s, 2, 1)),
    ]
  },
}

export const donutShare: Pattern<{ kicker: string; title: string; value: number; label: string; body: string }> = {
  id: 'donut-share',
  name: 'Donut share',
  intent: 'numbers',
  summary: 'A single share of a whole shown as a donut, with the explanation beside it.',
  whenToUse: 'Market share, completion, survey results: any "X out of 100" that people should feel visually.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the share means (≤ 8 words)', value: 'Percentage 0–100', label: 'What the percentage is of (≤ 6 words)', body: 'Explanation (≤ 25 words)' },
  tags: ['percentage', 'share', 'donut', 'pie', 'part of whole', 'survey', 'proportion', 'completion'],
  samples: [
    { kicker: 'Survey', title: 'Most teams still plan in spreadsheets', value: 64, label: 'of 1,200 teams surveyed', body: 'Spreadsheets are flexible but break when more than five people edit the same plan.' },
    { kicker: 'Energy', title: 'How much of the light reaches the ground', value: 48, label: 'of sunlight reaches the surface', body: 'The rest is reflected by clouds or absorbed by the atmosphere on the way down.' },
    { kicker: 'Rollout', title: 'Migration is nearly done', value: 82, label: 'of accounts moved', body: 'The remaining accounts are large enterprises scheduled for weekend windows.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const size = 640
    const cx = m
    const cy = (1080 - size) / 2 + 30
    const textX = m + size + 140
    const textW = W - m - textX
    return [
      label('kicker', 'kicker', { x: textX, y: 250, w: textW, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: textX, y: 310, w: textW, h: 320 }, c.title, s, 88, {}, step(s, 0, 1)),
      body('body', 'body', { x: textX, y: 660, w: textW, h: 170 }, c.body, s, 34, {}, step(s, 2)),
      chart('chart', { x: cx, y: cy, w: size, h: size }, s, { type: 'donut', labels: [c.label], values: [c.value] }, step(s, 1, 0)),
      display('value', 'value', { x: cx, y: cy + size / 2 - 105, w: size, h: 150 }, `${c.value}%`, s, 140, { align: 'center', upper: false, lineHeight: 1, fit: { min: 80 } }, step(s, 1, 1)),
      body('label', 'label', { x: cx + 110, y: cy + size / 2 + 55, w: size - 220, h: 80 }, c.label, s, 28, { align: 'center', lineHeight: 1.25 }, step(s, 1, 2)),
    ]
  },
}
