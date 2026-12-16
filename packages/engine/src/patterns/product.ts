import { W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, label, MONO, rect, step, strong } from './kit.ts'

export const featureHero: Pattern<{ kicker: string; title: string; points: string[] }> = {
  id: 'feature-hero',
  name: 'Feature hero',
  intent: 'product',
  summary: 'A feature headline with three proof points next to an abstract product frame.',
  whenToUse: 'Introducing a product or feature. Replace the frame with a real screenshot when you have one.',
  fields: { kicker: 'Feature name or label (1–3 words)', title: 'What it lets people do (≤ 8 words)', points: '3 short benefits (≤ 8 words each)' },
  tags: ['feature', 'product', 'screenshot', 'demo', 'launch', 'app', 'hero', 'benefits', 'introducing'],
  samples: [
    { kicker: 'New · Smart lists', title: 'Your week of meals, shopped in one tap', points: ['Learns what your household eats', 'Finds the cheapest store nearby', 'Checks out before you run out'] },
    { kicker: 'The microscope', title: 'See a world too small for your eyes', points: ['Lenses bend light to magnify', 'Up to 1,000 times larger', 'Reveals cells, pollen and crystals'] },
    { kicker: 'Dashboard 2.0', title: 'Every delivery, live on one screen', points: ['Map of all drivers in real time', 'Alerts before a delivery runs late', 'Exports for finance in one click'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const leftW = 760
    const fx = m + leftW + 100
    const fw = W - m - fx
    const fy = 170
    const fh = 740
    const r = Math.max(s.radius, 12)
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: 240, w: leftW, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: 300, w: leftW, h: 330 }, c.title, s, 92, {}, step(s, 0, 1)),
      rect('frame', 'frame', { x: fx, y: fy, w: fw, h: fh }, { fill: s.color.surface, radius: r }, step(s, 0, 2)),
      rect('frame-bar', 'frame', { x: fx, y: fy, w: fw, h: 64 }, { fill: s.color.line, radius: r }, step(s, 0, 3)),
      rect('frame-hero', 'frame', { x: fx + 48, y: fy + 120, w: fw - 96, h: 240 }, { fill: s.color.accent, radius: Math.min(r, 16) }, step(s, 0, 4)),
    ]
    for (let i = 0; i < 4; i++) els.push(rect(`frame-row-${i + 1}`, 'frame', { x: fx + 48, y: fy + 410 + i * 72, w: (fw - 96) * [0.9, 0.7, 0.8, 0.5][i], h: 28 }, { fill: s.color.line, radius: 14 }, step(s, 0, 5)))
    c.points.slice(0, 3).forEach((p, i) => {
      const y = 680 + i * 76
      els.push(
        ellipse(`dot-${i + 1}`, 'bullet', { x: m, y: y + 14, w: 18, h: 18 }, { fill: s.color.accent }, step(s, i + 1, 0)),
        body(`point-${i + 1}`, 'point', { x: m + 44, y, w: leftW - 44, h: 60 }, p, s, 34, { color: s.color.ink }, step(s, i + 1, 1)),
      )
    })
    return els
  },
}

export const comparisonTable: Pattern<{ kicker: string; title: string; columns: string[]; rows: { feature: string; values: boolean[] }[] }> = {
  id: 'comparison-table',
  name: 'Comparison table',
  intent: 'product',
  summary: 'You versus the alternatives, feature by feature, with filled and empty dots.',
  whenToUse: 'Competitive landscape, plan comparison, option scoring. Put yourself in the first column.',
  fields: { kicker: 'Label (1–3 words)', title: 'The takeaway (≤ 8 words)', columns: '2–4 names, yours first (≤ 14 chars each)', rows: '3–6 rows: feature (≤ 6 words) + one true/false per column' },
  tags: ['comparison', 'competitors', 'competition', 'table', 'matrix', 'feature comparison', 'vs', 'landscape', 'checklist'],
  samples: [
    { kicker: 'Landscape', title: 'The only tool built for small teams', columns: ['Pantry', 'BigCart', 'ListApp'], rows: [{ feature: 'Plans meals automatically', values: [true, false, false] }, { feature: 'Compares store prices', values: [true, true, false] }, { feature: 'Shared family lists', values: [true, false, true] }, { feature: 'One-tap checkout', values: [true, true, false] }, { feature: 'Free plan', values: [true, false, true] }] },
    { kicker: 'Planets', title: 'What makes Earth special', columns: ['Earth', 'Mars', 'Venus'], rows: [{ feature: 'Liquid water on the surface', values: [true, false, false] }, { feature: 'Breathable atmosphere', values: [true, false, false] }, { feature: 'Rocky surface', values: [true, true, true] }, { feature: 'Has a moon', values: [true, true, false] }] },
    { kicker: 'Plans', title: 'What each plan includes', columns: ['Starter', 'Team', 'Business'], rows: [{ feature: 'Unlimited projects', values: [false, true, true] }, { feature: 'Single sign-on', values: [false, false, true] }, { feature: 'Priority support', values: [false, true, true] }, { feature: 'Audit log', values: [false, false, true] }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88)
    const cols = c.columns.slice(0, 4)
    const rows = c.rows.slice(0, 6)
    const top = Math.max(h.y + 40, 380)
    const featW = 820
    const colW = (W - 2 * m - featW) / cols.length
    const rowH = Math.min(96, (1080 - m - top - 80) / rows.length)
    const els: Element[] = [...h.els]
    cols.forEach((name, j) => {
      const x = m + featW + j * colW
      if (j === 0) els.push(rect('highlight', 'highlight', { x: x + 12, y: top - 12, w: colW - 24, h: 80 + rows.length * rowH + 12 }, { fill: s.color.surface, radius: s.radius }, step(s, 0, 2)))
      els.push(strong(`col-${j + 1}`, 'column', { x, y: top, w: colW, h: 56 }, name, s, 34, { align: 'center', color: j === 0 ? s.color.accentText : s.color.ink }, step(s, 0, 3)))
    })
    rows.forEach((r, i) => {
      const y = top + 80 + i * rowH
      const n = i + 1
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, i * 2)),
        body(`feature-${n}`, 'feature', { x: m, y: y + (rowH - 44) / 2, w: featW - 40, h: 48 }, r.feature, s, 34, { color: s.color.ink }, step(s, 1, i * 2 + 1)),
      )
      cols.forEach((_, j) => {
        const on = r.values[j]
        const d = 30
        const x = m + featW + j * colW + colW / 2 - d / 2
        els.push(ellipse(`mark-${n}-${j + 1}`, on ? 'yes' : 'no', { x, y: y + rowH / 2 - d / 2, w: d, h: d }, on ? { fill: j === 0 ? s.color.accent : s.color.ink } : { stroke: { color: s.color.muted, width: 3 } }, step(s, 1, i * 2 + 1)))
      })
    })
    return els
  },
}

export const pricing: Pattern<{ kicker: string; title: string; tiers: { name: string; price: string; period: string; features: string[] }[]; highlight: number }> = {
  id: 'pricing',
  name: 'Pricing',
  intent: 'product',
  summary: 'Three plans side by side with the recommended one lifted.',
  whenToUse: 'Pricing pages in sales decks, packaging proposals, tiered offers. Three tiers; highlight the one you want chosen.',
  fields: { kicker: 'Label (1–3 words)', title: 'The pricing promise (≤ 8 words)', tiers: 'Exactly 3: name (1–2 words), price (≤ 6 chars), period (≤ 12 chars), features (2–4, ≤ 6 words)', highlight: 'Index 0–2 of the recommended tier' },
  tags: ['pricing', 'plans', 'tiers', 'packages', 'price', 'cost', 'subscription', 'offer'],
  samples: [
    { kicker: 'Pricing', title: 'Simple plans that grow with you', tiers: [{ name: 'Starter', price: '$0', period: 'free forever', features: ['3 shared lists', 'Price comparison', 'Mobile app'] }, { name: 'Family', price: '$6', period: 'per month', features: ['Unlimited lists', 'Meal planning', 'One-tap checkout', '5 members'] }, { name: 'Plus', price: '$12', period: 'per month', features: ['Everything in Family', 'Nutrition goals', 'Priority support'] }], highlight: 1 },
    { kicker: 'Tickets', title: 'Museum entry options', tiers: [{ name: 'Day pass', price: '$18', period: 'one visit', features: ['All permanent galleries', 'Audio guide'] }, { name: 'Member', price: '$75', period: 'per year', features: ['Unlimited visits', 'Free special exhibits', 'Members’ evenings'] }, { name: 'Family', price: '$140', period: 'per year', features: ['2 adults, 3 children', 'Everything in Member'] }], highlight: 1 },
    { kicker: 'Proposal', title: 'Three ways we can support you', tiers: [{ name: 'Essentials', price: '$4k', period: 'per month', features: ['Business-hours support', 'Monthly report'] }, { name: 'Growth', price: '$9k', period: 'per month', features: ['24/7 support', 'Weekly report', 'Dedicated manager'] }, { name: 'Enterprise', price: 'Custom', period: 'annual', features: ['Everything in Growth', 'On-site training', 'SLA 99.95%'] }], highlight: 1 },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = Math.max(h.y + 60, 300)
    const els: Element[] = [...h.els]
    columns(s, 3, 40).forEach(({ x, w }, i) => {
      const t = c.tiers[i]
      if (!t) return
      const hi = i === c.highlight
      const y = hi ? top - 24 : top
      const ch = 1080 - m - y
      const n = i + 1
      const pad = 48
      els.push(
        rect(`card-${n}`, 'card', { x, y, w, h: ch }, hi ? { fill: s.color.accent, radius: s.radius } : { fill: s.color.surface, radius: s.radius }, step(s, n, 0)),
        label(`name-${n}`, 'name', { x: x + pad, y: y + pad, w: w - 2 * pad, h: 40 }, t.name, s, { color: hi ? s.color.onAccent : s.color.accentText }, step(s, n, 1)),
        display(`price-${n}`, 'price', { x: x + pad, y: y + pad + 56, w: w - 2 * pad, h: 130 }, t.price, s, 120, { upper: false, lineHeight: 1, color: hi ? s.color.onAccent : s.color.ink, fit: { min: 64 } }, step(s, n, 2)),
        body(`period-${n}`, 'period', { x: x + pad, y: y + pad + 190, w: w - 2 * pad, h: 44 }, t.period, s, 28, { color: hi ? s.color.onAccent : s.color.muted }, step(s, n, 3)),
        hline(`rule-${n}`, 'rule', x + pad, y + pad + 260, w - 2 * pad, hi ? s.color.onAccent : s.color.line, 2, step(s, n, 4)),
      )
      t.features.slice(0, 4).forEach((f, j) => {
        els.push(body(`feature-${n}-${j + 1}`, 'feature', { x: x + pad, y: y + pad + 290 + j * 60, w: w - 2 * pad, h: 52 }, f, s, 32, { color: hi ? s.color.onAccent : s.color.ink }, step(s, n, 5 + j)))
      })
    })
    return els
  },
}

export const codeSnippet: Pattern<{ kicker: string; title: string; note: string; language: string; code: string }> = {
  id: 'code-snippet',
  name: 'Code',
  intent: 'product',
  summary: 'A short piece of code on a calm panel, with the point it proves beside it.',
  whenToUse: 'Developer talks, API launches, teaching programming. Keep it under about 14 lines; show the idea, not the whole file.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the code shows (≤ 8 words)', note: 'Why it matters (≤ 20 words)', language: 'Language name, e.g. "TypeScript"', code: 'The code, up to about 14 lines; spacing is kept exactly' },
  tags: ['code', 'snippet', 'developer', 'api', 'programming', 'example', 'terminal', 'engineering', 'tech talk'],
  samples: [
    { kicker: 'Developer API', title: 'A week of meals in three lines', note: 'One call plans the week and fills the basket at the cheapest store nearby.', language: 'TypeScript', code: 'import { Pantry } from "@pantry/sdk"\n\nconst pantry = new Pantry({ key: process.env.PANTRY_KEY })\n\nconst plan = await pantry.plan({\n  people: 4,\n  days: 7,\n  avoid: ["peanuts"],\n})\n\nawait pantry.checkout(plan.basket)' },
    { kicker: 'Lesson 3', title: 'Repeating work with a loop', note: 'The loop runs once for each number, so five lines of code print fifty times table rows.', language: 'Python', code: 'for table in range(1, 6):\n    for n in range(1, 11):\n        print(f"{table} × {n} = {table * n}")\n    print()' },
    { kicker: 'Data', title: 'The query behind the churn number', note: 'Customers who paid last month but not this month, as a share of last month.', language: 'SQL', code: 'select\n  count(*) filter (where not paid_now)\n    / count(*)::float as churn\nfrom (\n  select id,\n    bool_or(month = current_month) as paid_now\n  from payments\n  where month >= current_month - 1\n  group by id\n) t;' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const lw = 560
    const px = m + lw + 80
    const pw = W - m - px
    const ph = 1080 - 2 * m
    const r = Math.max(s.radius, 12)
    return [
      label('kicker', 'kicker', { x: m, y: m + 40, w: lw, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: m + 104, w: lw, h: 340 }, c.title, s, 80, {}, step(s, 0, 1)),
      body('note', 'note', { x: m, y: m + 480, w: lw, h: 260 }, c.note, s, 34, {}, step(s, 0, 2)),
      rect('panel', 'panel', { x: px, y: m, w: pw, h: ph }, { fill: s.color.surface, radius: r }, step(s, 1, 0)),
      label('language', 'language', { x: px + 48, y: m + 36, w: pw - 96, h: 36 }, c.language, s, { color: s.color.muted, align: 'right' }, step(s, 1, 1)),
      { id: 'code', role: 'code', kind: 'text', box: { x: px + 48, y: m + 96, w: pw - 96, h: ph - 140 }, text: c.code, anim: step(s, 1, 2), style: { font: MONO, size: 32, weight: 400, color: s.color.ink, lineHeight: 1.5, pre: true, fit: { min: 20 } } },
    ]
  },
}
