import { H, W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, hline, initials, label, prose, rect, step, strong } from './kit.ts'

export const socialPost: Pattern<{ name: string; handle: string; text: string; stats: string; when: string }> = {
  id: 'social-post',
  name: 'Social post',
  intent: 'people',
  headline: 'text',
  summary: 'A customer post or review shown as a social media card.',
  whenToUse: 'Social proof in pitches and launches, a student or customer voice in a talk, or a reaction you want the room to read.',
  fields: { name: 'Who wrote it (≤ 3 words)', handle: 'Their handle or role (≤ 4 words)', text: 'The post (≤ 30 words)', stats: 'Reactions, e.g. "1,204 likes" (≤ 6 words)', when: 'When it was posted (≤ 3 words)' },
  tags: ['social post', 'tweet', 'review', 'testimonial', 'social proof', 'customer voice', 'post', 'reaction', 'linkedin post', 'shout out'],
  samples: [
    { name: 'Dana Whitfield', handle: '@danacooks', text: 'Planned the whole week in four minutes and the kids actually ate everything. First Sunday in years without a 6 pm panic. Thank you, Pantry.', stats: '1,204 likes and 89 reposts', when: '2 days ago' },
    { name: 'Year 6 Blog', handle: 'Mill Road School', text: 'Our bean plants grew 14 cm in three weeks! Group A kept theirs by the window. Next week we test what happens in the dark.', stats: '46 likes from parents', when: 'Friday' },
    { name: 'Marco Bellini', handle: 'Head of Ops, Fresh&Co', text: 'Switched our canteens to planned menus last month. Food waste is down 42% and the team finally knows what to order on Mondays.', stats: '312 reactions', when: 'Last week' },
  ],
  layout: (c, s) => {
    const cw = 1240
    const cx = (W - cw) / 2
    const cy = 150
    const ch = H - 2 * cy
    const pad = 72
    const d = 120
    return [
      rect('card', 'card', { x: cx, y: cy, w: cw, h: ch }, { fill: s.color.surface, radius: Math.max(s.radius, 24) }, step(s, 0, 0)),
      ellipse('avatar', 'avatar', { x: cx + pad, y: cy + pad, w: d, h: d }, { fill: s.color.accent }, step(s, 0, 0)),
      display('initials', 'initials', { x: cx + pad + 14, y: cy + pad + 30, w: d - 28, h: d - 60 }, initials(c.name), s, 48, { align: 'center', valign: 'middle', upper: true, lineHeight: 1, color: s.color.onAccent, fit: { min: 28 } }, step(s, 0, 0)),
      strong('name', 'name', { x: cx + pad + d + 32, y: cy + pad + 8, w: cw - 2 * pad - d - 300, h: 52 }, c.name, s, 42, { fit: { min: 28 } }, step(s, 0, 1)),
      body('handle', 'handle', { x: cx + pad + d + 32, y: cy + pad + 64, w: cw - 2 * pad - d - 260, h: 46 }, c.handle, s, 34, { fit: { min: 26 } }, step(s, 0, 1)),
      body('when', 'when', { x: cx + cw - pad - 240, y: cy + pad + 8, w: 240, h: 46 }, c.when, s, 32, { align: 'right', fit: { min: 24 } }, step(s, 0, 1)),
      strong('text', 'post', { x: cx + pad, y: cy + pad + d + 50, w: cw - 2 * pad, h: ch - 2 * pad - d - 150 }, c.text, s, 52, { weight: 400, lineHeight: 1.3, fit: { min: 34 } }, step(s, 0, 2)),
      hline('rule', 'rule', cx + pad, cy + ch - pad - 70, cw - 2 * pad, s.color.line, 2, step(s, 0, 3)),
      strong('stats', 'stats', { x: cx + pad, y: cy + ch - pad - 50, w: cw - 2 * pad, h: 50 }, c.stats, s, 34, { color: s.color.accentText, fit: { min: 26 } }, step(s, 0, 3)),
    ]
  },
}

export const chat: Pattern<{ kicker: string; title: string; messages: { from: string; text: string }[] }> = {
  id: 'chat',
  name: 'Chat',
  intent: 'people',
  summary: 'A short conversation as message bubbles, one speaker on each side.',
  whenToUse: 'Customer conversations, support transcripts, dialogue for language lessons, or showing how an assistant answers. Two to five short messages.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the conversation shows (≤ 8 words)', messages: '2–5 items: from (the speaker, ≤ 2 words) + text (≤ 16 words). The first speaker sits on the left, the other on the right.' },
  tags: ['chat', 'conversation', 'messages', 'dialogue', 'support chat', 'transcript', 'bubbles', 'texting', 'role play', 'assistant'],
  samples: [
    { kicker: 'Support', title: 'A real question from launch week', messages: [{ from: 'Customer', text: 'Can my partner add things to our list from their phone?' }, { from: 'Pantry', text: 'Yes. Tap share, send the link, and you both see changes live.' }, { from: 'Customer', text: 'That just saved our Saturday shop. Thank you!' }] },
    { kicker: 'Speaking practice', title: 'Ordering at a café in Spanish', messages: [{ from: 'Waiter', text: 'Hola, ¿qué desea tomar?' }, { from: 'You', text: 'Un café con leche, por favor.' }, { from: 'Waiter', text: '¿Algo más? Tenemos tarta de queso.' }, { from: 'You', text: 'Sí, una porción, gracias.' }] },
    { kicker: 'IT help', title: 'How the new help desk answers', messages: [{ from: 'Sam', text: 'My laptop will not connect to the office wifi.' }, { from: 'Help desk', text: 'Restart it once, then pick Northwind-Staff and sign in with your usual password.' }, { from: 'Sam', text: 'Connected. That took ten seconds.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const msgs = c.messages.slice(0, 5)
    const first = msgs[0]?.from ?? ''
    const top = h.y + 40
    const gap = 22
    const bw = 1040
    // Height per bubble from a rough line estimate; the fitter still checks the real text.
    const lines = msgs.map((mm) => Math.max(1, Math.ceil(mm.text.length / 52)))
    const unit = Math.min(1, (H - m - top - gap * (msgs.length - 1)) / lines.reduce((a, n) => a + 64 + n * 46, 0))
    const els: Element[] = [...h.els]
    let y = top
    msgs.forEach((mm, i) => {
      const n = i + 1
      const left = mm.from === first
      const bh = (64 + lines[i] * 46) * unit
      const x = left ? m : W - m - bw
      const r = Math.min(Math.max(s.radius, 18), 28)
      els.push(
        rect(`bubble-${n}`, 'bubble', { x, y, w: bw, h: bh }, left ? { fill: s.color.surface, radius: r } : { fill: s.color.accent, radius: r }, step(s, 1, i)),
        label(`from-${n}`, 'label', { x: x + 36, y: y + 14, w: bw - 72, h: 34 }, mm.from, s, { color: left ? s.color.muted : s.color.onAccent, fit: { min: 24 } }, step(s, 1, i)),
        prose(`text-${n}`, 'message', { x: x + 36, y: y + 52, w: bw - 72, h: bh - 60 }, mm.text, s, 34, { color: left ? s.color.ink : s.color.onAccent, lineHeight: 1.3 }, step(s, 1, i)),
      )
      y += bh + gap
    })
    return els
  },
}

export const speakers: Pattern<{ kicker: string; title: string; speakers: { name: string; role: string; talk: string }[] }> = {
  id: 'speakers',
  name: 'Speaker lineup',
  intent: 'people',
  summary: 'The people on stage, each with a role and the title of their talk.',
  whenToUse: 'Conference and meetup openers, panel introductions, webinar series and guest lectures. Three to six speakers.',
  fields: { kicker: 'Label (1–3 words)', title: 'The event or theme (≤ 8 words)', speakers: '3–6 items: name (≤ 3 words), role (≤ 3 words), talk (≤ 8 words)' },
  tags: ['speakers', 'lineup', 'panel', 'agenda', 'conference', 'event', 'meetup', 'webinar', 'guests', 'presenters'],
  samples: [
    { kicker: 'Food Tech Day', title: 'Who is on stage this afternoon', speakers: [{ name: 'Maya Chen', role: 'Founder, Pantry', talk: 'Why families still decide dinner at 6 pm' }, { name: 'Sam Rivera', role: 'Product lead', talk: 'Designing a plan that plans itself' }, { name: 'Priya Shah', role: 'Growth lead', talk: 'Ten thousand families, no ads' }, { name: 'Leo Martin', role: 'Grocer', talk: 'What stores learn from shared lists' }] },
    { kicker: 'Science week', title: 'Our visiting scientists', speakers: [{ name: 'Dr Ama Owusu', role: 'Marine biologist', talk: 'Life at the bottom of the sea' }, { name: 'Tom Hart', role: 'Engineer', talk: 'How bridges hold up cars' }, { name: 'Iris Wu', role: 'Astronomer', talk: 'Finding planets around other stars' }] },
    { kicker: 'All-hands', title: 'Updates from each team', speakers: [{ name: 'Priya Natarajan', role: 'Operations', talk: 'Delivery after the office move' }, { name: 'Jordan Ellis', role: 'Delivery', talk: 'Storm week, by the numbers' }, { name: 'Wei Zhang', role: 'Warehouse', talk: 'Picking twice as fast' }, { name: 'Sara Lind', role: 'Planning', talk: 'Forecasts for the holidays' }, { name: 'Ade Bello', role: 'Fleet', talk: 'Our first electric vans' }, { name: 'Lea Novak', role: 'People', talk: 'Welcome to our new joiners' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const list = c.speakers.slice(0, 6)
    const cols = list.length === 4 ? 2 : 3
    const rows = Math.ceil(list.length / cols)
    const top = h.y + 60
    const rowH = Math.min(260, (H - m - top) / Math.max(rows, 1))
    const grid = columns(s, cols, 56)
    const d = 110
    const els: Element[] = [...h.els]
    list.forEach((sp, i) => {
      const n = i + 1
      const { x, w } = grid[i % cols]
      const y = top + Math.floor(i / cols) * rowH
      const tx = x + d + 28
      const tw = w - d - 28
      els.push(
        ellipse(`ring-${n}`, 'avatar', { x, y, w: d, h: d }, { stroke: { color: s.color.accent, width: 4 } }, step(s, 1, i)),
        display(`initials-${n}`, 'initials', { x: x + 12, y: y + 28, w: d - 24, h: d - 56 }, initials(sp.name), s, 44, { align: 'center', valign: 'middle', upper: true, lineHeight: 1, color: s.color.accentText, fit: { min: 28 } }, step(s, 1, i)),
        strong(`name-${n}`, 'name', { x: tx, y, w: tw, h: 48 }, sp.name, s, 38, { fit: { min: 28 } }, step(s, 1, i)),
        body(`role-${n}`, 'role', { x: tx, y: y + 52, w: tw, h: 44 }, sp.role, s, 32, { fit: { min: 26 } }, step(s, 1, i)),
        prose(`talk-${n}`, 'talk', { x: tx, y: y + 104, w: tw, h: rowH - 124 }, sp.talk, s, 32, { color: s.color.ink }, step(s, 1, i)),
      )
    })
    return els
  },
}

export const openRoles: Pattern<{ kicker: string; title: string; roles: { role: string; team: string; where: string }[]; how: string }> = {
  id: 'open-roles',
  name: 'Open roles',
  intent: 'work',
  summary: 'The jobs you are hiring for, with team and location, and how to apply.',
  whenToUse: 'The end of a pitch or all-hands, careers events and recruiting talks: "we are hiring". Two to six roles.',
  fields: { kicker: 'Label, e.g. "We are hiring" (1–3 words)', title: 'Why join (≤ 8 words)', roles: '2–6 items: role (≤ 4 words), team (≤ 2 words), where (≤ 3 words)', how: 'How to apply (≤ 14 words)' },
  tags: ['hiring', 'we are hiring', 'open roles', 'jobs', 'careers', 'recruiting', 'join us', 'vacancies', 'positions', 'team growth'],
  samples: [
    { kicker: 'We are hiring', title: 'Help every family plan dinner', roles: [{ role: 'Senior iOS engineer', team: 'Apps', where: 'Remote, US' }, { role: 'Product designer', team: 'Design', where: 'New York' }, { role: 'Data analyst', team: 'Growth', where: 'Remote' }, { role: 'Support lead', team: 'Support', where: 'Austin' }], how: 'Apply at pantry.example/jobs or talk to any of us after this session.' },
    { kicker: 'Class jobs', title: 'Roles for this half term', roles: [{ role: 'Plant waterer', team: 'Garden', where: 'Mondays' }, { role: 'Book monitor', team: 'Library', where: 'Every day' }, { role: 'Tech helper', team: 'Computers', where: 'Fridays' }], how: 'Write your name on the board next to the job you want by Wednesday.' },
    { kicker: 'Join us', title: 'Six roles opening in Operations', roles: [{ role: 'Shift manager', team: 'Warehouse', where: 'Leeds' }, { role: 'Route planner', team: 'Delivery', where: 'Leeds' }, { role: 'Fleet technician', team: 'Fleet', where: 'Bristol' }, { role: 'Data engineer', team: 'Planning', where: 'Hybrid' }, { role: 'Trainer', team: 'People', where: 'Leeds' }, { role: 'Safety lead', team: 'Operations', where: 'Bristol' }], how: 'Internal moves first: tell your manager by 30 June, or apply on the intranet.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const roles = c.roles.slice(0, 6)
    const howH = 110
    const howY = H - m - howH
    const top = h.y + 50
    const rowH = Math.min(110, (howY - 30 - top) / Math.max(roles.length, 1))
    const teamX = m + 860
    const whereW = 380
    const els: Element[] = [...h.els]
    roles.forEach((r, i) => {
      const n = i + 1
      const y = top + i * rowH
      const mid = y + rowH / 2
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, i)),
        strong(`role-${n}`, 'role', { x: m, y: mid - 26, w: teamX - m - 40, h: 52 }, r.role, s, 40, { fit: { min: 28 } }, step(s, 1, i)),
        body(`team-${n}`, 'team', { x: teamX, y: mid - 24, w: W - m - whereW - teamX - 40, h: 48 }, r.team, s, 34, { color: s.color.accentText, fit: { min: 26 } }, step(s, 1, i)),
        body(`where-${n}`, 'where', { x: W - m - whereW, y: mid - 24, w: whereW, h: 48 }, r.where, s, 34, { align: 'right', color: s.color.ink, fit: { min: 26 } }, step(s, 1, i)),
      )
    })
    els.push(
      rect('how-box', 'card', { x: m, y: howY, w: W - 2 * m, h: howH }, { fill: s.color.surface, radius: s.radius }, step(s, 2, 0)),
      prose('how', 'how', { x: m + 40, y: howY + 16, w: W - 2 * m - 80, h: howH - 32 }, c.how, s, 34, { color: s.color.ink, valign: 'middle' }, step(s, 2, 1)),
    )
    return els
  },
}
