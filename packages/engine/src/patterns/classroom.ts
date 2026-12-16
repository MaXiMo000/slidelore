import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, label, prose, rect, step, strong, vline } from './kit.ts'

export const workedExample: Pattern<{ kicker: string; problem: string; steps: { work: string; why: string }[]; answer: string }> = {
  id: 'worked-example',
  name: 'Worked example',
  intent: 'teaching',
  headline: 'problem',
  summary: 'A problem solved step by step, each step with the reason, and the answer revealed last.',
  whenToUse: 'Maths and science lessons, training on a calculation or method, or walking an audience through how a number was reached.',
  fields: { kicker: 'Label, e.g. "Worked example" (1–3 words)', problem: 'The problem (≤ 16 words)', steps: '2–4 items: work (≤ 6 words, the step itself) + why (≤ 10 words)', answer: 'The answer (≤ 8 words)' },
  tags: ['worked example', 'step by step', 'math', 'solution', 'calculation', 'method', 'how to solve', 'problem solving', 'equation', 'lesson'],
  samples: [
    { kicker: 'Worked example', problem: 'A family spends $150 a week on food. Pantry cuts waste by 30%. What do they save?', steps: [{ work: 'Waste is about a third', why: 'Families throw away roughly one dollar in three' }, { work: '$150 ÷ 3 = $50 wasted', why: 'That is the money spent on food never eaten' }, { work: '30% of $50 = $15', why: 'Pantry cuts that waste by 30 percent' }], answer: 'About $15 a week, or $780 a year' },
    { kicker: 'Let us solve', problem: 'Solve for x: 3x + 5 = 20', steps: [{ work: '3x + 5 − 5 = 20 − 5', why: 'Take 5 from both sides to keep it balanced' }, { work: '3x = 15', why: 'Now only the x term is on the left' }, { work: 'x = 15 ÷ 3', why: 'Divide both sides by 3' }], answer: 'x = 5' },
    { kicker: 'The maths', problem: 'How much does the four-day rota save in overtime each year?', steps: [{ work: '18 people × 6 hours', why: 'Overtime each person no longer works weekly' }, { work: '108 hours × $45', why: 'The cost of one overtime hour' }, { work: '$4,860 × 52 weeks', why: 'Scale one week up to a year' }], answer: 'About $253,000 a year' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const steps = c.steps.slice(0, 4)
    const bandH = 110
    const bandY = H - m - bandH
    const top = m + 64 + 210
    const rowH = Math.min(120, (bandY - 30 - top) / Math.max(steps.length, 1))
    const whyX = m + 880
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('problem', 'title', { x: m, y: m + 64, w: W - 2 * m, h: 190 }, c.problem, s, 72, {}, step(s, 0, 1)),
    ]
    steps.forEach((st, i) => {
      const n = i + 1
      const y = top + i * rowH
      const mid = y + rowH / 2
      els.push(
        ellipse(`ring-${n}`, 'ring', { x: m, y: mid - 30, w: 60, h: 60 }, { stroke: { color: s.color.accent, width: 3 } }, step(s, n, 0)),
        display(`index-${n}`, 'index', { x: m, y: mid - 21, w: 60, h: 42 }, String(n), s, 32, { align: 'center', upper: false, lineHeight: 1.2, color: s.color.accentText, fit: { min: 26 } }, step(s, n, 0)),
        strong(`work-${n}`, 'work', { x: m + 96, y: mid - 28, w: whyX - m - 136, h: 56 }, st.work, s, 42, { fit: { min: 30 } }, step(s, n, 1)),
        prose(`why-${n}`, 'why', { x: whyX, y: y + 6, w: W - m - whyX, h: rowH - 12 }, st.why, s, 32, { valign: 'middle' }, step(s, n, 2)),
      )
    })
    const last = steps.length + 1
    els.push(
      rect('answer-band', 'band', { x: m, y: bandY, w: W - 2 * m, h: bandH }, { fill: s.color.accent, radius: s.radius }, step(s, last, 0)),
      strong('answer', 'answer', { x: m + 48, y: bandY + 20, w: W - 2 * m - 96, h: bandH - 40 }, c.answer, s, 48, { valign: 'middle', color: s.color.onAccent, fit: { min: 32 } }, step(s, last, 1)),
    )
    return els
  },
}

export const timetable: Pattern<{ kicker: string; title: string; days: string[]; periods: string[]; cells: string[][]; today: number }> = {
  id: 'timetable',
  name: 'Timetable',
  intent: 'teaching',
  summary: 'A weekly grid of days and times, with today’s column marked.',
  whenToUse: 'Class timetables, workshop and conference tracks, rotas and weekly routines. Three to five days and two to five time slots, with short cells.',
  fields: { kicker: 'Label (1–3 words)', title: 'Whose week it is (≤ 8 words)', days: '3–5 short day names', periods: '2–5 times, e.g. "9:00"', cells: 'One row per time, one cell per day (≤ 2 words each; empty for free)', today: 'Day column to mark (1-based, 0 for none)' },
  tags: ['timetable', 'schedule', 'week', 'rota', 'class schedule', 'calendar', 'weekly plan', 'tracks', 'grid', 'routine'],
  samples: [
    { kicker: 'Launch week', title: 'Who is on what, day by day', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], periods: ['9:00', '12:00', '15:00'], cells: [['Stand-up', 'Stand-up', 'Launch', 'Stand-up', 'Retro'], ['Testing', 'Press', 'Support', 'Support', 'Lunch'], ['Fixes', 'Store review', 'Party', 'Fixes', '']], today: 3 },
    { kicker: 'Year 6', title: 'Our week at a glance', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], periods: ['9:00', '10:30', '13:00', '14:30'], cells: [['Maths', 'English', 'Maths', 'English', 'Maths'], ['Science', 'Maths', 'Art', 'Science', 'Spelling'], ['English', 'PE', 'History', 'Music', 'Reading'], ['Reading', 'Computing', 'Garden', 'PE', 'Assembly']], today: 2 },
    { kicker: 'Training', title: 'New joiner week schedule', days: ['Mon', 'Tue', 'Wed'], periods: ['9:30', '11:00', '14:00'], cells: [['Welcome', 'Systems', 'Shadowing'], ['Laptop set-up', 'Safety', 'Shadowing'], ['Team lunch', 'Customers', 'Wrap-up']], today: 1 },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const days = c.days.slice(0, 5)
    const periods = c.periods.slice(0, 5)
    const timeW = 170
    const gap = 12
    const gx = m + timeW
    const colW = (W - m - gx - gap * (days.length - 1)) / Math.max(days.length, 1)
    const headY = h.y + 40
    const top = headY + 56
    const rowH = Math.min(130, (H - m - top - gap * (periods.length - 1)) / Math.max(periods.length, 1))
    const today = Math.round(c.today)
    const r = Math.min(s.radius, 12)
    const els: Element[] = [...h.els]
    days.forEach((d, j) => {
      els.push(label(`day-${j + 1}`, 'day', { x: gx + j * (colW + gap), y: headY, w: colW, h: 40 }, d, s, { align: 'center', color: j + 1 === today ? s.color.accentText : s.color.muted }, step(s, 1, 0)))
    })
    periods.forEach((p, i) => {
      const y = top + i * (rowH + gap)
      els.push(strong(`time-${i + 1}`, 'time', { x: m, y: y + (rowH - 46) / 2, w: timeW - 24, h: 46 }, p, s, 34, { fit: { min: 24 } }, step(s, 1, 1 + i)))
      days.forEach((_, j) => {
        const text = c.cells[i]?.[j] ?? ''
        const x = gx + j * (colW + gap)
        els.push(rect(`cell-${i + 1}-${j + 1}`, 'cell', { x, y, w: colW, h: rowH }, text ? { fill: s.color.surface, radius: r } : { stroke: { color: s.color.line, width: 2 }, radius: r }, step(s, 1, 1 + i)))
        if (text) els.push(strong(`text-${i + 1}-${j + 1}`, 'cell-text', { x: x + 12, y: y + 8, w: colW - 24, h: rowH - 16 }, text, s, 32, { weight: 400, align: 'center', valign: 'middle', lineHeight: 1.2, fit: { min: 24 } }, step(s, 1, 1 + i)))
      })
    })
    if (today >= 1 && today <= days.length) {
      const x = gx + (today - 1) * (colW + gap)
      els.push(rect('today', 'today', { x: x - 6, y: headY - 8, w: colW + 12, h: top - headY + 8 + periods.length * (rowH + gap) - gap + 6 }, { stroke: { color: s.color.accent, width: 4 }, radius: r + 4 }, step(s, 2, 0)))
    }
    return els
  },
}

export const exitTicket: Pattern<{ kicker: string; title: string; prompts: string[] }> = {
  id: 'exit-ticket',
  name: 'Exit ticket',
  intent: 'teaching',
  summary: 'Two or three reflection prompts with space to write, for the end of a lesson or workshop.',
  whenToUse: 'The last few minutes of a lesson, a workshop wrap-up or a retro: quick reflections people answer before they leave.',
  fields: { kicker: 'Label, e.g. "Before you go" (1–3 words)', title: 'The instruction (≤ 8 words)', prompts: '2–3 prompts (≤ 10 words each)' },
  tags: ['exit ticket', 'reflection', 'plenary', 'wrap up', 'before you go', 'feedback', 'retro', 'check out', 'review', 'lesson end'],
  samples: [
    { kicker: 'Before you go', title: 'Tell us how today went', prompts: ['One thing you will try this week', 'One question you still have', 'One idea for the next session'] },
    { kicker: 'Exit ticket', title: 'Answer on a sticky note', prompts: ['Name the three states of water', 'How does a cloud form?', 'What would you like to explore next?'] },
    { kicker: 'Check-out', title: 'Two minutes, two answers', prompts: ['What will you stop doing on Monday?', 'What do you need from your manager?'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const prompts = c.prompts.slice(0, 3)
    const top = h.y + 60
    const cardH = H - m - top
    const pad = 44
    const els: Element[] = [...h.els]
    columns(s, Math.max(prompts.length, 1), 40).forEach(({ x, w }, i) => {
      const p = prompts[i]
      if (!p) return
      const n = i + 1
      els.push(
        rect(`card-${n}`, 'card', { x, y: top, w, h: cardH }, { stroke: { color: s.color.line, width: 3 }, radius: s.radius }, step(s, 1, i * 3)),
        display(`index-${n}`, 'index', { x: x + pad, y: top + pad, w: 100, h: 64 }, String(n), s, 56, { upper: false, lineHeight: 1.1, color: s.color.accentText, fit: { min: 40 } }, step(s, 1, i * 3)),
        strong(`prompt-${n}`, 'prompt', { x: x + pad, y: top + pad + 80, w: w - 2 * pad, h: 160 }, p, s, 40, { fit: { min: 32 } }, step(s, 1, i * 3 + 1)),
      )
      for (let k = 0; k < 3; k++) els.push(hline(`line-${n}-${k + 1}`, 'writing-line', x + pad, top + pad + 300 + k * 90, w - 2 * pad, s.color.line, 2, step(s, 1, i * 3 + 2)))
    })
    return els
  },
}

export const calendar: Pattern<{ kicker: string; month: string; weekdays: string[]; first: number; days: number; events: { day: number; label: string }[] }> = {
  id: 'calendar',
  name: 'Month calendar',
  intent: 'work',
  headline: 'month',
  summary: 'A month at a glance with the key dates filled in.',
  whenToUse: 'Launch plans, term dates, event months and deadlines: when the days of the week matter. One to six marked dates.',
  fields: { kicker: 'Label (1–3 words)', month: 'Month and year (≤ 4 words)', weekdays: '7 short day names, first column first', first: 'Column of the 1st (1–7)', days: 'Days in the month (28–31)', events: '1–6 items: day (number) + label (≤ 2 words)' },
  tags: ['calendar', 'month', 'dates', 'key dates', 'deadlines', 'events', 'term dates', 'launch plan', 'schedule', 'planner'],
  samples: [
    { kicker: 'Launch month', month: 'June 2026', weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], first: 1, days: 30, events: [{ day: 4, label: 'Beta closes' }, { day: 11, label: 'Store review' }, { day: 16, label: 'Launch day' }, { day: 23, label: 'Press week' }, { day: 30, label: 'Retro' }] },
    { kicker: 'This term', month: 'March 2026', weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], first: 7, days: 31, events: [{ day: 5, label: 'Book day' }, { day: 13, label: 'Science fair' }, { day: 20, label: 'Trip' }, { day: 27, label: 'Term ends' }] },
    { kicker: 'Office move', month: 'September 2026', weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], first: 2, days: 30, events: [{ day: 1, label: 'Keys' }, { day: 7, label: 'IT set-up' }, { day: 12, label: 'Move day' }, { day: 14, label: 'First day' }, { day: 18, label: 'Fire drill' }, { day: 25, label: 'Party' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.month, 88, 1)
    const first = Math.min(7, Math.max(1, Math.round(c.first)))
    const days = Math.min(31, Math.max(28, Math.round(c.days)))
    const rows = Math.ceil((first - 1 + days) / 7)
    const gap = 10
    const colW = (W - 2 * m - gap * 6) / 7
    const headY = h.y + 30
    const top = headY + 50
    const rowH = (H - m - top - gap * (rows - 1)) / rows
    const events = new Map(c.events.slice(0, 6).map((e) => [Math.round(e.day), e.label]))
    const r = Math.min(s.radius, 10)
    const els: Element[] = [...h.els]
    c.weekdays.slice(0, 7).forEach((d, j) => els.push(label(`weekday-${j + 1}`, 'weekday', { x: m + j * (colW + gap), y: headY, w: colW, h: 38 }, d, s, { color: s.color.muted, fit: { min: 24 } }, step(s, 1, 0))))
    for (let day = 1; day <= days; day++) {
      const k = first - 2 + day
      const x = m + (k % 7) * (colW + gap)
      const y = top + Math.floor(k / 7) * (rowH + gap)
      const ev = events.get(day)
      els.push(
        rect(`cell-${day}`, 'cell', { x, y, w: colW, h: rowH }, ev ? { fill: s.color.accent, radius: r } : { fill: s.color.surface, radius: r }, step(s, 1, 1)),
        body(`date-${day}`, 'date', { x: x + 14, y: y + 4, w: colW - 28, h: 34 }, String(day), s, 28, { weight: ev ? 600 : 400, lineHeight: 1.15, color: ev ? s.color.onAccent : s.color.ink, fit: { min: 24 } }, step(s, 1, 1)),
      )
      if (ev) els.push(strong(`event-${day}`, 'event', { x: x + 14, y: y + rowH - 38, w: colW - 28, h: 34 }, ev, s, 28, { lineHeight: 1.15, color: s.color.onAccent, fit: { min: 24 } }, step(s, 2, day)))
    }
    return els
  },
}

export const youAreHere: Pattern<{ kicker: string; sections: string[]; current: number }> = {
  id: 'you-are-here',
  name: 'You are here',
  intent: 'opener',
  headline: null,
  summary: 'The parts of the talk with the current one lit up, so the audience knows where they are.',
  whenToUse: 'Between sections of long talks, lectures and workshops: a quick map that says what is done and what is next.',
  fields: { kicker: 'Label, e.g. "Where we are" (1–3 words)', sections: '3–7 section names (≤ 5 words each), in order', current: 'The section starting now (1-based)' },
  tags: ['you are here', 'progress', 'agenda', 'section', 'chapter', 'where we are', 'roadmap of the talk', 'outline', 'transition', 'next up'],
  samples: [
    { kicker: 'Where we are', sections: ['The problem', 'What we built', 'Traction', 'The market', 'The ask'], current: 3 },
    { kicker: 'Today’s lesson', sections: ['What is weather?', 'The water cycle', 'Clouds and rain', 'Our experiment'], current: 2 },
    { kicker: 'Agenda', sections: ['Welcome', 'Results so far', 'Office move', 'Team awards', 'Questions'], current: 4 },
  ],
  layout: (c, s) => {
    const m = s.margin
    const secs = c.sections.slice(0, 7)
    const cur = Math.min(secs.length, Math.max(1, Math.round(c.current)))
    const top = m + 90
    const rowH = Math.min(140, (H - m - top) / Math.max(secs.length, 1))
    const lx = m + 22
    const listW = 1040
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: listW, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      vline('track', 'track', lx, top + rowH / 2, rowH * (secs.length - 1), s.color.line, 4, step(s, 0, 0)),
      display('count', 'value', { x: m + listW + 60, y: (H - 300) / 2, w: W - m - (m + listW + 60), h: 300 }, `${cur}/${secs.length}`, s, 260, { align: 'right', valign: 'middle', upper: false, lineHeight: 1, color: s.color.accentText, fit: { min: 120 } }, step(s, 1, 0)),
    ]
    secs.forEach((name, i) => {
      const n = i + 1
      const mid = top + i * rowH + rowH / 2
      const done = n < cur
      const now = n === cur
      els.push(ellipse(`dot-${n}`, 'dot', { x: lx - 18, y: mid - 18, w: 36, h: 36 }, now || done ? { fill: s.color.accent } : { fill: s.color.bg, stroke: { color: s.color.line, width: 4 } }, step(s, 0, 1 + i)))
      els.push(now
        ? display(`section-${n}`, 'current', { x: m + 80, y: mid - 44, w: listW - 80, h: 88 }, name, s, 72, { lineHeight: 1.15, fit: { min: 40 } }, step(s, 0, 1 + i))
        : strong(`section-${n}`, 'section', { x: m + 80, y: mid - 26, w: listW - 80, h: 52 }, name, s, 40, { weight: 400, color: done ? s.color.muted : s.color.ink, fit: { min: 28 } }, step(s, 0, 1 + i)))
    })
    return els
  },
}

