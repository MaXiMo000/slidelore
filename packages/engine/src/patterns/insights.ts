import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, chart, columns, display, ellipse, header, label, prose, rect, step, strong } from './kit.ts'

export const rating: Pattern<{ kicker: string; title: string; score: string; outOf: string; count: string; bars: { label: string; share: number }[] }> = {
  id: 'rating',
  name: 'Rating',
  intent: 'numbers',
  summary: 'An average score in big type with the spread of ratings beside it.',
  whenToUse: 'Customer reviews, course feedback, survey scores and app ratings, when both the average and the spread matter.',
  fields: { kicker: 'Label (1–3 words)', title: 'What people rated (≤ 8 words)', score: 'The average, e.g. "4.8" (≤ 4 chars)', outOf: 'The scale, e.g. "out of 5" (≤ 4 words)', count: 'How many ratings (≤ 5 words)', bars: '3–5 items, best first: label (≤ 2 words) + share (0–100)' },
  tags: ['rating', 'reviews', 'stars', 'score', 'customer satisfaction', 'csat', 'feedback', 'survey', 'app store', 'average'],
  samples: [
    { kicker: 'Reviews', title: 'Families love planning with Pantry', score: '4.8', outOf: 'out of 5', count: 'from 11,400 reviews', bars: [{ label: '5 stars', share: 84 }, { label: '4 stars', share: 11 }, { label: '3 stars', share: 3 }, { label: '2 stars', share: 1 }, { label: '1 star', share: 1 }] },
    { kicker: 'Class feedback', title: 'How you rated the science unit', score: '4.5', outOf: 'out of 5', count: 'from 28 students', bars: [{ label: 'Loved it', share: 61 }, { label: 'Liked it', share: 29 }, { label: 'It was okay', share: 10 }] },
    { kicker: 'Support', title: 'Customer satisfaction this quarter', score: '96%', outOf: 'satisfied', count: 'from 3,180 surveys', bars: [{ label: 'Very happy', share: 78 }, { label: 'Happy', share: 18 }, { label: 'Neutral', share: 3 }, { label: 'Unhappy', share: 1 }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = h.y + 50
    const bars = c.bars.slice(0, 5)
    const rx = m + 640
    const lw = 230
    const tx = rx + lw + 24
    const tw = W - m - tx - 130
    const rowH = Math.min(110, (H - m - top) / Math.max(bars.length, 1))
    const r = Math.min(s.radius, 14)
    const els: Element[] = [
      ...h.els,
      display('score', 'value', { x: m, y: top, w: 580, h: 280 }, c.score, s, 250, { upper: false, lineHeight: 1, color: s.color.accentText, fit: { min: 120 } }, step(s, 1, 0)),
      strong('out-of', 'unit', { x: m, y: top + 290, w: 580, h: 60 }, c.outOf, s, 46, { weight: 400 }, step(s, 1, 1)),
      body('count', 'count', { x: m, y: top + 360, w: 580, h: 50 }, c.count, s, 34, {}, step(s, 1, 2)),
    ]
    bars.forEach((b, i) => {
      const n = i + 1
      const p = Math.max(0, Math.min(100, b.share))
      const mid = top + i * rowH + rowH / 2
      els.push(
        strong(`label-${n}`, 'label', { x: rx, y: mid - 24, w: lw, h: 48 }, b.label, s, 34, { weight: 400, fit: { min: 24 } }, step(s, 2, i)),
        rect(`track-${n}`, 'track', { x: tx, y: mid - 16, w: tw, h: 32 }, { fill: s.color.surface, radius: r }, step(s, 2, i)),
        rect(`bar-${n}`, 'bar', { x: tx, y: mid - 16, w: Math.max(6, (tw * p) / 100), h: 32 }, { fill: s.color.accent, opacity: i === 0 ? 1 : 0.55, radius: r }, step(s, 2, i)),
        strong(`pct-${n}`, 'value', { x: tx + tw + 20, y: mid - 24, w: 110, h: 48 }, `${Math.round(p)}%`, s, 34, { align: 'right', color: i === 0 ? s.color.accentText : s.color.ink, fit: { min: 24 } }, step(s, 2, i)),
      )
    })
    return els
  },
}

export const abTest: Pattern<{ kicker: string; title: string; a: { name: string; value: string; detail: string }; b: { name: string; value: string; detail: string }; winner: string; lift: string; note: string }> = {
  id: 'ab-test',
  name: 'A/B test',
  intent: 'numbers',
  summary: 'Two versions side by side with their results, the winner marked and the lift called out.',
  whenToUse: 'Experiment results, pilot versus control, old versus new process: any test with two arms and one number that decides it.',
  fields: { kicker: 'Label (1–3 words)', title: 'What was tested (≤ 8 words)', a: 'name (≤ 3 words), value (≤ 6 chars), detail (≤ 10 words)', b: 'Same shape as a', winner: '"a", "b" or "none"', lift: 'The difference, e.g. "+18%" (≤ 12 chars)', note: 'What you will do next (≤ 16 words)' },
  tags: ['a/b test', 'ab test', 'experiment', 'split test', 'variant', 'control', 'pilot', 'results', 'conversion', 'lift'],
  samples: [
    { kicker: 'Experiment', title: 'Which onboarding gets families planning', a: { name: 'Version A', value: '31%', detail: 'Empty plan, pick dinners yourself' }, b: { name: 'Version B', value: '47%', detail: 'Plan pre-filled from three questions' }, winner: 'b', lift: '+16 points', note: 'We ship version B to everyone next week and test the questions next.' },
    { kicker: 'Our test', title: 'Do plants grow faster with music?', a: { name: 'Quiet shelf', value: '9 cm', detail: 'Ten bean plants, no music' }, b: { name: 'Music shelf', value: '9.4 cm', detail: 'Ten bean plants, classical music all day' }, winner: 'none', lift: '+0.4 cm', note: 'The difference is too small to be sure. We will repeat it with more plants.' },
    { kicker: 'Pilot', title: 'Four-day rota against the usual week', a: { name: 'Usual week', value: '58 min', detail: 'Average first reply time' }, b: { name: 'Four-day rota', value: '41 min', detail: 'Average first reply time' }, winner: 'b', lift: '29% faster', note: 'Roll the rota out to all support teams from September.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = h.y + 60
    const cardH = 390
    const [left, right] = columns(s, 2, 72)
    const els: Element[] = [...h.els]
    const card = (side: { name: string; value: string; detail: string }, col: { x: number; w: number }, key: 'a' | 'b', n: number) => {
      const win = c.winner.trim().toLowerCase() === key
      const pad = 48
      els.push(
        rect(`card-${key}`, 'card', { x: col.x, y: top, w: col.w, h: cardH }, { fill: s.color.surface, radius: s.radius, stroke: win ? { color: s.color.accent, width: 5 } : undefined }, step(s, n, 0)),
        label(`name-${key}`, 'label', { x: col.x + pad, y: top + pad, w: col.w - 2 * pad - 260, h: 40 }, side.name, s, { color: win ? s.color.accentText : s.color.muted }, step(s, n, 1)),
        display(`value-${key}`, 'value', { x: col.x + pad, y: top + 110, w: col.w - 2 * pad, h: 160 }, side.value, s, 150, { upper: false, lineHeight: 1.05, fit: { min: 72 } }, step(s, n, 2)),
        prose(`detail-${key}`, 'detail', { x: col.x + pad, y: top + 280, w: col.w - 2 * pad, h: cardH - 300 }, side.detail, s, 32, {}, step(s, n, 3)),
      )
      if (win) {
        els.push(
          rect('lift-chip', 'chip', { x: col.x + col.w - pad - 240, y: top + pad - 10, w: 240, h: 60 }, { fill: s.color.accent, radius: Math.min(s.radius, 30) }, step(s, 3, 0)),
          strong('lift', 'chip-label', { x: col.x + col.w - pad - 230, y: top + pad, w: 220, h: 40 }, c.lift, s, 30, { align: 'center', color: s.color.onAccent, fit: { min: 24 } }, step(s, 3, 0)),
        )
      }
    }
    card(c.a, left, 'a', 1)
    card(c.b, right, 'b', 2)
    if (!['a', 'b'].includes(c.winner.trim().toLowerCase())) {
      els.push(strong('lift', 'value', { x: m, y: top + cardH + 30, w: W - 2 * m, h: 52 }, c.lift, s, 40, { color: s.color.accentText }, step(s, 3, 0)))
    }
    const ny = top + cardH + (['a', 'b'].includes(c.winner.trim().toLowerCase()) ? 40 : 100)
    els.push(prose('note', 'note', { x: m, y: ny, w: W - 2 * m, h: H - m - ny }, c.note, s, 34, { color: s.color.ink }, step(s, 3, 1)))
    return els
  },
}

export const trendTiles: Pattern<{ kicker: string; title: string; metrics: { label: string; value: string; change: string; series: number[] }[] }> = {
  id: 'trend-tiles',
  name: 'Trend tiles',
  intent: 'numbers',
  summary: 'Two to four headline numbers, each with a small line of how it has moved.',
  whenToUse: 'Monthly business reviews, dashboards and investor updates, when the direction of each number matters as much as its value.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the numbers add up to (≤ 8 words)', metrics: '2–4 items: label (≤ 3 words), value (≤ 7 chars), change (≤ 14 chars), series (4–12 numbers, oldest first)' },
  tags: ['sparkline', 'trend', 'metrics', 'kpi', 'dashboard', 'monthly review', 'investor update', 'numbers', 'tiles', 'growth'],
  samples: [
    { kicker: 'Monthly update', title: 'Every number is heading the right way', metrics: [{ label: 'Paying families', value: '41.2k', change: '+9% this month', series: [22, 24, 27, 29, 33, 36, 38, 41] }, { label: 'Weekly plans', value: '118k', change: '+12% this month', series: [60, 66, 71, 80, 88, 97, 105, 118] }, { label: 'Monthly churn', value: '2.1%', change: '−0.4 points', series: [3.4, 3.2, 3.0, 2.8, 2.6, 2.5, 2.3, 2.1] }] },
    { kicker: 'Our weather station', title: 'Three weeks of measurements', metrics: [{ label: 'Temperature', value: '18 °C', change: 'warmer each week', series: [12, 13, 13, 15, 16, 17, 18] }, { label: 'Rainfall', value: '42 mm', change: 'wettest in week 2', series: [5, 9, 14, 12, 4, 2, 1] }, { label: 'Wind speed', value: '11 km/h', change: 'calmer lately', series: [22, 19, 18, 15, 14, 12, 11] }] },
    { kicker: 'Operations', title: 'Delivery health over the last quarter', metrics: [{ label: 'On time', value: '98.7%', change: '+7.5 points', series: [91, 92, 94, 95, 96, 97, 98.7] }, { label: 'Cost per order', value: '$3.10', change: '−18% since July', series: [3.8, 3.7, 3.6, 3.4, 3.3, 3.2, 3.1] }, { label: 'Rating', value: '4.8', change: '11,400 reviews', series: [4.4, 4.5, 4.5, 4.6, 4.7, 4.7, 4.8] }, { label: 'Orders', value: '212k', change: '+31% this quarter', series: [140, 150, 162, 171, 185, 198, 212] }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const metrics = c.metrics.slice(0, 4)
    const top = h.y + 60
    const tileH = H - m - top
    const pad = 40
    const els: Element[] = [...h.els]
    columns(s, Math.max(metrics.length, 1), 32).forEach(({ x, w }, i) => {
      const t = metrics[i]
      if (!t) return
      const n = i + 1
      const series = t.series.slice(0, 12)
      els.push(
        rect(`tile-${n}`, 'card', { x, y: top, w, h: tileH }, { fill: s.color.surface, radius: s.radius }, step(s, 1, i * 4)),
        strong(`label-${n}`, 'label', { x: x + pad, y: top + pad, w: w - 2 * pad, h: 46 }, t.label, s, 34, { weight: 400, color: s.color.muted, fit: { min: 26 } }, step(s, 1, i * 4 + 1)),
        display(`value-${n}`, 'value', { x: x + pad, y: top + pad + 60, w: w - 2 * pad, h: 130 }, t.value, s, 110, { upper: false, lineHeight: 1.1, fit: { min: 56 } }, step(s, 1, i * 4 + 2)),
        strong(`change-${n}`, 'delta', { x: x + pad, y: top + pad + 200, w: w - 2 * pad, h: 46 }, t.change, s, 32, { color: s.color.accentText, fit: { min: 24 } }, step(s, 1, i * 4 + 3)),
        chart(`spark-${n}`, { x: x + pad, y: top + pad + 270, w: w - 2 * pad, h: Math.max(120, tileH - pad * 2 - 270) }, s, { type: 'line', labels: series.map(() => ''), values: series, showValues: false, size: 24 }, step(s, 2, i)),
      )
    })
    return els
  },
}

export const themes: Pattern<{ kicker: string; title: string; unit: string; themes: { name: string; count: number }[] }> = {
  id: 'themes',
  name: 'Feedback themes',
  intent: 'story',
  summary: 'What people said most, as themes sized by how often they came up.',
  whenToUse: 'Survey comments, interview findings, retro notes and support tickets: when you have grouped open feedback into themes.',
  fields: { kicker: 'Label (1–3 words)', title: 'The finding in one line (≤ 8 words)', unit: 'What the counts are, e.g. "mentions" (1 word)', themes: '4–8 items, most common first: name (≤ 3 words) + count' },
  tags: ['themes', 'feedback', 'word cloud', 'survey comments', 'user research', 'interviews', 'findings', 'voice of customer', 'insights', 'retro'],
  samples: [
    { kicker: 'User research', title: 'What families told us in 40 interviews', unit: 'mentions', themes: [{ name: 'Saves time', count: 31 }, { name: 'Less food waste', count: 24 }, { name: 'Picky eaters', count: 18 }, { name: 'Budget worries', count: 15 }, { name: 'Shared shopping', count: 11 }, { name: 'Recipe ideas', count: 8 }] },
    { kicker: 'Class survey', title: 'What you enjoyed most this term', unit: 'votes', themes: [{ name: 'Experiments', count: 19 }, { name: 'Field trip', count: 14 }, { name: 'Group projects', count: 9 }, { name: 'Quizzes', count: 6 }] },
    { kicker: 'Retro', title: 'What the team said about the launch', unit: 'notes', themes: [{ name: 'Clear goals', count: 22 }, { name: 'Late design changes', count: 17 }, { name: 'Great teamwork', count: 15 }, { name: 'Too many meetings', count: 12 }, { name: 'Testing was rushed', count: 9 }, { name: 'Good launch day', count: 8 }, { name: 'Unclear owners', count: 6 }, { name: 'Fun', count: 4 }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const list = c.themes.slice(0, 8)
    const max = Math.max(...list.map((t) => t.count), 1)
    const top = h.y + 60
    const cols = list.length > 4 ? 2 : 1
    const perCol = Math.ceil(list.length / cols)
    const rowH = Math.min(150, (H - m - top) / Math.max(perCol, 1))
    const grid = columns(s, cols, 96)
    const els: Element[] = [...h.els]
    list.forEach((t, i) => {
      const n = i + 1
      const { x, w } = grid[Math.floor(i / perCol)]
      const y = top + (i % perCol) * rowH
      const k = t.count / max
      const size = Math.round(44 + 52 * k)
      els.push(
        display(`theme-${n}`, 'theme', { x, y: y + 4, w: w - 220, h: rowH - 8 }, t.name, s, size, { valign: 'middle', lineHeight: 1.05, color: i < 2 ? s.color.accentText : s.color.ink, fit: { min: 34 } }, step(s, 1, i)),
        body(`count-${n}`, 'count', { x: x + w - 200, y: y + (rowH - 46) / 2, w: 200, h: 46 }, `${t.count} ${c.unit}`, s, 32, { align: 'right', fit: { min: 24 } }, step(s, 1, i)),
      )
    })
    return els
  },
}

export const milestone: Pattern<{ kicker: string; value: string; label: string; date: string; thanks: string }> = {
  id: 'milestone',
  name: 'Milestone',
  intent: 'story',
  headline: 'label',
  summary: 'A celebration slide: the number you just reached, when, and a thank-you.',
  whenToUse: 'User or revenue milestones, anniversaries, record results and team wins: a moment to pause and celebrate in a talk.',
  fields: { kicker: 'Label, e.g. "We did it" (1–3 words)', value: 'The milestone number (≤ 7 chars)', label: 'What it counts (≤ 8 words)', date: 'When it happened (≤ 6 words)', thanks: 'Who to thank (≤ 18 words)' },
  tags: ['milestone', 'celebration', 'achievement', 'record', 'we did it', 'anniversary', 'win', 'announcement', 'thank you', 'goal reached'],
  samples: [
    { kicker: 'We did it', value: '10,000', label: 'families now plan their week with Pantry', date: 'Reached on 3 March 2026', thanks: 'Thank you to every family who shared a list with a friend. You built this with us.' },
    { kicker: 'Class record', value: '500', label: 'books read by our class this year', date: 'Reached on Friday', thanks: 'Well done everyone, and thank you to the parents who read along at home.' },
    { kicker: 'Milestone', value: '1M', label: 'deliveries without a single lost parcel', date: 'Reached in our third year', thanks: 'Thank you to the drivers, the warehouse teams and everyone who kept us on time.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    // Confetti: fixed positions along the top and bottom edges, clear of the text.
    const bits: [number, number, number, boolean][] = [[0.06, 0.07, 22, true], [0.16, 0.12, 14, false], [0.27, 0.05, 18, true], [0.41, 0.1, 12, false], [0.58, 0.06, 20, true], [0.7, 0.12, 14, false], [0.83, 0.05, 18, true], [0.93, 0.1, 12, false],
      [0.05, 0.9, 16, false], [0.14, 0.95, 22, true], [0.3, 0.92, 12, false], [0.46, 0.96, 18, true], [0.6, 0.91, 14, false], [0.74, 0.95, 22, true], [0.88, 0.9, 16, false], [0.96, 0.95, 12, true]]
    const els: Element[] = bits.map(([fx, fy, size, round], i) => {
      const box = { x: fx * W - size / 2, y: fy * H - size / 2, w: size, h: round ? size : size * 2.2 }
      const look = { fill: i % 3 === 0 ? s.color.accent : s.color.line, opacity: i % 3 === 0 ? 0.9 : 1 }
      return round ? ellipse(`confetti-${i + 1}`, 'confetti', box, look, step(s, 1, 0)) : rect(`confetti-${i + 1}`, 'confetti', box, { ...look, radius: 3 }, step(s, 1, 0))
    })
    els.push(
      label('kicker', 'kicker', { x: m, y: 200, w: W - 2 * m, h: 40 }, c.kicker, s, { align: 'center' }, step(s, 0, 0)),
      display('value', 'value', { x: m, y: 250, w: W - 2 * m, h: 300 }, c.value, s, 280, { align: 'center', valign: 'middle', upper: false, lineHeight: 1, color: s.color.accentText, fit: { min: 140 } }, step(s, 0, 1)),
      display('label', 'title', { x: m + 100, y: 570, w: W - 2 * m - 200, h: 150 }, c.label, s, 64, { align: 'center' }, step(s, 0, 2)),
      body('date', 'date', { x: m, y: 735, w: W - 2 * m, h: 46 }, c.date, s, 34, { align: 'center' }, step(s, 0, 3)),
      prose('thanks', 'thanks', { x: m + 240, y: 800, w: W - 2 * m - 480, h: 140 }, c.thanks, s, 34, { align: 'center', color: s.color.ink }, step(s, 2, 0)),
    )
    return els
  },
}
