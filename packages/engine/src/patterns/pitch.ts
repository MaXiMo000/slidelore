import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, initials, label, prose, rect, step, strong, vline } from './kit.ts'

type Point = { heading: string; body: string }

export const solution: Pattern<{ kicker: string; title: string; points: Point[] }> = {
  id: 'solution',
  name: 'Solution',
  intent: 'story',
  summary: 'Your answer to the problem in big type, with three ways it works beside it.',
  whenToUse: 'Right after the problem slide in a pitch, proposal or project kick-off. Three points; save details for later slides.',
  fields: { kicker: 'Label, e.g. "Our solution" (1–3 words)', title: 'The solution in one line (≤ 10 words)', points: 'Exactly 3 items: heading (≤ 4 words) + body (≤ 14 words)' },
  tags: ['solution', 'our solution', 'answer', 'how it works', 'product', 'pitch', 'value proposition', 'approach', 'proposal'],
  samples: [
    { kicker: 'Our solution', title: 'A week of meals planned in five minutes', points: [{ heading: 'Plans for you', body: 'Suggests dinners your family already likes, based on what you ate before.' }, { heading: 'Shops for you', body: 'Builds one list across stores and finds the cheapest basket.' }, { heading: 'Wastes less', body: 'Knows what is in your pantry, so you never buy it twice.' }] },
    { kicker: 'Our idea', title: 'Rain barrels to water the school garden', points: [{ heading: 'Collect', body: 'Two barrels catch rain from the gym roof gutters.' }, { heading: 'Store', body: 'Each barrel holds 200 litres, enough for two dry weeks.' }, { heading: 'Water', body: 'Students fill cans from the tap at the bottom.' }] },
    { kicker: 'Proposal', title: 'One help centre for every question', points: [{ heading: 'One place', body: 'Every answer lives in one searchable site, linked from the app.' }, { heading: 'Always current', body: 'Each article has an owner and a review date.' }, { heading: 'Fewer tickets', body: 'Customers solve common problems themselves, any time of day.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const lw = 760
    const rx = m + lw + 120
    const rw = W - m - rx
    const rowH = (H - 2 * m) / 3
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: lw, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: m + 64, w: lw, h: H - 2 * m - 64 }, c.title, s, 100, { valign: 'middle' }, step(s, 0, 1)),
      vline('divider', 'rule', rx - 60, m, H - 2 * m, s.color.line, 2, step(s, 1, 0)),
    ]
    c.points.slice(0, 3).forEach((p, i) => {
      const n = i + 1
      const y = m + i * rowH + 10
      els.push(
        display(`index-${n}`, 'index', { x: rx, y, w: 80, h: 60 }, String(n).padStart(2, '0'), s, 44, { upper: false, lineHeight: 1.2, color: s.color.accentText, fit: { min: 36 } }, step(s, 1, 1 + i * 2)),
        strong(`heading-${n}`, 'heading', { x: rx + 100, y, w: rw - 100, h: 60 }, p.heading, s, 44, {}, step(s, 1, 1 + i * 2)),
        prose(`body-${n}`, 'body', { x: rx + 100, y: y + 74, w: rw - 100, h: rowH - 110 }, p.body, s, 32, {}, step(s, 1, 2 + i * 2)),
      )
    })
    return els
  },
}

export const caseStudy: Pattern<{ kicker: string; title: string; challenge: string; approach: string; result: string; resultLabel: string }> = {
  id: 'case-study',
  name: 'Case study',
  intent: 'story',
  summary: 'One customer story in three parts: the challenge, what you did and the result as a big number.',
  whenToUse: 'Sales decks, portfolios, grant reports and pitch traction slides. One story per slide; the number should be the hero.',
  fields: { kicker: 'Label (1–3 words)', title: 'The story in one line (≤ 10 words)', challenge: 'What was wrong (≤ 20 words)', approach: 'What you did (≤ 20 words)', result: 'The result as a number (≤ 6 chars)', resultLabel: 'What the number means (≤ 8 words)' },
  tags: ['case study', 'customer story', 'success story', 'results', 'challenge solution result', 'portfolio', 'proof', 'example', 'impact'],
  samples: [
    { kicker: 'Case study', title: 'How Fresh&Co cut food waste in a month', challenge: 'Their 300 staff canteens threw away a quarter of the food they cooked each week.', approach: 'We planned menus from real attendance and shared one shopping list across sites.', result: '−42%', resultLabel: 'food waste in four weeks' },
    { kicker: 'Our project', title: 'How Year 6 saved the school pond', challenge: 'The pond was full of rubbish and the frogs had disappeared.', approach: 'We cleaned it every Friday, planted reeds and put up signs about litter.', result: '27', resultLabel: 'frogs counted in spring' },
    { kicker: 'Customer story', title: 'Northwind answers customers twice as fast', challenge: 'Customers waited a day for replies and many asked the same five questions.', approach: 'We wrote forty help articles and routed tickets by topic to specialists.', result: '2×', resultLabel: 'faster first replies' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 2)
    const top = h.y + 60
    const [a, b, r] = columns(s, 3, 80)
    const textH = H - m - top - 60
    return [
      ...h.els,
      label('challenge-label', 'label', { x: a.x, y: top, w: a.w, h: 40 }, 'Challenge', s, { color: s.color.muted }, step(s, 1, 0)),
      prose('challenge', 'challenge', { x: a.x, y: top + 60, w: a.w, h: textH }, c.challenge, s, 34, { color: s.color.ink }, step(s, 1, 1)),
      label('approach-label', 'label', { x: b.x, y: top, w: b.w, h: 40 }, 'What we did', s, { color: s.color.muted }, step(s, 2, 0)),
      prose('approach', 'approach', { x: b.x, y: top + 60, w: b.w, h: textH }, c.approach, s, 34, { color: s.color.ink }, step(s, 2, 1)),
      label('result-label', 'label', { x: r.x, y: top, w: r.w, h: 40 }, 'Result', s, {}, step(s, 3, 0)),
      display('result', 'value', { x: r.x, y: top + 50, w: r.w, h: 200 }, c.result, s, 180, { upper: false, lineHeight: 1.05, color: s.color.accentText, fit: { min: 90 } }, step(s, 3, 1)),
      strong('result-text', 'result-label', { x: r.x, y: top + 270, w: r.w, h: 110 }, c.resultLabel, s, 38, { fit: { min: 32 } }, step(s, 3, 2)),
    ]
  },
}

export const persona: Pattern<{ name: string; about: string; quote: string; goals: string[]; frustrations: string[] }> = {
  id: 'persona',
  name: 'Persona',
  intent: 'product',
  headline: 'quote',
  summary: 'A user persona: who they are, what they say, what they want and what gets in their way.',
  whenToUse: 'Product reviews, design kick-offs, marketing plans and UX lessons, to keep one real person in mind. Use one slide per persona.',
  fields: { name: 'Persona name (≤ 3 words)', about: 'Who they are (≤ 8 words)', quote: 'Something they would say (≤ 14 words)', goals: '2–3 goals (≤ 8 words each)', frustrations: '2–3 frustrations (≤ 8 words each)' },
  tags: ['persona', 'user persona', 'customer profile', 'target user', 'audience', 'ux', 'user research', 'buyer persona', 'customer'],
  samples: [
    { name: 'Busy Bea', about: 'Nurse, 34, two kids, night shifts', quote: 'I just want dinner sorted before I leave for work.', goals: ['Cook at home four nights a week', 'Spend less than $150 on groceries', 'Get the kids eating vegetables'], frustrations: ['Planning takes too long', 'Food goes off in the fridge', 'Too many apps for one shop'] },
    { name: 'Curious Kai', about: 'Year 6 student who loves space', quote: 'Why can I not see stars in the city?', goals: ['Build a model of the solar system', 'See Saturn through a telescope'], frustrations: ['Books with too many long words', 'Cloudy nights'] },
    { name: 'Manager Mo', about: 'Team lead of twelve in Operations', quote: 'I need to see problems before my customers do.', goals: ['One dashboard for the whole team', 'Fewer status meetings', 'Know who is overloaded'], frustrations: ['Reports are a week old', 'Data lives in five tools'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const cw = 700
    const pad = 56
    const d = 180
    const x = m + cw + 90
    const w = W - m - x
    const els: Element[] = [
      rect('card', 'card', { x: m, y: m, w: cw, h: H - 2 * m }, { fill: s.color.surface, radius: s.radius }, step(s, 0, 0)),
      ellipse('avatar', 'avatar', { x: m + pad, y: m + pad, w: d, h: d }, { fill: s.color.accent }, step(s, 0, 0)),
      display('initials', 'initials', { x: m + pad + 20, y: m + pad + 50, w: d - 40, h: d - 100 }, initials(c.name), s, 72, { align: 'center', valign: 'middle', upper: true, lineHeight: 1, color: s.color.onAccent, fit: { min: 40 } }, step(s, 0, 0)),
      display('name', 'title', { x: m + pad, y: m + pad + d + 40, w: cw - 2 * pad, h: 110 }, c.name, s, 88, { lineHeight: 1.1 }, step(s, 0, 1)),
      body('about', 'about', { x: m + pad, y: m + pad + d + 160, w: cw - 2 * pad, h: 96 }, c.about, s, 34, { fit: { min: 32 } }, step(s, 0, 2)),
      rect('quote-rule', 'rule', { x: m + pad, y: m + pad + d + 290, w: 72, h: 6 }, { fill: s.color.accent }, step(s, 0, 3)),
      strong('quote', 'quote', { x: m + pad, y: m + pad + d + 320, w: cw - 2 * pad, h: H - 2 * m - 2 * pad - d - 320 }, `“${c.quote}”`, s, 46, { color: s.color.accentText, valign: 'bottom', lineHeight: 1.25, fit: { min: 32 } }, step(s, 0, 3)),
    ]
    const block = (key: string, title: string, items: string[], y: number, n: number) => {
      els.push(label(`${key}-label`, 'label', { x, y, w, h: 40 }, title, s, { color: s.color.muted }, step(s, n, 0)))
      items.slice(0, 3).forEach((it, j) => {
        const iy = y + 64 + j * 78
        els.push(
          ellipse(`${key}-dot-${j + 1}`, 'bullet', { x, y: iy + 18, w: 14, h: 14 }, { fill: s.color.accent }, step(s, n, 1 + j)),
          prose(`${key}-${j + 1}`, key, { x: x + 40, y: iy, w: w - 40, h: 60 }, it, s, 36, { color: s.color.ink }, step(s, n, 1 + j)),
        )
      })
    }
    block('goal', 'Goals', c.goals, m, 1)
    block('frustration', 'Frustrations', c.frustrations, m + 380, 2)
    return els
  },
}

export const featureGrid: Pattern<{ kicker: string; title: string; features: Point[] }> = {
  id: 'feature-grid',
  name: 'Feature grid',
  intent: 'product',
  summary: 'Four to six features in a tidy grid, each with a short heading and one line.',
  whenToUse: 'Product overviews, release highlights and service menus, when every feature deserves equal weight.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the features add up to (≤ 8 words)', features: '4–6 items: heading (≤ 4 words) + body (≤ 12 words)' },
  tags: ['features', 'feature grid', 'capabilities', 'benefits', 'what you get', 'product overview', 'services', 'highlights', 'six features'],
  samples: [
    { kicker: 'Features', title: 'Everything dinner needs, in one app', features: [{ heading: 'Smart plans', body: 'A week of dinners your family already likes.' }, { heading: 'Shared lists', body: 'Everyone adds and ticks off items live.' }, { heading: 'Best basket', body: 'Finds the cheapest store for your whole list.' }, { heading: 'Pantry memory', body: 'Knows what you have, so nothing is bought twice.' }, { heading: 'Recipe import', body: 'Paste any link and get a clean recipe card.' }, { heading: 'Budget view', body: 'See what you spend each week at a glance.' }] },
    { kicker: 'Our classroom', title: 'Four places to learn in our room', features: [{ heading: 'Reading nook', body: 'Cushions, lamps and a hundred books to borrow.' }, { heading: 'Science bench', body: 'Magnifiers, magnets and a weather station.' }, { heading: 'Art corner', body: 'Paints, clay and a drying rack for projects.' }, { heading: 'Maths wall', body: 'Puzzles that change every week.' }] },
    { kicker: 'New laptop', title: 'What your new laptop comes with', features: [{ heading: 'Single sign-in', body: 'One password for email, chat and files.' }, { heading: 'Auto backup', body: 'Your files are saved to the cloud every hour.' }, { heading: 'Secure by default', body: 'Disk encryption and updates switched on for you.' }, { heading: 'Self-serve apps', body: 'Install approved tools without a ticket.' }, { heading: 'Help in one click', body: 'Chat with IT from the menu bar.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const fs = c.features.slice(0, 6)
    const cols = fs.length === 4 ? 2 : 3
    const rows = Math.ceil(fs.length / cols)
    const gapY = 48
    const top = h.y + 70
    const cellH = Math.min(300, (H - m - top - (rows - 1) * gapY) / Math.max(rows, 1))
    const grid = columns(s, cols, 64)
    const els: Element[] = [...h.els]
    fs.forEach((f, i) => {
      const n = i + 1
      const { x, w } = grid[i % cols]
      const y = top + Math.floor(i / cols) * (cellH + gapY)
      els.push(
        rect(`mark-${n}`, 'accent', { x, y, w: 64, h: 8 }, { fill: s.color.accent }, step(s, 1, i)),
        strong(`heading-${n}`, 'heading', { x, y: y + 32, w, h: 56 }, f.heading, s, 42, {}, step(s, 1, i)),
        prose(`body-${n}`, 'body', { x, y: y + 100, w, h: cellH - 100 }, f.body, s, 32, {}, step(s, 1, i)),
      )
    })
    return els
  },
}

export const changelog: Pattern<{ kicker: string; version: string; date: string; changes: { type: string; text: string }[] }> = {
  id: 'changelog',
  name: 'What’s new',
  intent: 'product',
  headline: 'version',
  summary: 'Release notes: the version and date, then what is new, improved and fixed.',
  whenToUse: 'Release updates for customers or the team, product newsletters and sprint demos. Three to six changes.',
  fields: { kicker: 'Label, e.g. "What is new" (1–3 words)', version: 'Version or release name (≤ 4 words)', date: 'Release date (≤ 4 words)', changes: '3–6 items: type (one word, e.g. "New", "Improved", "Fixed") + text (≤ 10 words)' },
  tags: ['changelog', 'release notes', 'what is new', 'whats new', 'update', 'new features', 'release', 'version', 'product update'],
  samples: [
    { kicker: 'What is new', version: 'Pantry 2.4', date: 'June 2026', changes: [{ type: 'New', text: 'Shared lists that sync live between phones' }, { type: 'New', text: 'Import any recipe from a link' }, { type: 'Improved', text: 'Plans load twice as fast on older phones' }, { type: 'Fixed', text: 'Prices now update when a store changes them' }] },
    { kicker: 'Class news', version: 'Spring term', date: 'March 2026', changes: [{ type: 'New', text: 'A reading corner with forty new books' }, { type: 'New', text: 'Science club on Thursday lunchtimes' }, { type: 'Changed', text: 'PE moves to Monday mornings' }] },
    { kicker: 'Release', version: 'Portal 5.0', date: '2 July 2026', changes: [{ type: 'New', text: 'Book meeting rooms from your phone' }, { type: 'Improved', text: 'Search finds people by team and skill' }, { type: 'Improved', text: 'Expense claims need two fewer steps' }, { type: 'Fixed', text: 'Calendar invites show the right time zone' }, { type: 'Removed', text: 'The old holiday request form' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const lw = 560
    const x = m + lw + 100
    const changes = c.changes.slice(0, 6)
    const rowH = Math.min(140, (H - 2 * m) / Math.max(changes.length, 1))
    const chipW = 210
    const r = Math.min(s.radius, 28)
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: lw, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('version', 'title', { x: m, y: m + 64, w: lw, h: 260 }, c.version, s, 112, {}, step(s, 0, 1)),
      strong('date', 'date', { x: m, y: m + 350, w: lw, h: 52 }, c.date, s, 38, { weight: 400, color: s.color.muted }, step(s, 0, 2)),
      vline('divider', 'rule', x - 50, m, H - 2 * m, s.color.line, 2, step(s, 0, 2)),
    ]
    const top = (H - rowH * changes.length) / 2
    changes.forEach((ch, i) => {
      const n = i + 1
      const mid = top + i * rowH + rowH / 2
      const isNew = /new|added/i.test(ch.type)
      els.push(
        rect(`chip-${n}`, 'chip', { x, y: mid - 30, w: chipW, h: 60 }, isNew ? { fill: s.color.accent, radius: r } : { stroke: { color: s.color.line, width: 2 }, radius: r }, step(s, 1, i)),
        strong(`type-${n}`, 'type', { x: x + 12, y: mid - 20, w: chipW - 24, h: 40 }, ch.type, s, 28, { align: 'center', color: isNew ? s.color.onAccent : s.color.ink, fit: { min: 24 } }, step(s, 1, i)),
        prose(`change-${n}`, 'change', { x: x + chipW + 40, y: mid - rowH / 2 + 10, w: W - m - x - chipW - 40, h: rowH - 20 }, ch.text, s, 36, { color: s.color.ink, valign: 'middle' }, step(s, 1, i)),
      )
    })
    return els
  },
}

export const techStack: Pattern<{ kicker: string; title: string; layers: { name: string; parts: string[] }[] }> = {
  id: 'tech-stack',
  name: 'Stack',
  intent: 'product',
  summary: 'Layers stacked from the foundation up, each with the parts it contains.',
  whenToUse: 'Architecture overviews, technology stacks, organisational layers or any system built in tiers. Three to five layers, top layer first.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the stack makes possible (≤ 8 words)', layers: '3–5 items, top first: name (≤ 3 words) + parts (1–4, ≤ 2 words each)' },
  tags: ['tech stack', 'architecture', 'stack', 'layers', 'system diagram', 'platform', 'infrastructure', 'tiers', 'technology'],
  samples: [
    { kicker: 'Architecture', title: 'How Pantry is built', layers: [{ name: 'Apps', parts: ['iPhone', 'Android', 'Web'] }, { name: 'Services', parts: ['Planner', 'Lists', 'Prices', 'Accounts'] }, { name: 'Data', parts: ['Postgres', 'Search', 'Cache'] }, { name: 'Cloud', parts: ['Two regions', 'Daily backups'] }] },
    { kicker: 'Earth science', title: 'The layers of the Earth', layers: [{ name: 'Crust', parts: ['Continents', 'Ocean floor'] }, { name: 'Mantle', parts: ['Hot rock', 'Slow currents'] }, { name: 'Outer core', parts: ['Liquid iron', 'Nickel'] }, { name: 'Inner core', parts: ['Solid iron', '5,400 °C'] }] },
    { kicker: 'Platform', title: 'Our data platform in three layers', layers: [{ name: 'Insights', parts: ['Dashboards', 'Alerts', 'Reports'] }, { name: 'Models', parts: ['Forecasts', 'Customer health'] }, { name: 'Foundation', parts: ['Warehouse', 'Pipelines', 'Access rules'] }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const layers = c.layers.slice(0, 5)
    const gap = 18
    const top = h.y + 60
    const rowH = Math.min(150, (H - m - top - (layers.length - 1) * gap) / Math.max(layers.length, 1))
    const nameW = 440
    const els: Element[] = [...h.els]
    layers.forEach((l, i) => {
      const n = i + 1
      const y = top + i * (rowH + gap)
      const order = (layers.length - 1 - i) * 3
      const parts = l.parts.slice(0, 4)
      const px = m + nameW + 40
      const pw = (W - m - 40 - px) / Math.max(parts.length, 1)
      els.push(
        rect(`layer-${n}`, 'card', { x: m, y, w: W - 2 * m, h: rowH }, { fill: s.color.surface, radius: Math.min(s.radius, 16) }, step(s, 1, order)),
        rect(`edge-${n}`, 'accent', { x: m, y, w: 12, h: rowH }, { fill: s.color.accent, opacity: 1 - i * 0.15 }, step(s, 1, order)),
        strong(`name-${n}`, 'name', { x: m + 48, y: y + (rowH - 56) / 2, w: nameW - 48, h: 56 }, l.name, s, 42, { fit: { min: 30 } }, step(s, 1, order + 1)),
      )
      parts.forEach((p, j) => {
        if (j > 0) els.push(vline(`sep-${n}-${j}`, 'rule', px + j * pw, y + 28, rowH - 56, s.color.line, 2, step(s, 1, order + 2)))
        els.push(body(`part-${n}-${j + 1}`, 'part', { x: px + j * pw + 16, y: y + (rowH - 48) / 2, w: pw - 32, h: 48 }, p, s, 34, { align: 'center', color: s.color.ink, fit: { min: 26 } }, step(s, 1, order + 2)))
      })
    })
    return els
  },
}

