import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, label, prose, rect, step, strong, tint } from './kit.ts'

export const venn3: Pattern<{ kicker: string; title: string; sets: string[]; center: string; note: string }> = {
  id: 'venn-3',
  name: 'Three-way overlap',
  intent: 'structure',
  summary: 'Three overlapping circles with the sweet spot where all of them meet.',
  whenToUse: 'Finding the sweet spot (skills, markets, criteria), comparing three ideas in a lesson, or showing what three teams share.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the overlap shows (≤ 8 words)', sets: 'Exactly 3 names (≤ 2 words each)', center: 'Where all three meet (≤ 2 words)', note: 'Why the middle matters (≤ 20 words)' },
  tags: ['venn', 'three circles', 'overlap', 'sweet spot', 'intersection', 'ikigai', 'compare three', 'common ground', 'diagram'],
  samples: [
    { kicker: 'Why Pantry', title: 'Where we fit in a family’s week', sets: ['Meal plans', 'Shopping', 'Budget'], center: 'Pantry', note: 'Apps do one of these well. Families need all three to work together, every week.' },
    { kicker: 'Life science', title: 'What every living thing needs', sets: ['Energy', 'Water', 'Shelter'], center: 'Life', note: 'Plants and animals meet these needs in different ways, but none can survive without all three.' },
    { kicker: 'Hiring', title: 'Who we are looking for', sets: ['Skills', 'Values', 'Curiosity'], center: 'Great hire', note: 'We hire for the middle: people who can do the work, share how we work and keep learning.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = h.y + 40
    const d = 340
    const cx = m + 380
    const cy = top + (H - m - top) / 2 - 20
    const centers: [number, number][] = [[cx - 120, cy - 75], [cx + 120, cy - 75], [cx, cy + 135]]
    const spots: [number, number][] = [[cx - 300, cy - 150], [cx + 100, cy - 150], [cx - 100, cy + 200]]
    const t = tint(s, 0.16)
    const els: Element[] = [...h.els]
    centers.forEach(([x, y], i) => els.push(ellipse(`circle-${i + 1}`, 'circle', { x: x - d / 2, y: y - d / 2, w: d, h: d }, { fill: t.fill, opacity: t.opacity, stroke: { color: s.color.accent, width: 3 } }, step(s, 1, i))))
    c.sets.slice(0, 3).forEach((name, i) => {
      const [x, y] = spots[i]
      els.push(strong(`set-${i + 1}`, 'set', { x, y, w: 200, h: 46 }, name, s, 32, { align: 'center', fit: { min: 24 } }, step(s, 1, i)))
    })
    els.push(
      rect('center-chip', 'chip', { x: cx - 100, y: cy - 30, w: 200, h: 56 }, { fill: s.color.accent, radius: Math.min(s.radius, 28) }, step(s, 2, 0)),
      strong('center', 'center', { x: cx - 92, y: cy - 22, w: 184, h: 40 }, c.center, s, 30, { align: 'center', color: s.color.onAccent, fit: { min: 24 } }, step(s, 2, 0)),
    )
    const nx = m + 860
    els.push(
      display('center-big', 'value', { x: nx, y: top + 80, w: W - m - nx, h: 120 }, c.center, s, 96, { upper: false, lineHeight: 1.1, color: s.color.accentText, fit: { min: 48 } }, step(s, 2, 1)),
      prose('note', 'note', { x: nx, y: top + 230, w: W - m - nx, h: H - m - top - 230 }, c.note, s, 36, { color: s.color.ink }, step(s, 2, 2)),
    )
    return els
  },
}

export const spectrum: Pattern<{ kicker: string; title: string; left: string; right: string; points: { label: string; position: number; note: string }[] }> = {
  id: 'spectrum',
  name: 'Spectrum',
  intent: 'structure',
  summary: 'Options placed along a scale between two extremes.',
  whenToUse: 'Positioning (manual to automated, cheap to premium), opinions on a scale, or where something sits between two poles. Two to five points, spread out.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the scale shows (≤ 8 words)', left: 'Left end (≤ 3 words)', right: 'Right end (≤ 3 words)', points: '2–5 items, left to right: label (≤ 3 words), position (0–100), note (≤ 8 words)' },
  tags: ['spectrum', 'scale', 'continuum', 'positioning', 'range', 'slider', 'from to', 'trade-off', 'where we sit', 'maturity'],
  samples: [
    { kicker: 'Positioning', title: 'Where Pantry sits among meal tools', left: 'Do it yourself', right: 'Done for you', points: [{ label: 'Notes app', position: 6, note: 'Free, but everything is manual' }, { label: 'Recipe sites', position: 34, note: 'Ideas, but no plan or list' }, { label: 'Pantry', position: 66, note: 'Plan and list in five minutes' }, { label: 'Meal kits', position: 94, note: 'No effort, but $12 a meal' }] },
    { kicker: 'States of matter', title: 'How tightly particles hold together', left: 'Packed tight', right: 'Free to roam', points: [{ label: 'Solid', position: 10, note: 'Keeps its shape, like ice' }, { label: 'Liquid', position: 50, note: 'Flows and fills a container' }, { label: 'Gas', position: 90, note: 'Spreads out to fill any space' }] },
    { kicker: 'Working style', title: 'How much each team works remotely', left: 'Fully in office', right: 'Fully remote', points: [{ label: 'Warehouse', position: 4, note: 'On site for every shift' }, { label: 'Support', position: 45, note: 'Three days in the office' }, { label: 'Engineering', position: 85, note: 'Remote, in for planning weeks' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const trackY = h.y + (H - m - h.y) / 2 + 20
    const x0 = m + 20
    const x1 = W - m - 20
    const bw = 380
    const els: Element[] = [
      ...h.els,
      rect('track', 'track', { x: x0, y: trackY - 6, w: x1 - x0, h: 12 }, { fill: s.color.line, radius: 6 }, step(s, 1, 0)),
      strong('left', 'end', { x: m, y: trackY + 30, w: 420, h: 48 }, c.left, s, 34, { color: s.color.muted, fit: { min: 26 } }, step(s, 1, 0)),
      strong('right', 'end', { x: W - m - 420, y: trackY + 30, w: 420, h: 48 }, c.right, s, 34, { align: 'right', color: s.color.muted, fit: { min: 26 } }, step(s, 1, 0)),
    ]
    c.points.slice(0, 5).forEach((p, i) => {
      const n = i + 1
      const x = x0 + ((x1 - x0) * Math.max(0, Math.min(100, p.position))) / 100
      const above = i % 2 === 0
      const bx = Math.max(m, Math.min(W - m - bw, x - bw / 2))
      const ly = above ? trackY - 270 : trackY + 110
      els.push(
        ellipse(`dot-${n}`, 'dot', { x: x - 22, y: trackY - 22, w: 44, h: 44 }, { fill: s.color.accent }, step(s, 2, i)),
        strong(`label-${n}`, 'label', { x: bx, y: ly, w: bw, h: 54 }, p.label, s, 42, { align: 'center', fit: { min: 30 } }, step(s, 2, i)),
        prose(`note-${n}`, 'note', { x: bx, y: ly + 62, w: bw, h: 140 }, p.note, s, 32, { align: 'center' }, step(s, 2, i)),
      )
    })
    return els
  },
}

export const iceberg: Pattern<{ kicker: string; title: string; aboveLabel: string; visible: string[]; belowLabel: string; hidden: string[] }> = {
  id: 'iceberg',
  name: 'Iceberg',
  intent: 'structure',
  summary: 'The small part everyone sees above the water and the larger part hidden below.',
  whenToUse: 'Hidden work behind a result, root causes behind symptoms, culture behind behaviour, or the effort behind an "overnight" success.',
  fields: { kicker: 'Label (1–3 words)', title: 'The point (≤ 8 words)', aboveLabel: 'Name for the visible part (≤ 3 words)', visible: '1–2 things people see (≤ 3 words each)', belowLabel: 'Name for the hidden part (≤ 3 words)', hidden: '3–6 things under the surface (≤ 3 words each)' },
  tags: ['iceberg', 'hidden', 'beneath the surface', 'root cause', 'what you do not see', 'culture', 'effort', 'visible vs invisible', 'tip of the iceberg'],
  samples: [
    { kicker: 'Overnight success', title: 'What it took to get here', aboveLabel: 'What you see', visible: ['A simple app', '10,000 families'], belowLabel: 'What it took', hidden: ['200 interviews', 'Six rebuilt plans', 'Price data deals', 'Night-shift testing', 'Three failed pilots', 'Endless support'] },
    { kicker: 'Science', title: 'Why we only see part of an iceberg', aboveLabel: 'Above water', visible: ['About 10%'], belowLabel: 'Below water', hidden: ['About 90%', 'Ice is less dense', 'Seawater holds it up'] },
    { kicker: 'Culture', title: 'Behaviour is the tip of culture', aboveLabel: 'What we do', visible: ['Meetings', 'Processes'], belowLabel: 'Why we do it', hidden: ['Shared values', 'Unwritten rules', 'Past lessons', 'Trust', 'Incentives'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const water = h.y + 200
    const cx = W / 2 + 120
    const tipW = 560
    const bodyW = 1200
    const bodyTop = water + 40
    const hidden = c.hidden.slice(0, 6)
    const water1 = tint(s, 0.18)
    const els: Element[] = [
      ...h.els,
      ellipse('tip', 'ice', { x: cx - tipW / 2, y: water - 150, w: tipW, h: 300 }, { fill: s.color.surface, stroke: { color: s.color.line, width: 2 } }, step(s, 1, 0)),
      ellipse('mass', 'ice', { x: cx - bodyW / 2, y: bodyTop, w: bodyW, h: H - m - bodyTop + 30 }, { fill: s.color.surface, stroke: { color: s.color.line, width: 2 } }, step(s, 2, 0)),
      rect('water', 'water', { x: 0, y: water, w: W, h: H - water }, { fill: water1.fill, opacity: water1.opacity }, step(s, 1, 0)),
      hline('waterline', 'waterline', 0, water, W, s.color.accent, 4, step(s, 1, 0)),
      label('above-label', 'label', { x: m, y: water - 60, w: 360, h: 40 }, c.aboveLabel, s, {}, step(s, 1, 1)),
      label('below-label', 'label', { x: m, y: water + 30, w: 360, h: 40 }, c.belowLabel, s, { color: s.color.ink }, step(s, 2, 1)),
    ]
    c.visible.slice(0, 2).forEach((v, i) => els.push(strong(`visible-${i + 1}`, 'visible', { x: cx - 230, y: water - 124 + i * 54, w: 460, h: 50 }, v, s, 40, { align: 'center', fit: { min: 28 } }, step(s, 1, 2 + i))))
    const cols = hidden.length > 3 ? 2 : 1
    const perCol = Math.ceil(hidden.length / cols)
    const colW = 440
    const startX = cols === 2 ? cx - colW - 20 : cx - colW / 2
    hidden.forEach((t, i) => {
      const col = Math.floor(i / perCol)
      els.push(strong(`hidden-${i + 1}`, 'hidden', { x: startX + col * (colW + 40), y: bodyTop + 70 + (i % perCol) * 70, w: colW, h: 52 }, t, s, 38, { align: 'center', weight: 400, fit: { min: 28 } }, step(s, 2, 2 + i)))
    })
    return els
  },
}

export const stairs: Pattern<{ kicker: string; title: string; steps: { name: string; detail: string }[] }> = {
  id: 'stairs',
  name: 'Staircase',
  intent: 'structure',
  summary: 'Levels that climb from left to right, each a step up from the last.',
  whenToUse: 'Maturity models, skill levels, pricing tiers that build on each other, or a growth path. Three to five steps, lowest first.',
  fields: { kicker: 'Label (1–3 words)', title: 'Where the steps lead (≤ 8 words)', steps: '3–5 items, lowest first: name (≤ 3 words) + detail (≤ 8 words)' },
  tags: ['staircase', 'steps', 'maturity model', 'levels', 'growth path', 'progression', 'stages', 'ladder', 'tiers', 'climb'],
  samples: [
    { kicker: 'The path', title: 'How families grow with Pantry', steps: [{ name: 'Try', detail: 'Plan one week from a template' }, { name: 'Habit', detail: 'Plan every Sunday in five minutes' }, { name: 'Share', detail: 'The whole household adds to lists' }, { name: 'Save', detail: 'Spend less and waste less each month' }] },
    { kicker: 'Reading levels', title: 'Climbing to confident reading', steps: [{ name: 'Sounds', detail: 'Match letters to their sounds' }, { name: 'Words', detail: 'Blend sounds into short words' }, { name: 'Sentences', detail: 'Read simple sentences aloud' }, { name: 'Stories', detail: 'Read whole books on your own' }, { name: 'Explore', detail: 'Choose books for fun' }] },
    { kicker: 'Data maturity', title: 'Where our teams are on data', steps: [{ name: 'Gut feel', detail: 'Decisions on instinct' }, { name: 'Reports', detail: 'Monthly numbers after the fact' }, { name: 'Dashboards', detail: 'Live numbers every team can see' }, { name: 'Forecasts', detail: 'Plans built on what is coming' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const steps = c.steps.slice(0, 5)
    const n = Math.max(steps.length, 1)
    const bottom = H - m
    const minH = 250
    const maxH = bottom - h.y - 50
    const grow = n > 1 ? (maxH - minH) / (n - 1) : 0
    const els: Element[] = [...h.els]
    columns(s, n, 12).forEach(({ x, w }, i) => {
      const st = steps[i]
      if (!st) return
      const k = i + 1
      const bh = minH + grow * i
      const y = bottom - bh
      const t = tint(s, 0.22 + (0.78 * i) / Math.max(n - 1, 1))
      els.push(
        rect(`step-${k}`, 'step', { x, y, w, h: bh }, { fill: t.fill, opacity: t.opacity, radius: Math.min(s.radius, 10) }, step(s, 1, i * 3)),
        strong(`name-${k}`, 'name', { x: x + 24, y: y + 24, w: w - 48, h: 50 }, st.name, s, 38, { color: t.text, fit: { min: 28 } }, step(s, 1, i * 3 + 1)),
        prose(`detail-${k}`, 'detail', { x: x + 24, y: y + 84, w: w - 48, h: minH - 100 }, st.detail, s, 32, { color: t.text }, step(s, 1, i * 3 + 2)),
      )
    })
    return els
  },
}

export const topList: Pattern<{ kicker: string; title: string; items: string[] }> = {
  id: 'top-list',
  name: 'Top list',
  intent: 'structure',
  summary: 'A numbered list of five to ten short points in two columns.',
  whenToUse: '"Ten tips", rules, lessons learned, a top ten or a reading list: when there are more points than a grid holds and order matters.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the list is (≤ 8 words)', items: '5–10 items (≤ 8 words each), most important first' },
  tags: ['top 10', 'list', 'tips', 'numbered list', 'rules', 'lessons learned', 'best practices', 'checklist', 'ten things', 'ranking'],
  samples: [
    { kicker: 'Tips', title: 'Eight ways to waste less food', items: ['Plan meals before you shop', 'Check the fridge first', 'Buy loose, not packed', 'Cook once, eat twice', 'Freeze bread and leftovers', 'Use the oldest food first', 'Turn scraps into soup', 'Share what you cannot use'] },
    { kicker: 'Class rules', title: 'How we work together', items: ['Listen when others speak', 'Raise your hand to talk', 'Be kind and help others', 'Look after our things', 'Always try your best', 'Mistakes help us learn'] },
    { kicker: 'Lessons learned', title: 'Ten things the launch taught us', items: ['Write the press release first', 'Freeze design two weeks out', 'Test payments with real banks', 'Load test at ten times traffic', 'Brief support before marketing', 'Keep one decision owner', 'Write down every decision', 'Plan the day after launch', 'Celebrate small wins', 'Rest before the next one'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const items = c.items.slice(0, 10)
    const cols = items.length > 5 ? 2 : 1
    const perCol = Math.ceil(items.length / cols)
    const top = h.y + 50
    const rowH = Math.min(130, (H - m - top) / Math.max(perCol, 1))
    const grid = columns(s, cols, 96)
    const els: Element[] = [...h.els]
    items.forEach((t, i) => {
      const n = i + 1
      const { x, w } = grid[Math.floor(i / perCol)]
      const y = top + (i % perCol) * rowH
      els.push(
        hline(`rule-${n}`, 'rule', x, y, w, s.color.line, 2, step(s, 1, i)),
        display(`index-${n}`, 'index', { x, y: y + (rowH - 64) / 2, w: 100, h: 64 }, String(n).padStart(2, '0'), s, 52, { upper: false, lineHeight: 1.15, color: s.color.accentText, fit: { min: 36 } }, step(s, 1, i)),
        strong(`item-${n}`, 'item', { x: x + 120, y: y + 8, w: w - 120, h: rowH - 16 }, t, s, 36, { weight: 400, valign: 'middle', fit: { min: 32 } }, step(s, 1, i)),
      )
    })
    return els
  },
}

export const fromTo: Pattern<{ kicker: string; title: string; fromLabel: string; toLabel: string; rows: { from: string; to: string }[] }> = {
  id: 'from-to',
  name: 'From and to',
  intent: 'structure',
  summary: 'What changes: the old way on the left, the new way on the right, row by row.',
  whenToUse: 'Strategy shifts, transformations, before-and-after habits and "this, not that" messages. Two to five rows that read as pairs.',
  fields: { kicker: 'Label (1–3 words)', title: 'The shift in one line (≤ 8 words)', fromLabel: 'Heading for the old way, e.g. "From" (≤ 2 words)', toLabel: 'Heading for the new way, e.g. "To" (≤ 2 words)', rows: '2–5 items: from (≤ 8 words) + to (≤ 8 words)' },
  tags: ['from to', 'shift', 'transformation', 'old vs new', 'before and after', 'change', 'strategy', 'this not that', 'evolution'],
  samples: [
    { kicker: 'The shift', title: 'How dinner changes with Pantry', fromLabel: 'From', toLabel: 'To', rows: [{ from: 'Deciding at 6 pm every night', to: 'A week planned on Sunday' }, { from: 'Three apps for one shop', to: 'One shared list' }, { from: 'A third of food thrown away', to: 'Buying only what you need' }] },
    { kicker: 'Growth mindset', title: 'Changing how we talk to ourselves', fromLabel: 'Instead of', toLabel: 'Try', rows: [{ from: 'I am not good at this', to: 'What am I missing?' }, { from: 'I give up', to: 'I will try another way' }, { from: 'This is too hard', to: 'This will take some time' }, { from: 'I made a mistake', to: 'Mistakes help me learn' }] },
    { kicker: 'Strategy', title: 'Where support is heading next year', fromLabel: 'From', toLabel: 'To', rows: [{ from: 'Answering the same questions', to: 'Help articles that answer them first' }, { from: 'Office hours only', to: 'Replies around the clock' }, { from: 'Counting tickets', to: 'Counting problems solved' }, { from: 'One generalist queue', to: 'Specialists by topic' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const rows = c.rows.slice(0, 5)
    const gap = 160
    const cw = (W - 2 * m - gap) / 2
    const rx = m + cw + gap
    const headY = h.y + 50
    const top = headY + 64
    const rowH = Math.min(140, (H - m - top) / Math.max(rows.length, 1))
    const els: Element[] = [
      ...h.els,
      label('head-from', 'column-head', { x: m, y: headY, w: cw, h: 40 }, c.fromLabel, s, { color: s.color.muted }, step(s, 1, 0)),
      label('head-to', 'column-head', { x: rx, y: headY, w: cw, h: 40 }, c.toLabel, s, {}, step(s, 1, 0)),
    ]
    rows.forEach((r, i) => {
      const n = i + 1
      const y = top + i * rowH
      const mid = y + rowH / 2
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, 1 + i * 2)),
        body(`from-${n}`, 'from', { x: m, y: y + 10, w: cw, h: rowH - 20 }, r.from, s, 36, { valign: 'middle', fit: { min: 32 } }, step(s, 1, 1 + i * 2)),
        hline(`arrow-${n}`, 'connector', m + cw + 40, mid, gap - 80, s.color.accent, 6, step(s, 1, 2 + i * 2)),
        strong(`to-${n}`, 'to', { x: rx, y: y + 10, w: cw, h: rowH - 20 }, r.to, s, 38, { valign: 'middle', fit: { min: 32 } }, step(s, 1, 2 + i * 2)),
      )
    })
    return els
  },
}
