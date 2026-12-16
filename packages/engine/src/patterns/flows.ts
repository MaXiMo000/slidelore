import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, label, prose, rect, statusColor, step, strong, vline } from './kit.ts'

type Point = { heading: string; body: string }

export const hubSpoke: Pattern<{ kicker: string; title: string; center: string; spokes: Point[] }> = {
  id: 'hub-spoke',
  name: 'Hub and spokes',
  intent: 'structure',
  summary: 'One central idea with four to six connected parts around it.',
  whenToUse: 'An ecosystem, a platform and its parts, a topic and its sub-topics, or a team and the groups it serves.',
  fields: { kicker: 'Label (1–3 words)', title: 'What connects the parts (≤ 8 words)', center: 'The central idea (≤ 3 words)', spokes: '4–6 items: heading (≤ 3 words) + body (≤ 8 words)' },
  tags: ['hub and spoke', 'ecosystem', 'mind map', 'central idea', 'platform', 'connected', 'network', 'topics', 'radial', 'parts'],
  samples: [
    { kicker: 'Platform', title: 'Everything connects to the plan', center: 'Weekly plan', spokes: [{ heading: 'Recipes', body: 'Dinners your family already likes.' }, { heading: 'Pantry', body: 'What you have at home right now.' }, { heading: 'Stores', body: 'Live prices from nearby shops.' }, { heading: 'Budget', body: 'What you can spend this week.' }, { heading: 'Household', body: 'Who eats what, and when.' }, { heading: 'Lists', body: 'Shared and ticked off live.' }] },
    { kicker: 'Mind map', title: 'What plants need to grow', center: 'A plant', spokes: [{ heading: 'Light', body: 'Sunlight gives the leaves energy.' }, { heading: 'Water', body: 'Carried up from the roots to every leaf.' }, { heading: 'Air', body: 'Carbon dioxide enters through tiny pores.' }, { heading: 'Nutrients', body: 'Minerals from the soil build new cells.' }] },
    { kicker: 'Support hub', title: 'One team behind every channel', center: 'Support', spokes: [{ heading: 'Email', body: 'Replies within one hour, all day.' }, { heading: 'Chat', body: 'Live in the app during office hours.' }, { heading: 'Phone', body: 'For urgent account problems.' }, { heading: 'Help centre', body: 'Answers to the top 40 questions.' }, { heading: 'Community', body: 'Customers helping each other.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const spokes = c.spokes.slice(0, 6)
    const top = h.y + 50
    const areaH = H - m - top
    const d = Math.min(300, areaH - 40)
    const cx = W / 2
    const cy = top + areaH / 2
    const cardW = (W - 2 * m - d - 240) / 2
    const gap = 24
    const half = Math.ceil(spokes.length / 2)
    const els: Element[] = [
      ...h.els,
      ellipse('hub', 'hub', { x: cx - d / 2, y: cy - d / 2, w: d, h: d }, { fill: s.color.accent }, step(s, 1, 0)),
      display('center', 'center', { x: cx - d * 0.38, y: cy - d * 0.3, w: d * 0.76, h: d * 0.6 }, c.center, s, 52, { align: 'center', valign: 'middle', lineHeight: 1.05, color: s.color.onAccent, fit: { min: 30 } }, step(s, 1, 0)),
    ]
    const side = (items: Point[], x: number, facingRight: boolean, offset: number) => {
      if (!items.length) return
      const cardH = Math.min(200, (areaH - (items.length - 1) * gap) / items.length)
      const y0 = cy - (items.length * cardH + (items.length - 1) * gap) / 2
      const inner = facingRight ? x + cardW : x
      const busX = facingRight ? inner + 60 : inner - 60
      const mids = items.map((_, i) => y0 + i * (cardH + gap) + cardH / 2)
      const hubEdge = facingRight ? cx - d / 2 : cx + d / 2
      const tag = facingRight ? 'left' : 'right'
      els.push(hline(`spine-${tag}`, 'connector', Math.min(busX, hubEdge), cy, Math.abs(hubEdge - busX), s.color.line, 3, step(s, 2, 0)))
      if (items.length > 1) els.push(vline(`bus-${tag}`, 'connector', busX, mids[0], mids[mids.length - 1] - mids[0], s.color.line, 3, step(s, 2, 0)))
      items.forEach((it, i) => {
        const n = offset + i + 1
        const y = y0 + i * (cardH + gap)
        els.push(
          hline(`link-${n}`, 'connector', Math.min(inner, busX), mids[i], 60, s.color.line, 3, step(s, 2, n)),
          rect(`card-${n}`, 'card', { x, y, w: cardW, h: cardH }, { fill: s.color.surface, radius: Math.min(s.radius, 16) }, step(s, 2, n)),
          strong(`heading-${n}`, 'heading', { x: x + 28, y: y + 16, w: cardW - 56, h: 46 }, it.heading, s, 36, { fit: { min: 28 } }, step(s, 2, n)),
          prose(`body-${n}`, 'body', { x: x + 28, y: y + 66, w: cardW - 56, h: cardH - 78 }, it.body, s, 32, { lineHeight: 1.3 }, step(s, 2, n)),
        )
      })
    }
    side(spokes.slice(0, half), m, true, 0)
    side(spokes.slice(half), W - m - cardW, false, half)
    return els
  },
}

export const causeEffect: Pattern<{ kicker: string; title: string; causes: string[]; effect: string; note: string }> = {
  id: 'cause-effect',
  name: 'Cause and effect',
  intent: 'structure',
  summary: 'Two to four causes joined into the one effect they produce.',
  whenToUse: 'Root-cause analysis, history and science lessons, incident reviews and explaining why a number moved.',
  fields: { kicker: 'Label (1–3 words)', title: 'The question being answered (≤ 8 words)', causes: '2–4 causes (≤ 10 words each)', effect: 'The effect (≤ 10 words)', note: 'What follows from it (≤ 18 words)' },
  tags: ['cause and effect', 'root cause', 'why', 'drivers', 'reasons', 'consequences', 'fishbone', 'factors', 'because', 'analysis'],
  samples: [
    { kicker: 'Why it happens', title: 'Why families waste so much food', causes: ['No plan, so they buy on impulse', 'Forgetting what is already at home', 'Big packs that are cheaper per item'], effect: 'A third of the food bought is thrown away', note: 'Fix the plan and the other two causes shrink with it.' },
    { kicker: 'History', title: 'Why the Titanic sank so fast', causes: ['It sailed too fast through an ice field', 'Lookouts had no binoculars', 'The iceberg split six compartments open'], effect: 'The ship sank in under three hours', note: 'New laws after 1912 required lifeboats for everyone on board.' },
    { kicker: 'Incident review', title: 'Why checkout went down on Friday', causes: ['A traffic spike from the email campaign', 'A database setting left from testing', 'The alert went to an old channel'], effect: 'Forty minutes of failed payments', note: 'All three are fixed, and campaigns now warn the on-call team first.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const causes = c.causes.slice(0, 4)
    const top = h.y + 50
    const areaH = H - m - top
    const cy = top + areaH / 2
    const cw = 640
    const gap = 20
    const cardH = Math.min(130, (areaH - (causes.length - 1) * gap) / Math.max(causes.length, 1))
    const y0 = cy - (causes.length * cardH + (causes.length - 1) * gap) / 2
    const busX = m + cw + 70
    const ex = busX + 90
    const ew = W - m - ex
    const eh = Math.min(300, areaH - 150)
    const mids = causes.map((_, i) => y0 + i * (cardH + gap) + cardH / 2)
    const els: Element[] = [...h.els]
    causes.forEach((cause, i) => {
      const n = i + 1
      const y = y0 + i * (cardH + gap)
      els.push(
        rect(`cause-box-${n}`, 'card', { x: m, y, w: cw, h: cardH }, { fill: s.color.surface, radius: Math.min(s.radius, 16) }, step(s, 1, i)),
        prose(`cause-${n}`, 'cause', { x: m + 32, y: y + 12, w: cw - 64, h: cardH - 24 }, cause, s, 34, { color: s.color.ink, valign: 'middle' }, step(s, 1, i)),
        hline(`link-${n}`, 'connector', m + cw, mids[i], 70, s.color.line, 3, step(s, 2, 0)),
      )
    })
    if (causes.length > 1) els.push(vline('bus', 'connector', busX, mids[0], mids[mids.length - 1] - mids[0], s.color.line, 3, step(s, 2, 0)))
    els.push(
      hline('spine', 'connector', busX, cy, ex - busX, s.color.line, 3, step(s, 2, 0)),
      rect('effect-box', 'result', { x: ex, y: cy - eh / 2, w: ew, h: eh }, { fill: s.color.accent, radius: s.radius }, step(s, 2, 1)),
      display('effect', 'effect', { x: ex + 48, y: cy - eh / 2 + 32, w: ew - 96, h: eh - 64 }, c.effect, s, 64, { valign: 'middle', lineHeight: 1.1, color: s.color.onAccent, fit: { min: 36 } }, step(s, 2, 2)),
      prose('note', 'note', { x: ex, y: cy + eh / 2 + 28, w: ew, h: H - m - (cy + eh / 2 + 28) }, c.note, s, 32, {}, step(s, 3, 0)),
    )
    return els
  },
}

export const decisionTree: Pattern<{ kicker: string; question: string; branches: { label: string; outcome: string; detail: string }[] }> = {
  id: 'decision-tree',
  name: 'Decision tree',
  intent: 'structure',
  headline: 'question',
  summary: 'A question at the top that branches into two or three answers, each with its outcome.',
  whenToUse: 'If-then guidance, triage rules, buying advice and policies: when the right action depends on one answer.',
  fields: { kicker: 'Label (1–3 words)', question: 'The question (≤ 10 words)', branches: '2–3 items: label (the answer, ≤ 3 words), outcome (≤ 6 words), detail (≤ 14 words)' },
  tags: ['decision tree', 'flowchart', 'if then', 'yes or no', 'branches', 'choose', 'options', 'triage', 'scenarios', 'logic'],
  samples: [
    { kicker: 'Which plan?', question: 'How many people do you cook for?', branches: [{ label: 'Just me', outcome: 'Solo plan', detail: 'Smaller portions and one shopping list a week.' }, { label: '2 to 6', outcome: 'Family plan', detail: 'Shared lists, picky-eater filters and a weekly budget.' }, { label: 'A school', outcome: 'School plan', detail: 'Menus for hundreds, allergy labels and bulk ordering.' }] },
    { kicker: 'Science', question: 'Does the object float in water?', branches: [{ label: 'Yes', outcome: 'Less dense than water', detail: 'Like wood, cork or a plastic ball: try adding weight.' }, { label: 'No', outcome: 'Denser than water', detail: 'Like a stone or a coin: try changing its shape.' }] },
    { kicker: 'Expenses', question: 'Is the purchase over $500?', branches: [{ label: 'No', outcome: 'Buy it and claim it', detail: 'Keep the receipt and submit it within thirty days.' }, { label: 'Yes', outcome: 'Ask your manager first', detail: 'Send the quote; most approvals come back the same day.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const branches = c.branches.slice(0, 3)
    const qw = Math.min(1200, W - 2 * m)
    const qx = (W - qw) / 2
    const qy = m + 60
    const qh = 220
    const busY = qy + qh + 60
    const cardY = busY + 110
    const cols = columns(s, Math.max(branches.length, 1), 64)
    const centers = cols.map((col) => col.x + col.w / 2)
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, { align: 'center' }, step(s, 0, 0)),
      rect('question-box', 'card', { x: qx, y: qy, w: qw, h: qh }, { fill: s.color.surface, radius: s.radius }, step(s, 0, 1)),
      display('question', 'title', { x: qx + 48, y: qy + 24, w: qw - 96, h: qh - 48 }, c.question, s, 68, { align: 'center', valign: 'middle', fit: { min: 36, balance: true } }, step(s, 0, 2)),
      vline('stem', 'connector', W / 2, qy + qh, busY - qy - qh, s.color.line, 3, step(s, 1, 0)),
    ]
    if (branches.length > 1) els.push(hline('bus', 'connector', centers[0], busY, centers[centers.length - 1] - centers[0], s.color.line, 3, step(s, 1, 0)))
    branches.forEach((b, i) => {
      const n = i + 1
      const { x, w } = cols[i]
      els.push(
        vline(`drop-${n}`, 'connector', centers[i], busY, cardY - busY, s.color.line, 3, step(s, 1 + n, 0)),
        strong(`label-${n}`, 'answer', { x: centers[i] + 20, y: busY + 32, w: w / 2 - 20, h: 46 }, b.label, s, 34, { color: s.color.accentText, fit: { min: 24 } }, step(s, 1 + n, 0)),
        rect(`card-${n}`, 'card', { x, y: cardY, w, h: H - m - cardY }, { stroke: { color: s.color.accent, width: 3 }, radius: s.radius }, step(s, 1 + n, 1)),
        strong(`outcome-${n}`, 'outcome', { x: x + 36, y: cardY + 32, w: w - 72, h: 112 }, b.outcome, s, 44, { fit: { min: 32 } }, step(s, 1 + n, 1)),
        prose(`detail-${n}`, 'detail', { x: x + 36, y: cardY + 154, w: w - 72, h: H - m - cardY - 180 }, b.detail, s, 32, {}, step(s, 1 + n, 2)),
      )
    })
    return els
  },
}

export const orgChart: Pattern<{ kicker: string; title: string; lead: { name: string; role: string }; teams: { name: string; role: string; members: string[] }[] }> = {
  id: 'org-chart',
  name: 'Org chart',
  intent: 'people',
  summary: 'Who leads, the teams under them and the people in each team.',
  whenToUse: 'New-joiner decks, reorganisation announcements, project roles and class or club committees. Two to four teams.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the structure is for (≤ 8 words)', lead: 'name (≤ 3 words) + role (≤ 3 words)', teams: '2–4 items: name (≤ 3 words), role (≤ 3 words), members (0–4 names, ≤ 3 words each)' },
  tags: ['org chart', 'organisation chart', 'team structure', 'hierarchy', 'reporting lines', 'who reports to whom', 'departments', 'roles', 'leadership'],
  samples: [
    { kicker: 'Team', title: 'Who does what at Pantry', lead: { name: 'Maya Chen', role: 'CEO' }, teams: [{ name: 'Sam Rivera', role: 'Product', members: ['Lea Novak', 'Tom Hart'] }, { name: 'Ana Ruiz', role: 'Engineering', members: ['Ben Ito', 'Kofi Mensah', 'Iris Wu'] }, { name: 'Priya Shah', role: 'Growth', members: ['Noah Kim', 'Ella Brook'] }] },
    { kicker: 'Class council', title: 'Our class council this term', lead: { name: 'Lena Park', role: 'Class president' }, teams: [{ name: 'Omar Ali', role: 'Events', members: ['Mia', 'Jonas'] }, { name: 'Zoe Grant', role: 'Garden club', members: ['Ravi', 'Ama', 'Leo'] }, { name: 'Finn Doyle', role: 'Library', members: ['Isla', 'Theo'] }] },
    { kicker: 'New structure', title: 'Operations from 1 September', lead: { name: 'Priya Natarajan', role: 'Head of Operations' }, teams: [{ name: 'Jordan Ellis', role: 'Delivery', members: ['North hub', 'South hub'] }, { name: 'Wei Zhang', role: 'Warehouse', members: ['Inbound', 'Picking', 'Returns'] }, { name: 'Sara Lind', role: 'Planning', members: ['Forecasting', 'Rotas'] }, { name: 'Ade Bello', role: 'Fleet', members: ['Vans', 'Maintenance'] }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 80, 1)
    const teams = c.teams.slice(0, 4)
    const lw = 560
    const ly = h.y + 20
    const lh = 124
    const busY = ly + lh + 46
    const ty = busY + 46
    const th = 124
    const cols = columns(s, Math.max(teams.length, 1), 48)
    const centers = cols.map((col) => col.x + col.w / 2)
    const r = Math.min(s.radius, 16)
    const els: Element[] = [
      ...h.els,
      rect('lead-box', 'result', { x: (W - lw) / 2, y: ly, w: lw, h: lh }, { fill: s.color.accent, radius: r }, step(s, 1, 0)),
      strong('lead-name', 'name', { x: (W - lw) / 2 + 24, y: ly + 16, w: lw - 48, h: 50 }, c.lead.name, s, 40, { align: 'center', color: s.color.onAccent, fit: { min: 28 } }, step(s, 1, 0)),
      body('lead-role', 'role', { x: (W - lw) / 2 + 24, y: ly + 68, w: lw - 48, h: 42 }, c.lead.role, s, 32, { align: 'center', color: s.color.onAccent, fit: { min: 24 } }, step(s, 1, 0)),
      vline('stem', 'connector', W / 2, ly + lh, busY - ly - lh, s.color.line, 3, step(s, 2, 0)),
    ]
    if (teams.length > 1) els.push(hline('bus', 'connector', centers[0], busY, centers[centers.length - 1] - centers[0], s.color.line, 3, step(s, 2, 0)))
    teams.forEach((t, i) => {
      const n = i + 1
      const { x, w } = cols[i]
      els.push(
        vline(`drop-${n}`, 'connector', centers[i], busY, ty - busY, s.color.line, 3, step(s, 2, 0)),
        rect(`team-box-${n}`, 'card', { x, y: ty, w, h: th }, { fill: s.color.surface, radius: r }, step(s, 2, 1 + i)),
        strong(`team-name-${n}`, 'name', { x: x + 20, y: ty + 16, w: w - 40, h: 50 }, t.name, s, 36, { align: 'center', fit: { min: 26 } }, step(s, 2, 1 + i)),
        body(`team-role-${n}`, 'role', { x: x + 20, y: ty + 68, w: w - 40, h: 42 }, t.role, s, 32, { align: 'center', color: s.color.accentText, fit: { min: 24 } }, step(s, 2, 1 + i)),
      )
      t.members.slice(0, 4).forEach((p, j) => {
        els.push(body(`member-${n}-${j + 1}`, 'member', { x: x + 20, y: ty + th + 24 + j * 50, w: w - 40, h: 44 }, p, s, 32, { align: 'center', color: s.color.ink, fit: { min: 24 } }, step(s, 3, i)))
      })
    })
    return els
  },
}

export const journey: Pattern<{ kicker: string; title: string; stages: { name: string; feeling: number; note: string }[] }> = {
  id: 'journey',
  name: 'Journey map',
  intent: 'structure',
  summary: 'The stages someone goes through, how each one feels and what happens there.',
  whenToUse: 'Customer and user journeys, onboarding, patient or student experiences: to show where it goes well and where it hurts. Three to six stages.',
  fields: { kicker: 'Label (1–3 words)', title: 'Whose journey and where it hurts (≤ 8 words)', stages: '3–6 items: name (≤ 2 words), feeling (1 = worst to 5 = best), note (≤ 10 words)' },
  tags: ['customer journey', 'user journey', 'journey map', 'experience map', 'stages', 'emotions', 'touchpoints', 'pain points', 'onboarding', 'experience'],
  samples: [
    { kicker: 'Customer journey', title: 'Where new families get stuck', stages: [{ name: 'Discover', feeling: 4, note: 'A friend shares a list with them.' }, { name: 'Sign up', feeling: 4, note: 'Two taps with Apple or Google.' }, { name: 'First plan', feeling: 2, note: 'Too many choices; half give up here.' }, { name: 'First shop', feeling: 3, note: 'The list works, but prices surprise them.' }, { name: 'Week two', feeling: 5, note: 'Dinners are sorted; they invite family.' }] },
    { kicker: 'A seed’s journey', title: 'From seed to sunflower', stages: [{ name: 'Planting', feeling: 3, note: 'Pushed into damp soil, waiting in the dark.' }, { name: 'Sprouting', feeling: 4, note: 'Roots go down and a shoot pushes up.' }, { name: 'Dry spell', feeling: 1, note: 'No rain for a week; leaves droop.' }, { name: 'Blooming', feeling: 5, note: 'Taller than the fence, facing the sun.' }] },
    { kicker: 'New hire journey', title: 'Week one feels too slow', stages: [{ name: 'Offer', feeling: 5, note: 'Excited and ready to start.' }, { name: 'Day one', feeling: 2, note: 'Laptop not ready and no accounts.' }, { name: 'Week one', feeling: 2, note: 'Lots of reading, little real work.' }, { name: 'First task', feeling: 4, note: 'Ships a small fix with a buddy.' }, { name: 'Month one', feeling: 4, note: 'Knows who to ask and feels useful.' }, { name: 'Review', feeling: 5, note: 'Clear goals for the next quarter.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const stages = c.stages.slice(0, 6)
    const cols = columns(s, Math.max(stages.length, 1), 32)
    const nameY = h.y + 40
    const pTop = h.y + 120
    const pBot = pTop + 240
    const dd = 44
    const els: Element[] = [...h.els, hline('baseline', 'axis', m, pBot, W - 2 * m, s.color.line, 2, step(s, 1, 0))]
    stages.forEach((st, i) => {
      const n = i + 1
      const { x, w } = cols[i]
      const f = Math.max(1, Math.min(5, st.feeling))
      const cy = pBot - ((f - 1) / 4) * (pBot - pTop - dd) - dd / 2
      const cx = x + w / 2
      const col = f <= 2 ? statusColor(s, 'bad') : s.color.accent
      els.push(
        strong(`name-${n}`, 'name', { x, y: nameY, w, h: 52 }, st.name, s, 36, { align: 'center', fit: { min: 26 } }, step(s, 1, i)),
        vline(`stem-${n}`, 'stem', cx, cy, pBot - cy, s.color.line, 4, step(s, 2, i)),
        ellipse(`dot-${n}`, 'dot', { x: cx - dd / 2, y: cy - dd / 2, w: dd, h: dd }, { fill: col }, step(s, 2, i)),
        prose(`note-${n}`, 'note', { x, y: pBot + 36, w, h: H - m - pBot - 36 }, st.note, s, 32, { align: 'center', color: s.color.ink }, step(s, 2, i)),
      )
    })
    return els
  },
}
