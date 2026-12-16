import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, cap, columns, display, ellipse, header, hline, label, prose, rect, statusColor, statusOf, step, strong, vline } from './kit.ts'

export const statusReport: Pattern<{ kicker: string; title: string; streams: { name: string; status: string; note: string }[] }> = {
  id: 'status-report',
  name: 'Status report',
  intent: 'work',
  summary: 'Each workstream with a green, amber or red status and one line on why.',
  whenToUse: 'Weekly or monthly project updates and steering meetings, when leaders need to see at a glance what is on track and where help is needed. Three to five workstreams.',
  fields: { kicker: 'Label (1–3 words)', title: 'The overall picture (≤ 8 words)', streams: '3–5 items: name (≤ 4 words), status ("on track", "at risk" or "off track"; colour words and "blocked" also work), note (≤ 14 words)' },
  tags: ['status', 'status report', 'rag', 'red amber green', 'project update', 'progress report', 'weekly update', 'steering committee', 'health check', 'traffic light'],
  samples: [
    { kicker: 'Launch status', title: 'Two weeks out and mostly on track', streams: [{ name: 'Mobile apps', status: 'on track', note: 'Both stores approved the release build on Tuesday.' }, { name: 'Payments', status: 'at risk', note: 'Bank review takes five more days; we have a fallback.' }, { name: 'Marketing site', status: 'on track', note: 'Copy and screenshots are final.' }, { name: 'Support team', status: 'off track', note: 'Two hires start late, so we need cover from engineering.' }] },
    { kicker: 'Science fair', title: 'Where each team is this week', streams: [{ name: 'Volcano team', status: 'on track', note: 'Model is built and the eruption test worked.' }, { name: 'Plant growth', status: 'at risk', note: 'Seeds sprouted late; they need two more days of light.' }, { name: 'Solar oven', status: 'on track', note: 'Reached 70 °C on a sunny afternoon.' }, { name: 'Weather station', status: 'off track', note: 'Sensor is broken; a new one arrives Friday.' }] },
    { kicker: 'Programme update', title: 'Office move is on schedule overall', streams: [{ name: 'New lease', status: 'on track', note: 'Signed, keys on the first of the month.' }, { name: 'IT and network', status: 'at risk', note: 'Fibre install slipped a week; mobile hotspots as backup.' }, { name: 'Furniture', status: 'on track', note: 'Delivery booked for the weekend before the move.' }, { name: 'Team comms', status: 'on track', note: 'Floor plan and seating shared with everyone.' }, { name: 'Old office exit', status: 'at risk', note: 'Repairs quote is higher than planned.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const rows = c.streams.slice(0, 6)
    const top = h.y + 60
    const rowH = Math.min(140, (H - m - top) / Math.max(rows.length, 1))
    const stX = m + 470
    const noteX = m + 760
    const els: Element[] = [...h.els]
    rows.forEach((r, i) => {
      const n = i + 1
      const y = top + i * rowH
      const mid = y + rowH / 2
      const col = statusColor(s, statusOf(r.status))
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, i * 4)),
        strong(`name-${n}`, 'name', { x: m, y: mid - 26, w: stX - m - 30, h: 52 }, r.name, s, 40, {}, step(s, 1, i * 4 + 1)),
        ellipse(`dot-${n}`, 'status-dot', { x: stX, y: mid - 14, w: 28, h: 28 }, { fill: col }, step(s, 1, i * 4 + 2)),
        strong(`status-${n}`, 'status', { x: stX + 46, y: mid - 22, w: noteX - stX - 76, h: 44 }, cap(r.status), s, 32, { color: col, fit: { min: 24 } }, step(s, 1, i * 4 + 2)),
        prose(`note-${n}`, 'note', { x: noteX, y: y + 10, w: W - m - noteX, h: rowH - 20 }, r.note, s, 32, { valign: 'middle' }, step(s, 1, i * 4 + 3)),
      )
    })
    return els
  },
}

export const okrs: Pattern<{ kicker: string; objective: string; results: { text: string; progress: number }[] }> = {
  id: 'okrs',
  name: 'OKRs',
  intent: 'work',
  headline: 'objective',
  summary: 'One objective and its key results, each with a progress bar.',
  whenToUse: 'Quarterly goals, team planning and progress check-ins. One objective per slide with two to four measurable key results.',
  fields: { kicker: 'Label, e.g. "Q3 objective" (1–3 words)', objective: 'The objective (≤ 10 words)', results: '2–4 items: text (≤ 12 words) + progress (0–100)' },
  tags: ['okr', 'okrs', 'objectives', 'key results', 'goals', 'targets', 'progress', 'quarterly goals', 'planning'],
  samples: [
    { kicker: 'Q3 objective', objective: 'Make the first week feel effortless', results: [{ text: 'Half of new users plan a full week of meals', progress: 72 }, { text: 'Time to first shopping list under three minutes', progress: 45 }, { text: 'Day-7 retention from 38% to 50%', progress: 30 }] },
    { kicker: 'Class goal', objective: 'Everyone reads with confidence by spring', results: [{ text: 'Read twenty minutes every school day', progress: 85 }, { text: 'Finish four chapter books each', progress: 50 }, { text: 'Present one book review to the class', progress: 20 }] },
    { kicker: 'Team objective', objective: 'Answer every customer faster than anyone', results: [{ text: 'First reply in under one hour, around the clock', progress: 64 }, { text: 'Resolve 80% of tickets in one reply', progress: 52 }, { text: 'Satisfaction score above 95%', progress: 90 }, { text: 'Publish 40 new help articles', progress: 35 }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.objective, 88, 2)
    const rs = c.results.slice(0, 4)
    const top = h.y + 50
    const rowH = Math.min(150, (H - m - top) / Math.max(rs.length, 1))
    const textW = 860
    const barX = m + textW + 60
    const barW = W - m - barX - 200
    const r = Math.min(s.radius, 12)
    const els: Element[] = [...h.els]
    rs.forEach((res, i) => {
      const n = i + 1
      const p = Math.max(0, Math.min(100, res.progress))
      const y = top + i * rowH
      const mid = y + rowH / 2
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, i * 3)),
        prose(`result-${n}`, 'result', { x: m, y: y + 12, w: textW, h: rowH - 24 }, res.text, s, 34, { color: s.color.ink, valign: 'middle' }, step(s, 1, i * 3)),
        rect(`track-${n}`, 'track', { x: barX, y: mid - 12, w: barW, h: 24 }, { fill: s.color.surface, radius: r }, step(s, 1, i * 3 + 1)),
        rect(`fill-${n}`, 'bar', { x: barX, y: mid - 12, w: Math.max(6, (barW * p) / 100), h: 24 }, { fill: s.color.accent, radius: r }, step(s, 1, i * 3 + 1)),
        display(`pct-${n}`, 'value', { x: barX + barW + 24, y: mid - 34, w: 176, h: 68 }, `${Math.round(p)}%`, s, 56, { upper: false, lineHeight: 1.15, align: 'right', color: s.color.accentText, fit: { min: 36 } }, step(s, 1, i * 3 + 2)),
      )
    })
    return els
  },
}

export const risks: Pattern<{ kicker: string; title: string; risks: { risk: string; level: string; plan: string }[] }> = {
  id: 'risks',
  name: 'Risks',
  intent: 'work',
  summary: 'What could go wrong, how bad it would be and what you will do about it.',
  whenToUse: 'Project plans, launches, board updates and safety briefings. Two to five risks, worst first, each with a concrete plan.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the risks are about (≤ 8 words)', risks: '2–5 items: risk (≤ 8 words), level ("high", "medium" or "low"), plan (≤ 14 words)' },
  tags: ['risks', 'risk register', 'mitigation', 'threats', 'what could go wrong', 'contingency', 'issues', 'concerns', 'safety'],
  samples: [
    { kicker: 'Launch risks', title: 'What could stop us shipping on time', risks: [{ risk: 'Payment provider approval is late', level: 'high', plan: 'Launch with card payments only and add wallets the week after.' }, { risk: 'Servers struggle with launch traffic', level: 'medium', plan: 'Load test at ten times our forecast and keep a waiting room ready.' }, { risk: 'Store review rejects the app', level: 'low', plan: 'Submit a week early and follow the review notes from last time.' }] },
    { kicker: 'Field trip', title: 'Keeping everyone safe at the river', risks: [{ risk: 'A student slips near the water', level: 'high', plan: 'Stay behind the rope line and wear shoes with grip.' }, { risk: 'Bad weather on the day', level: 'medium', plan: 'Check the forecast at 7 am and use the museum plan if it rains.' }, { risk: 'Someone gets separated', level: 'low', plan: 'Buddy pairs, head counts every hour and a meeting point.' }] },
    { kicker: 'Migration', title: 'Moving to the new billing system', risks: [{ risk: 'Customers are charged twice', level: 'high', plan: 'Run both systems side by side for one month and compare.' }, { risk: 'Finance reports break', level: 'medium', plan: 'Rebuild the five key reports first and sign them off.' }, { risk: 'Support sees more tickets', level: 'medium', plan: 'Brief the team and publish a help article on day one.' }, { risk: 'Old invoices are hard to find', level: 'low', plan: 'Keep the old system read-only for a year.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const rows = c.risks.slice(0, 5)
    const lvX = m + 640
    const planX = m + 900
    const headY = h.y + 50
    const top = headY + 60
    const rowH = Math.min(150, (H - m - top) / Math.max(rows.length, 1))
    const els: Element[] = [
      ...h.els,
      label('head-risk', 'column-head', { x: m, y: headY, w: lvX - m - 40, h: 40 }, 'Risk', s, { color: s.color.muted }, step(s, 1, 0)),
      label('head-level', 'column-head', { x: lvX, y: headY, w: planX - lvX - 40, h: 40 }, 'Impact', s, { color: s.color.muted }, step(s, 1, 0)),
      label('head-plan', 'column-head', { x: planX, y: headY, w: W - m - planX, h: 40 }, 'What we will do', s, { color: s.color.muted }, step(s, 1, 0)),
    ]
    rows.forEach((r, i) => {
      const n = i + 1
      const y = top + i * rowH
      const mid = y + rowH / 2
      const col = statusColor(s, statusOf(r.level))
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, 1 + i * 4)),
        strong(`risk-${n}`, 'risk', { x: m, y: y + 12, w: lvX - m - 40, h: rowH - 24 }, r.risk, s, 36, { valign: 'middle', fit: { min: 32 } }, step(s, 1, 2 + i * 4)),
        rect(`level-bar-${n}`, 'level-bar', { x: lvX, y: mid - 24, w: 8, h: 48 }, { fill: col }, step(s, 1, 3 + i * 4)),
        strong(`level-${n}`, 'level', { x: lvX + 30, y: mid - 22, w: planX - lvX - 70, h: 44 }, cap(r.level), s, 34, { color: col, fit: { min: 24 } }, step(s, 1, 3 + i * 4)),
        prose(`plan-${n}`, 'plan', { x: planX, y: y + 12, w: W - m - planX, h: rowH - 24 }, r.plan, s, 32, { valign: 'middle' }, step(s, 1, 4 + i * 4)),
      )
    })
    return els
  },
}

export const kanban: Pattern<{ kicker: string; title: string; columns: { heading: string; items: string[] }[] }> = {
  id: 'kanban',
  name: 'Done, doing, next',
  intent: 'work',
  summary: 'Three columns of cards: what is finished, what is in progress and what comes next.',
  whenToUse: 'Weekly team updates, sprint reviews and stand-ups. Up to four short cards per column.',
  fields: { kicker: 'Label (1–3 words)', title: 'The week in one line (≤ 8 words)', columns: 'Exactly 3 items: heading (1–2 words, e.g. "Done", "Doing", "Next") + items (1–4, ≤ 8 words each)' },
  tags: ['kanban', 'done doing next', 'weekly update', 'sprint review', 'stand-up', 'progress', 'to do', 'board', 'team update'],
  samples: [
    { kicker: 'This week', title: 'Shared lists are almost ready', columns: [{ heading: 'Done', items: ['Invite friends by link', 'Live sync between phones', 'Fixed the offline crash'] }, { heading: 'Doing', items: ['Who-bought-what labels', 'Beta with 40 families'] }, { heading: 'Next', items: ['Store screenshots', 'Launch email', 'Price test for teams'] }] },
    { kicker: 'Our project', title: 'The class garden so far', columns: [{ heading: 'Done', items: ['Picked the sunny corner', 'Built two raised beds', 'Planted the tomatoes'] }, { heading: 'Doing', items: ['Watering rota for each week', 'Painting the signs'] }, { heading: 'Next', items: ['Plant beans and carrots', 'Measure growth every Friday'] }] },
    { kicker: 'Sprint 14', title: 'Faster checkout is in review', columns: [{ heading: 'Done', items: ['One-tap payment on iOS', 'Saved addresses', 'Error messages rewritten'] }, { heading: 'Doing', items: ['Android payment sheet', 'Load testing checkout', 'Accessibility review'] }, { heading: 'Next', items: ['Gift cards', 'Receipts by email'] }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = h.y + 56
    const gap = 20
    const cardTop = top + 90
    const els: Element[] = [...h.els]
    columns(s, 3, 48).forEach(({ x, w }, i) => {
      const col = c.columns[i]
      if (!col) return
      const n = i + 1
      const items = col.items.slice(0, 4)
      const cardH = Math.min(130, (H - m - cardTop - 3 * gap) / 4)
      els.push(
        strong(`heading-${n}`, 'heading', { x, y: top, w: w - 80, h: 52 }, col.heading, s, 42, {}, step(s, n, 0)),
        body(`count-${n}`, 'count', { x: x + w - 80, y: top + 4, w: 80, h: 44 }, String(items.length), s, 34, { align: 'right', color: s.color.muted }, step(s, n, 0)),
        rect(`underline-${n}`, 'rule', { x, y: top + 66, w, h: 6 }, { fill: i === 1 ? s.color.accent : s.color.line }, step(s, n, 0)),
      )
      items.forEach((it, j) => {
        const y = cardTop + j * (cardH + gap)
        els.push(
          rect(`card-${n}-${j + 1}`, 'card', { x, y, w, h: cardH }, { fill: s.color.surface, radius: Math.min(s.radius, 16) }, step(s, n, 1 + j)),
          body(`item-${n}-${j + 1}`, 'item', { x: x + 28, y: y + 12, w: w - 56, h: cardH - 24 }, it, s, 32, { color: s.color.ink, valign: 'middle', lineHeight: 1.3, fit: { min: 32 } }, step(s, n, 1 + j)),
        )
      })
    })
    return els
  },
}

export const nextSteps: Pattern<{ kicker: string; title: string; actions: { task: string; owner: string; due: string }[] }> = {
  id: 'next-steps',
  name: 'Next steps',
  intent: 'work',
  summary: 'Action items with an owner and a due date, so everyone leaves knowing who does what.',
  whenToUse: 'The end of meetings, workshops and project kick-offs. Two to five concrete actions.',
  fields: { kicker: 'Label (1–3 words)', title: 'What happens now (≤ 8 words)', actions: '2–5 items: task (≤ 10 words), owner (name or team, ≤ 3 words), due (≤ 12 chars)' },
  tags: ['next steps', 'action items', 'actions', 'follow up', 'owners', 'to do', 'who does what', 'meeting wrap up', 'deadlines'],
  samples: [
    { kicker: 'Next steps', title: 'Who does what before launch', actions: [{ task: 'Finish the payment fallback', owner: 'Dev team', due: 'Fri 12 Jun' }, { task: 'Record the onboarding video', owner: 'Maya', due: 'Mon 15 Jun' }, { task: 'Book the launch-day support rota', owner: 'Sam', due: 'Wed 17 Jun' }, { task: 'Send the beta survey', owner: 'Priya', due: 'Today' }] },
    { kicker: 'Homework', title: 'Before our next lesson', actions: [{ task: 'Read chapter four of the novel', owner: 'Everyone', due: 'Tuesday' }, { task: 'Bring a leaf from home', owner: 'Everyone', due: 'Wednesday' }, { task: 'Prepare the group poster', owner: 'Group B', due: 'Friday' }] },
    { kicker: 'Actions', title: 'Agreed in the steering meeting', actions: [{ task: 'Approve the revised budget', owner: 'Finance', due: '30 June' }, { task: 'Share the new seating plan', owner: 'Facilities', due: '2 July' }, { task: 'Run the fire drill in the new office', owner: 'Ops', due: '9 July' }, { task: 'Post the move FAQ on the intranet', owner: 'Comms', due: '3 July' }, { task: 'Return the old access cards', owner: 'All staff', due: '31 July' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const rows = c.actions.slice(0, 6)
    const dueW = 240
    const ownerW = 320
    const taskX = m + 76
    const ownerX = W - m - dueW - ownerW - 40
    const headY = h.y + 50
    const top = headY + 60
    const rowH = Math.min(120, (H - m - top) / Math.max(rows.length, 1))
    const els: Element[] = [
      ...h.els,
      label('head-task', 'column-head', { x: taskX, y: headY, w: ownerX - taskX - 40, h: 40 }, 'Action', s, { color: s.color.muted }, step(s, 1, 0)),
      label('head-owner', 'column-head', { x: ownerX, y: headY, w: ownerW, h: 40 }, 'Owner', s, { color: s.color.muted }, step(s, 1, 0)),
      label('head-due', 'column-head', { x: W - m - dueW, y: headY, w: dueW, h: 40 }, 'Due', s, { color: s.color.muted, align: 'right' }, step(s, 1, 0)),
    ]
    rows.forEach((a, i) => {
      const n = i + 1
      const y = top + i * rowH
      const mid = y + rowH / 2
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, 1 + i)),
        rect(`box-${n}`, 'checkbox', { x: m, y: mid - 20, w: 40, h: 40 }, { stroke: { color: s.color.accent, width: 3 }, radius: Math.min(s.radius, 8) }, step(s, 1, 1 + i)),
        strong(`task-${n}`, 'task', { x: taskX, y: y + 8, w: ownerX - taskX - 40, h: rowH - 16 }, a.task, s, 36, { valign: 'middle', fit: { min: 32 } }, step(s, 1, 1 + i)),
        body(`owner-${n}`, 'owner', { x: ownerX, y: mid - 24, w: ownerW, h: 48 }, a.owner, s, 34, { color: s.color.ink, fit: { min: 26 } }, step(s, 1, 1 + i)),
        strong(`due-${n}`, 'due', { x: W - m - dueW, y: mid - 24, w: dueW, h: 48 }, a.due, s, 34, { align: 'right', color: s.color.accentText, fit: { min: 26 } }, step(s, 1, 1 + i)),
      )
    })
    return els
  },
}

export const decision: Pattern<{ kicker: string; recommendation: string; reasons: string[]; need: string }> = {
  id: 'decision',
  name: 'Recommendation',
  intent: 'work',
  headline: 'recommendation',
  summary: 'The decision you recommend in big type, three reasons beside it and what you need to go ahead.',
  whenToUse: 'Proposals, steering meetings and board papers, when you want a yes. Lead with the answer, then the why, then the ask.',
  fields: { kicker: 'Label, e.g. "We recommend" (1–3 words)', recommendation: 'The decision (≤ 12 words)', reasons: 'Exactly 3 reasons (≤ 14 words each)', need: 'What you need to proceed (≤ 16 words)' },
  tags: ['recommendation', 'decision', 'proposal', 'we recommend', 'approval', 'business case', 'conclusion', 'answer first', 'executive summary'],
  samples: [
    { kicker: 'We recommend', recommendation: 'Launch shared lists to all users in June', reasons: ['Beta families planned 40% more meals together.', 'Support load stayed flat across six weeks.', 'It is the most requested feature two quarters running.'], need: 'Approval today and two extra support shifts for launch week.' },
    { kicker: 'Our answer', recommendation: 'Plant the school garden on the south side', reasons: ['It gets six hours of sun even in winter.', 'There is a water tap a few steps away.', 'Every classroom can see it from the windows.'], need: 'Permission from the head and one Saturday of help from parents.' },
    { kicker: 'Recommendation', recommendation: 'Move to a four-day support rota', reasons: ['Response times held steady in the two-month pilot.', 'Sick days fell by a third.', 'Customers rated us higher, not lower.'], need: 'Sign-off from HR and a one-month notice to the team.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const bandH = 128
    const bandY = H - m - bandH
    const leftW = 820
    const rx = m + leftW + 100
    const rw = W - m - rx
    const reasons = c.reasons.slice(0, 3)
    const rowH = (bandY - 50 - m) / 3
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: leftW, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('recommendation', 'title', { x: m, y: m + 64, w: leftW, h: bandY - 50 - m - 64 }, c.recommendation, s, 92, {}, step(s, 0, 1)),
      vline('divider', 'rule', rx - 50, m, bandY - 50 - m, s.color.line, 2, step(s, 1, 0)),
    ]
    reasons.forEach((r, i) => {
      const n = i + 1
      const y = m + i * rowH
      els.push(
        display(`index-${n}`, 'index', { x: rx, y, w: 80, h: 60 }, String(n), s, 48, { color: s.color.accentText, upper: false, lineHeight: 1.15, fit: { min: 40 } }, step(s, 1, 1 + i * 2)),
        prose(`reason-${n}`, 'reason', { x: rx + 90, y: y + 4, w: rw - 90, h: rowH - 24 }, r, s, 34, { color: s.color.ink }, step(s, 1, 2 + i * 2)),
      )
    })
    els.push(
      rect('band', 'band', { x: m, y: bandY, w: W - 2 * m, h: bandH }, { fill: s.color.accent, radius: s.radius }, step(s, 2, 0)),
      strong('need', 'need', { x: m + 48, y: bandY + 16, w: W - 2 * m - 96, h: bandH - 32 }, c.need, s, 36, { color: s.color.onAccent, valign: 'middle', fit: { min: 32 } }, step(s, 2, 1)),
    )
    return els
  },
}

export const gantt: Pattern<{ kicker: string; title: string; periods: string[]; tasks: { name: string; start: number; end: number }[]; today: number }> = {
  id: 'gantt',
  name: 'Gantt chart',
  intent: 'work',
  summary: 'Tasks as bars across weeks or months, with a marker for today.',
  whenToUse: 'Project plans and schedules where overlap and order matter. Four to twelve periods and two to six tasks; keep period labels short ("W1", "Jan").',
  fields: { kicker: 'Label (1–3 words)', title: 'What the plan delivers (≤ 8 words)', periods: '4–12 short labels (≤ 4 chars), e.g. "W1" or "Jan"', tasks: '2–6 items: name (≤ 4 words), start and end (period numbers, 1-based, inclusive)', today: 'Period number to mark as today (0 hides it)' },
  tags: ['gantt', 'gantt chart', 'project plan', 'schedule', 'timeline', 'plan', 'weeks', 'milestones', 'delivery plan'],
  samples: [
    { kicker: 'Plan', title: 'Eight weeks to shared lists', periods: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'], tasks: [{ name: 'Research', start: 1, end: 2 }, { name: 'Design', start: 2, end: 4 }, { name: 'Build', start: 3, end: 7 }, { name: 'Beta test', start: 6, end: 7 }, { name: 'Launch', start: 8, end: 8 }], today: 4 },
    { kicker: 'Term plan', title: 'Our science project by month', periods: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'], tasks: [{ name: 'Pick a question', start: 1, end: 1 }, { name: 'Experiment', start: 2, end: 4 }, { name: 'Write it up', start: 4, end: 5 }, { name: 'Science fair', start: 6, end: 6 }], today: 3 },
    { kicker: 'Roll-out', title: 'New system live by the end of Q4', periods: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], tasks: [{ name: 'Vendor setup', start: 1, end: 2 }, { name: 'Data migration', start: 2, end: 4 }, { name: 'Staff training', start: 4, end: 5 }, { name: 'Parallel run', start: 5, end: 6 }, { name: 'Switch off old', start: 6, end: 6 }], today: 2 },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const periods = c.periods.slice(0, 12)
    const tasks = c.tasks.slice(0, 6)
    const np = Math.max(periods.length, 1)
    const gridX = m + 420
    const colW = (W - m - gridX) / np
    const labelY = h.y + 50
    const gridTop = labelY + 60
    const gridBot = H - m - 56
    const rowH = Math.min(110, (gridBot - gridTop) / Math.max(tasks.length, 1))
    const els: Element[] = [...h.els]
    periods.forEach((p, i) => {
      els.push(
        body(`period-${i + 1}`, 'period', { x: gridX + i * colW + 4, y: labelY, w: colW - 8, h: 40 }, p, s, 28, { align: 'center', fit: { min: 24 } }, step(s, 1, 0)),
        vline(`grid-${i + 1}`, 'grid', gridX + i * colW, gridTop, gridBot - gridTop, s.color.line, 2, step(s, 1, 0)),
      )
    })
    els.push(vline('grid-end', 'grid', W - m, gridTop, gridBot - gridTop, s.color.line, 2, step(s, 1, 0)))
    tasks.forEach((t, i) => {
      const n = i + 1
      const a = Math.min(Math.max(1, Math.round(t.start)), np)
      const b = Math.min(Math.max(a, Math.round(t.end)), np)
      const y = gridTop + i * rowH
      const bh = Math.min(52, rowH * 0.5)
      els.push(
        strong(`task-${n}`, 'task', { x: m, y: y + (rowH - 48) / 2, w: gridX - m - 30, h: 48 }, t.name, s, 36, { fit: { min: 26 } }, step(s, 2, i * 2)),
        rect(`bar-${n}`, 'bar', { x: gridX + (a - 1) * colW + 6, y: y + (rowH - bh) / 2, w: (b - a + 1) * colW - 12, h: bh }, { fill: s.color.accent, radius: Math.min(s.radius, bh / 2) }, step(s, 2, i * 2 + 1)),
      )
    })
    if (c.today >= 1 && c.today <= np) {
      const tx = gridX + (c.today - 0.5) * colW
      els.push(
        vline('today-line', 'today', tx, gridTop - 10, gridBot - gridTop + 20, s.color.ink, 4, step(s, 3, 0)),
        strong('today', 'today-label', { x: Math.min(tx - 100, W - m - 200), y: gridBot + 14, w: 200, h: 42 }, 'Today', s, 30, { align: 'center', fit: { min: 24 } }, step(s, 3, 1)),
      )
    }
    return els
  },
}

export const checklist: Pattern<{ kicker: string; title: string; items: { text: string; done: boolean }[] }> = {
  id: 'checklist',
  name: 'Checklist',
  intent: 'work',
  summary: 'A list of tasks with ticked and open boxes and a count of how many are done.',
  whenToUse: 'Launch readiness, packing lists, requirements and onboarding: anywhere the audience needs to see what is finished and what is left. Three to eight items.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the list gets you to (≤ 8 words)', items: '3–8 items: text (≤ 8 words) + done (true or false)' },
  tags: ['checklist', 'to do', 'todo list', 'launch checklist', 'readiness', 'requirements', 'tasks', 'tick boxes', 'packing list'],
  samples: [
    { kicker: 'Launch checklist', title: 'Ready for the app stores', items: [{ text: 'Release build approved', done: true }, { text: 'Privacy labels filled in', done: true }, { text: 'Screenshots for every size', done: true }, { text: 'Support articles published', done: false }, { text: 'Launch email scheduled', done: false }, { text: 'Status page live', done: true }] },
    { kicker: 'Field trip', title: 'What to bring on Friday', items: [{ text: 'Signed permission slip', done: true }, { text: 'Packed lunch and water', done: false }, { text: 'Raincoat', done: false }, { text: 'Notebook and pencil', done: true }] },
    { kicker: 'First week', title: 'Everything a new hire needs', items: [{ text: 'Laptop and accounts set up', done: true }, { text: 'Meet your buddy', done: true }, { text: 'Security training', done: false }, { text: 'Read the team handbook', done: true }, { text: 'Ship one small change', done: false }, { text: 'Lunch with the team', done: false }, { text: 'Set goals with your manager', done: false }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const items = c.items.slice(0, 8)
    const done = items.filter((i) => i.done).length
    const progY = h.y + 40
    const r = Math.min(s.radius, 8)
    const barW = 520
    const els: Element[] = [
      ...h.els,
      strong('progress', 'progress', { x: m, y: progY, w: 520, h: 48 }, `${done} of ${items.length} done`, s, 36, { color: s.color.accentText }, step(s, 1, 0)),
      rect('track', 'track', { x: m + 560, y: progY + 16, w: barW, h: 16 }, { fill: s.color.surface, radius: r }, step(s, 1, 0)),
      rect('fill', 'bar', { x: m + 560, y: progY + 16, w: Math.max(6, (barW * done) / Math.max(items.length, 1)), h: 16 }, { fill: s.color.accent, radius: r }, step(s, 1, 0)),
    ]
    const cols = items.length > 4 ? 2 : 1
    const perCol = Math.ceil(items.length / cols)
    const top = progY + 100
    const rowH = Math.min(120, (H - m - top) / Math.max(perCol, 1))
    const grid = columns(s, cols, 80)
    items.forEach((it, i) => {
      const n = i + 1
      const { x, w } = grid[Math.floor(i / perCol)]
      const y = top + (i % perCol) * rowH
      const mid = y + rowH / 2
      els.push(rect(`box-${n}`, 'checkbox', { x, y: mid - 24, w: 48, h: 48 }, { stroke: { color: it.done ? s.color.accent : s.color.muted, width: 4 }, radius: r }, step(s, 2, i * 2)))
      if (it.done) els.push(rect(`tick-${n}`, 'tick', { x: x + 12, y: mid - 12, w: 24, h: 24 }, { fill: s.color.accent, radius: Math.min(r, 4) }, step(s, 2, i * 2)))
      els.push(strong(`item-${n}`, 'item', { x: x + 80, y: mid - 26, w: w - 80, h: 52 }, it.text, s, 38, { weight: 400, color: it.done ? s.color.ink : s.color.muted, fit: { min: 32 } }, step(s, 2, i * 2 + 1)))
    })
    return els
  },
}
