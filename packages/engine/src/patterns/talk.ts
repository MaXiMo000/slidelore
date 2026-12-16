import { H, W, type Element, type Pattern } from '../spec.ts'
import { columns, display, ellipse, header, hline, initials, label, prose, rect, step, strong } from './kit.ts'

export const objectives: Pattern<{ kicker: string; title: string; goals: string[] }> = {
  id: 'objectives',
  name: 'Objectives',
  intent: 'opener',
  summary: 'What the audience will be able to do by the end, as two to four numbered goals.',
  whenToUse: 'The start of a lesson, workshop or training, so people know what they are working towards.',
  fields: { kicker: 'Label, e.g. "Today" (1–3 words)', title: 'The lead-in (≤ 12 words)', goals: '2–4 goals (≤ 10 words each), starting with a verb' },
  tags: ['objectives', 'learning objectives', 'goals', 'outcomes', 'you will be able to', 'aims', 'lesson goals', 'workshop goals', 'agenda'],
  samples: [
    { kicker: 'Today', title: 'By the end of this session you will be able to', goals: ['Plan a week of meals in five minutes', 'Share a list with your household', 'Spot the cheapest store for your basket'] },
    { kicker: 'Lesson goals', title: 'By the end of this lesson you will be able to', goals: ['Name the three states of water', 'Explain how clouds form', 'Draw the water cycle from memory'] },
    { kicker: 'Workshop', title: 'In the next two hours we will', goals: ['Agree on the three goals for next year', 'Name one owner for each goal', 'Leave with a first step for Monday', 'Write down what we will stop doing'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 80, 2)
    const goals = c.goals.slice(0, 4)
    const top = h.y + 60
    const rowH = Math.min(150, (H - m - top) / Math.max(goals.length, 1))
    const els: Element[] = [...h.els]
    goals.forEach((g, i) => {
      const n = i + 1
      const mid = top + i * rowH + rowH / 2
      els.push(
        ellipse(`ring-${n}`, 'ring', { x: m, y: mid - 36, w: 72, h: 72 }, { stroke: { color: s.color.accent, width: 4 } }, step(s, 1, i * 2)),
        display(`index-${n}`, 'index', { x: m, y: mid - 26, w: 72, h: 52 }, String(n), s, 38, { align: 'center', upper: false, lineHeight: 1.2, color: s.color.accentText, fit: { min: 30 } }, step(s, 1, i * 2)),
        strong(`goal-${n}`, 'goal', { x: m + 112, y: mid - 32, w: W - 2 * m - 112, h: 64 }, g, s, 46, { weight: 400, fit: { min: 32 } }, step(s, 1, i * 2 + 1)),
      )
    })
    return els
  },
}

export const countdown: Pattern<{ date: string; unit: string; event: string; value: string }> = {
  id: 'countdown',
  name: 'Countdown',
  intent: 'opener',
  headline: 'event',
  summary: 'How long until something happens, with the number inside a big ring.',
  whenToUse: 'Launch plans, event openers, deadlines and school terms: when the time left is the message.',
  fields: { date: 'When it happens (≤ 5 words)', unit: 'The unit, e.g. "days to go" (≤ 3 words)', event: 'What happens (≤ 12 words)', value: 'The number (≤ 3 chars)' },
  tags: ['countdown', 'days to go', 'deadline', 'launch date', 'time left', 'event', 'save the date', 'coming soon', 'weeks until'],
  samples: [
    { date: 'Thursday 4 June', unit: 'days to go', event: 'until Pantry 2.0 is in every app store', value: '12' },
    { date: 'Friday, school hall', unit: 'weeks left', event: 'until the science fair opens its doors', value: '3' },
    { date: '1 September', unit: 'days until', event: 'we move into the new office together', value: '45' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const d = 640
    const rx = W - m - d
    const ry = (H - d) / 2
    const lw = rx - m - 80
    return [
      label('date', 'kicker', { x: m, y: 300, w: lw, h: 40 }, c.date, s, {}, step(s, 0, 0)),
      display('unit', 'title', { x: m, y: 360, w: lw, h: 140 }, c.unit, s, 112, {}, step(s, 0, 1)),
      prose('event', 'subtitle', { x: m, y: 530, w: lw, h: 250 }, c.event, s, 46, { color: s.color.ink }, step(s, 0, 2)),
      ellipse('ring', 'ring', { x: rx, y: ry, w: d, h: d }, { stroke: { color: s.color.accent, width: 10 } }, step(s, 1, 0)),
      display('value', 'value', { x: rx + 70, y: ry + 150, w: d - 140, h: d - 300 }, c.value, s, 300, { align: 'center', valign: 'middle', upper: false, lineHeight: 1, color: s.color.accentText, fit: { min: 140 } }, step(s, 1, 1)),
    ]
  },
}

export const breakSlide: Pattern<{ title: string; back: string; note: string }> = {
  id: 'break',
  name: 'Break',
  intent: 'opener',
  summary: 'A calm pause slide that says when the session restarts.',
  whenToUse: 'Coffee breaks, lunch and intermissions in long talks, workshops and lessons. Leave it on screen while people are away.',
  fields: { title: 'The pause, e.g. "Short break" (≤ 4 words)', back: 'When you restart, e.g. "Back at 10:45" (≤ 4 words)', note: 'Something useful, e.g. where the coffee is (≤ 12 words)' },
  tags: ['break', 'coffee break', 'intermission', 'pause', 'lunch', 'back in 10 minutes', 'recess', 'interval', 'be right back'],
  samples: [
    { title: 'Short break', back: 'Back at 10:45', note: 'Coffee, tea and pastries are in the foyer.' },
    { title: 'Brain break', back: 'Back in 5 minutes', note: 'Stand up, stretch and drink some water.' },
    { title: 'Lunch', back: 'Back at 13:30', note: 'Lunch is in the atrium; vegetarian options are labelled.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      display('title', 'title', { x: m, y: 250, w: W - 2 * m, h: 230 }, c.title, s, 180, { align: 'center', valign: 'bottom' }, step(s, 0, 0)),
      hline('rule', 'rule', W / 2 - 80, 530, 160, s.color.accent, 6, step(s, 0, 1)),
      strong('back', 'back', { x: m, y: 580, w: W - 2 * m, h: 80 }, c.back, s, 60, { align: 'center', color: s.color.accentText, fit: { min: 40 } }, step(s, 0, 2)),
      prose('note', 'note', { x: m + 200, y: 690, w: W - 2 * m - 400, h: 130 }, c.note, s, 40, { align: 'center' }, step(s, 0, 3)),
    ]
  },
}

export const aboutMe: Pattern<{ name: string; role: string; bio: string; facts: string[] }> = {
  id: 'about-me',
  name: 'About me',
  intent: 'people',
  headline: 'bio',
  summary: 'The speaker introduces themselves: name, role, a short bio and three facts.',
  whenToUse: 'The second slide of a talk, a guest lecture or a job interview presentation, so the audience knows who is speaking and why to listen.',
  fields: { name: 'Full name (≤ 4 words)', role: 'Role (≤ 5 words)', bio: 'One line on why you are speaking (≤ 20 words)', facts: 'Exactly 3 short facts (≤ 8 words each)' },
  tags: ['about me', 'speaker', 'introduction', 'who am i', 'bio', 'presenter', 'intro', 'guest speaker', 'myself'],
  samples: [
    { name: 'Maya Chen', role: 'Founder, Pantry', bio: 'I spent ten years in grocery logistics before building the planner I wished my family had.', facts: ['Ran supply chain for 200 stores', 'Mother of two very picky eaters', 'Has cooked 1,400 weeknight dinners'] },
    { name: 'Mr Okafor', role: 'Science teacher, Year 6', bio: 'I teach science because I still remember the day a magnet first surprised me.', facts: ['Twelve years in the classroom', 'Keeps two snails called Newton and Curie', 'Loves a good volcano experiment'] },
    { name: 'Priya Natarajan', role: 'Head of Operations', bio: 'I make sure our deliveries arrive on time, and I will show you how we got there.', facts: ['Joined as a driver in 2016', 'Leads a team of 140 people', 'Runs a marathon every spring'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const d = 420
    const cy = (H - d) / 2
    const x = m + d + 110
    const w = W - m - x
    const facts = c.facts.slice(0, 3)
    const els: Element[] = [
      ellipse('avatar', 'avatar', { x: m, y: cy, w: d, h: d }, { fill: s.color.accent }, step(s, 0, 0)),
      display('initials', 'initials', { x: m + 40, y: cy + 110, w: d - 80, h: d - 220 }, initials(c.name), s, 160, { align: 'center', valign: 'middle', color: s.color.onAccent, upper: true, lineHeight: 1, fit: { min: 80 } }, step(s, 0, 0)),
      label('role', 'kicker', { x, y: 190, w, h: 40 }, c.role, s, {}, step(s, 0, 1)),
      display('name', 'title', { x, y: 245, w, h: 150 }, c.name, s, 120, {}, step(s, 0, 2)),
      prose('bio', 'bio', { x, y: 420, w, h: 170 }, c.bio, s, 38, { color: s.color.ink }, step(s, 0, 3)),
    ]
    facts.forEach((f, i) => {
      const n = i + 1
      const y = 640 + i * 76
      els.push(
        ellipse(`dot-${n}`, 'bullet', { x, y: y + 18, w: 16, h: 16 }, { fill: s.color.accent }, step(s, 1, i)),
        strong(`fact-${n}`, 'fact', { x: x + 40, y, w: w - 40, h: 52 }, f, s, 36, { weight: 400, fit: { min: 32 } }, step(s, 1, i)),
      )
    })
    return els
  },
}

export const spotlight: Pattern<{ kicker: string; name: string; achievement: string; detail: string }> = {
  id: 'spotlight',
  name: 'Spotlight',
  intent: 'people',
  headline: 'achievement',
  summary: 'A shout-out to one person: their name, what they did and why it mattered.',
  whenToUse: 'All-hands meetings, award moments, class celebrations and thank-yous to a colleague, volunteer or student.',
  fields: { kicker: 'Label, e.g. "Shout-out" (1–3 words)', name: 'Full name (≤ 4 words)', achievement: 'What they did (≤ 10 words)', detail: 'Why it mattered (≤ 20 words)' },
  tags: ['spotlight', 'shout out', 'award', 'recognition', 'employee of the month', 'congratulations', 'winner', 'star', 'celebration', 'kudos'],
  samples: [
    { kicker: 'Shout-out', name: 'Sam Rivera', achievement: 'Answered 1,200 beta emails in six weeks', detail: 'Every reply was personal, and half of our best feature ideas came from those conversations.' },
    { kicker: 'Star of the week', name: 'Lena Park', achievement: 'Read twelve books this term', detail: 'Lena also started a reading club at lunch that now has eight members.' },
    { kicker: 'Team award', name: 'Jordan Ellis', achievement: 'Kept every delivery running during the storm', detail: 'Jordan rerouted forty drivers overnight, and not one customer missed their order.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const d = 220
    return [
      label('kicker', 'kicker', { x: m, y: m, w: W - 2 * m, h: 40 }, c.kicker, s, { align: 'center' }, step(s, 0, 0)),
      ellipse('ring', 'avatar', { x: (W - d) / 2, y: m + 70, w: d, h: d }, { stroke: { color: s.color.accent, width: 6 } }, step(s, 0, 1)),
      display('initials', 'initials', { x: (W - d) / 2 + 30, y: m + 70 + 60, w: d - 60, h: d - 120 }, initials(c.name), s, 88, { align: 'center', valign: 'middle', upper: true, lineHeight: 1, color: s.color.accentText, fit: { min: 48 } }, step(s, 0, 1)),
      display('name', 'title', { x: m, y: m + 330, w: W - 2 * m, h: 140 }, c.name, s, 120, { align: 'center' }, step(s, 0, 2)),
      strong('achievement', 'achievement', { x: m + 120, y: m + 490, w: W - 2 * m - 240, h: 130 }, c.achievement, s, 48, { align: 'center', color: s.color.accentText, fit: { min: 36 } }, step(s, 1, 0)),
      prose('detail', 'detail', { x: m + 240, y: m + 640, w: W - 2 * m - 480, h: H - 2 * m - 640 }, c.detail, s, 36, { align: 'center' }, step(s, 1, 1)),
    ]
  },
}

export const logoWall: Pattern<{ kicker: string; title: string; names: string[] }> = {
  id: 'logo-wall',
  name: 'Name wall',
  intent: 'people',
  summary: 'Customers, partners or sponsors as a grid of wordmarks.',
  whenToUse: 'Social proof in pitches, sponsor thank-yous at events and partner pages. Four to twelve names; logos can be pasted over the names later.',
  fields: { kicker: 'Label (1–3 words)', title: 'Who they are (≤ 8 words)', names: '4–12 names (≤ 3 words each)' },
  tags: ['logos', 'logo wall', 'customers', 'clients', 'partners', 'sponsors', 'trusted by', 'social proof', 'brands', 'integrations'],
  samples: [
    { kicker: 'Trusted by', title: 'Families and teams who plan with us', names: ['Greenleaf', 'Northwind', 'Kitchenly', 'Basket Co', 'Harvest', 'Tablefold', 'Fresh&Co', 'Mealworks'] },
    { kicker: 'Thank you', title: 'Our science fair sponsors', names: ['City Library', 'Mill Road Bakery', 'Ace Hardware', 'Parents Society', 'Riverside Garden', 'Science Museum'] },
    { kicker: 'Partners', title: 'Who we deliver with', names: ['Swiftline', 'Parcelo', 'Metro Freight', 'Coastal', 'Bluebird', 'Northstar', 'Cargonaut', 'Urbanhop', 'Relay', 'Quayside', 'Packwell', 'Roadie'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const names = c.names.slice(0, 12)
    const cols = names.length <= 4 ? Math.max(names.length, 1) : names.length <= 6 ? 3 : 4
    const rows = Math.ceil(names.length / cols)
    const gap = 28
    const top = h.y + 70
    const cellH = Math.min(200, (H - m - top - (rows - 1) * gap) / Math.max(rows, 1))
    const grid = columns(s, cols, gap)
    const els: Element[] = [...h.els]
    names.forEach((name, i) => {
      const n = i + 1
      const { x, w } = grid[i % cols]
      const y = top + Math.floor(i / cols) * (cellH + gap)
      els.push(
        rect(`cell-${n}`, 'cell', { x, y, w, h: cellH }, { stroke: { color: s.color.line, width: 2 }, radius: s.radius }, step(s, 1, i)),
        display(`name-${n}`, 'name', { x: x + 24, y: y + 16, w: w - 48, h: cellH - 32 }, name, s, 52, { align: 'center', valign: 'middle', lineHeight: 1.1, fit: { min: 30 } }, step(s, 1, i)),
      )
    })
    return els
  },
}

export const contact: Pattern<{ title: string; name: string; lines: { label: string; value: string }[] }> = {
  id: 'contact',
  name: 'Contact',
  intent: 'closer',
  summary: 'How to reach you: a closing line with email, website and other channels.',
  whenToUse: 'The last slide of a pitch, talk or proposal, left on screen during questions so people can note how to follow up.',
  fields: { title: 'Closing line (≤ 6 words)', name: 'Who to contact (≤ 5 words)', lines: '2–4 items: label (1–2 words, e.g. "Email") + value (≤ 30 chars)' },
  tags: ['contact', 'get in touch', 'contact us', 'email', 'follow up', 'reach us', 'last slide', 'questions', 'connect'],
  samples: [
    { title: 'Let us keep talking', name: 'Maya Chen, founder', lines: [{ label: 'Email', value: 'maya@pantry.example' }, { label: 'Web', value: 'pantry.example' }, { label: 'Phone', value: '+1 415 555 0142' }] },
    { title: 'Questions after class?', name: 'Mr Okafor', lines: [{ label: 'Email', value: 'okafor@millroad.example' }, { label: 'Office hours', value: 'Tuesdays, 3 to 4 pm' }] },
    { title: 'We are here to help', name: 'The Operations team', lines: [{ label: 'Email', value: 'ops@northwind.example' }, { label: 'Chat', value: '#ops-help' }, { label: 'Intranet', value: 'northwind.example/ops' }, { label: 'Phone', value: 'extension 4400' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const leftW = 820
    const x = m + leftW + 100
    const w = W - m - x
    const lines = c.lines.slice(0, 4)
    const rowH = 130
    const blockH = 90 + lines.length * rowH
    const top = (H - blockH) / 2
    const els: Element[] = [
      display('title', 'title', { x: m, y: m, w: leftW, h: H - 2 * m }, c.title, s, 128, { valign: 'middle' }, step(s, 0, 0)),
      strong('name', 'name', { x, y: top, w, h: 56 }, c.name, s, 44, { color: s.color.accentText }, step(s, 1, 0)),
    ]
    lines.forEach((l, i) => {
      const n = i + 1
      const y = top + 90 + i * rowH
      els.push(
        hline(`rule-${n}`, 'rule', x, y, w, s.color.line, 2, step(s, 1, 1 + i)),
        label(`label-${n}`, 'label', { x, y: y + 20, w, h: 36 }, l.label, s, { color: s.color.muted }, step(s, 1, 1 + i)),
        strong(`value-${n}`, 'value', { x, y: y + 62, w, h: 56 }, l.value, s, 42, { fit: { min: 28 } }, step(s, 1, 1 + i)),
      )
    })
    return els
  },
}

