import { H, W, type Element, type Pattern } from '../spec.ts'
import { columns, display, ellipse, header, hline, label, prose, rect, statusColor, step, strong } from './kit.ts'

const LETTERS = ['A', 'B', 'C', 'D']

export const quiz: Pattern<{ kicker: string; question: string; options: string[]; answer: number; why: string }> = {
  id: 'quiz',
  name: 'Quiz',
  intent: 'teaching',
  headline: 'question',
  summary: 'A multiple-choice question; the right answer and the reason appear on the next click.',
  whenToUse: 'Checking understanding mid-lesson, warming up a training session or adding a game moment to a talk. Two to four options.',
  fields: { kicker: 'Label, e.g. "Quick quiz" (1–3 words)', question: 'The question (≤ 14 words)', options: '2–4 options (≤ 6 words each)', answer: 'Number of the right option (1-based)', why: 'Why it is right (≤ 18 words)' },
  tags: ['quiz', 'multiple choice', 'question', 'test', 'check understanding', 'trivia', 'poll', 'game', 'knowledge check', 'true or false'],
  samples: [
    { kicker: 'Quick quiz', question: 'How much food does the average family throw away?', options: ['About 5%', 'About 15%', 'About 30%', 'About 50%'], answer: 3, why: 'Roughly a third of the food a household buys is never eaten.' },
    { kicker: 'Quick quiz', question: 'Which gas do plants take in to make their food?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Helium'], answer: 2, why: 'Plants take in carbon dioxide and release oxygen during photosynthesis.' },
    { kicker: 'Security check', question: 'An email asks you to confirm your password. What do you do?', options: ['Reply with the password', 'Click the link quickly', 'Report it to IT', 'Forward it to a colleague'], answer: 3, why: 'We never ask for passwords by email; IT can block the sender for everyone.' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.question, 80, 2)
    const opts = c.options.slice(0, 4)
    const cols = 2
    const rows = Math.ceil(opts.length / cols)
    const gap = 28
    const whyH = 90
    const top = h.y + 40
    const cardH = Math.min(190, (H - m - whyH - 30 - top - (rows - 1) * gap) / Math.max(rows, 1))
    const grid = columns(s, cols, gap)
    const r = Math.min(s.radius, 20)
    const els: Element[] = [...h.els]
    opts.forEach((o, i) => {
      const n = i + 1
      const { x, w } = grid[i % cols]
      const y = top + Math.floor(i / cols) * (cardH + gap)
      const mid = y + cardH / 2
      els.push(
        rect(`card-${n}`, 'card', { x, y, w, h: cardH }, { fill: s.color.surface, radius: r }, step(s, 1, i)),
        ellipse(`letter-ring-${n}`, 'letter-ring', { x: x + 32, y: mid - 34, w: 68, h: 68 }, { stroke: { color: s.color.accent, width: 3 } }, step(s, 1, i)),
        display(`letter-${n}`, 'letter', { x: x + 32, y: mid - 24, w: 68, h: 48 }, LETTERS[i], s, 34, { align: 'center', upper: false, lineHeight: 1.2, color: s.color.accentText, fit: { min: 28 } }, step(s, 1, i)),
        strong(`option-${n}`, 'option', { x: x + 128, y: y + 16, w: w - 128 - 210, h: cardH - 32 }, o, s, 40, { valign: 'middle', fit: { min: 32 } }, step(s, 1, i)),
      )
      if (n === Math.round(c.answer)) {
        els.push(
          rect('answer-ring', 'answer', { x, y, w, h: cardH }, { stroke: { color: s.color.accent, width: 6 }, radius: r }, step(s, 2, 0)),
          rect('answer-chip', 'chip', { x: x + w - 200, y: mid - 28, w: 172, h: 56 }, { fill: s.color.accent, radius: Math.min(s.radius, 28) }, step(s, 2, 0)),
          strong('answer-label', 'chip-label', { x: x + w - 200, y: mid - 20, w: 172, h: 40 }, 'Answer', s, 28, { align: 'center', color: s.color.onAccent, fit: { min: 24 } }, step(s, 2, 0)),
        )
      }
    })
    els.push(prose('why', 'why', { x: m, y: H - m - whyH, w: W - 2 * m, h: whyH }, c.why, s, 34, { color: s.color.ink, valign: 'middle' }, step(s, 2, 1)))
    return els
  },
}

export const glossary: Pattern<{ kicker: string; title: string; terms: { term: string; meaning: string }[] }> = {
  id: 'glossary',
  name: 'Glossary',
  intent: 'teaching',
  summary: 'Three to five key words with a one-line meaning each.',
  whenToUse: 'New vocabulary before a lesson, jargon before a technical talk, or terms a new team will hear in its first week.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the words are about (≤ 8 words)', terms: '3–5 items: term (1–3 words) + meaning (≤ 14 words)' },
  tags: ['glossary', 'vocabulary', 'key words', 'terms', 'definitions', 'word list', 'jargon', 'keywords', 'spelling words'],
  samples: [
    { kicker: 'Words we use', title: 'Five terms you will hear today', terms: [{ term: 'Basket', meaning: 'Everything a family plans to buy this week, across stores.' }, { term: 'Pantry', meaning: 'What you already have at home, so we never buy it twice.' }, { term: 'Swap', meaning: 'A cheaper or healthier item we suggest instead.' }, { term: 'Churn', meaning: 'The share of customers who stop paying each month.' }] },
    { kicker: 'Key words', title: 'The water cycle in four words', terms: [{ term: 'Evaporation', meaning: 'Water warms up and rises into the air as vapour.' }, { term: 'Condensation', meaning: 'Vapour cools and turns back into tiny droplets, forming clouds.' }, { term: 'Precipitation', meaning: 'Water falls from clouds as rain, snow, sleet or hail.' }, { term: 'Collection', meaning: 'Water gathers in rivers, lakes and oceans, then starts again.' }] },
    { kicker: 'First week', title: 'Words you will hear in meetings', terms: [{ term: 'OKR', meaning: 'A goal plus the numbers that show we reached it.' }, { term: 'Retro', meaning: 'A meeting at the end of a project to learn what to change.' }, { term: 'On-call', meaning: 'The person who answers urgent problems outside working hours.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const terms = c.terms.slice(0, 5)
    const top = h.y + 60
    const rowH = Math.min(150, (H - m - top) / Math.max(terms.length, 1))
    const tw = 520
    const els: Element[] = [...h.els]
    terms.forEach((t, i) => {
      const n = i + 1
      const y = top + i * rowH
      els.push(
        hline(`rule-${n}`, 'rule', m, y, W - 2 * m, s.color.line, 2, step(s, 1, i * 2)),
        display(`term-${n}`, 'term', { x: m, y: y + 14, w: tw, h: rowH - 28 }, t.term, s, 54, { valign: 'middle', lineHeight: 1.1, color: s.color.accentText, fit: { min: 34 } }, step(s, 1, i * 2)),
        prose(`meaning-${n}`, 'meaning', { x: m + tw + 60, y: y + 10, w: W - 2 * m - tw - 60, h: rowH - 20 }, t.meaning, s, 34, { color: s.color.ink, valign: 'middle' }, step(s, 1, i * 2 + 1)),
      )
    })
    return els
  },
}

export const activity: Pattern<{ kicker: string; task: string; steps: string[]; facts: { label: string; value: string }[] }> = {
  id: 'activity',
  name: 'Activity',
  intent: 'teaching',
  headline: 'task',
  summary: 'A hands-on task: what to do, the steps, and the practical details like time and group size.',
  whenToUse: 'Group work in lessons, workshop exercises and breakout sessions: leave it on screen while people work.',
  fields: { kicker: 'Label, e.g. "Your turn" (1–3 words)', task: 'The task (≤ 10 words)', steps: '2–4 steps (≤ 12 words each)', facts: '2–3 items: label (1–2 words, e.g. "Time") + value (≤ 3 words)' },
  tags: ['activity', 'exercise', 'your turn', 'group work', 'task', 'breakout', 'workshop exercise', 'hands on', 'instructions', 'practice'],
  samples: [
    { kicker: 'Your turn', task: 'Plan next week of dinners as a table', steps: ['Pick five dinners everyone at the table would eat.', 'Add them to one shared list in the app.', 'Compare your total with the table next to you.'], facts: [{ label: 'Time', value: '10 minutes' }, { label: 'Groups', value: 'Tables of four' }, { label: 'You need', value: 'One phone' }] },
    { kicker: 'Experiment', task: 'Make a cloud in a jar', steps: ['Pour hot water into the jar and put ice on the lid.', 'Add a puff of spray to give the vapour something to cling to.', 'Watch and draw what happens inside the jar.'], facts: [{ label: 'Time', value: '15 minutes' }, { label: 'Groups', value: 'Pairs' }, { label: 'You need', value: 'Jar, ice, hot water' }] },
    { kicker: 'Breakout', task: 'Find three things we should stop doing', steps: ['List every recurring meeting and report you own.', 'Mark the ones nobody would miss for a month.', 'Agree on your top three to stop.'], facts: [{ label: 'Time', value: '20 minutes' }, { label: 'Rooms', value: 'Breakouts 1 to 4' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const cardW = 470
    const cardX = W - m - cardW
    const lw = cardX - m - 90
    const steps = c.steps.slice(0, 4)
    const facts = c.facts.slice(0, 3)
    const top = m + 330
    const rowH = Math.min(150, (H - m - top) / Math.max(steps.length, 1))
    const factH = (H - 2 * m - 80) / Math.max(facts.length, 1)
    const els: Element[] = [
      label('kicker', 'kicker', { x: m, y: m, w: lw, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('task', 'title', { x: m, y: m + 64, w: lw, h: 220 }, c.task, s, 88, {}, step(s, 0, 1)),
      rect('card', 'card', { x: cardX, y: m, w: cardW, h: H - 2 * m }, { fill: s.color.surface, radius: s.radius }, step(s, 0, 2)),
    ]
    steps.forEach((t, i) => {
      const n = i + 1
      const y = top + i * rowH
      els.push(
        display(`index-${n}`, 'index', { x: m, y, w: 70, h: 56 }, String(n), s, 46, { upper: false, lineHeight: 1.15, color: s.color.accentText, fit: { min: 36 } }, step(s, 1, i)),
        prose(`step-${n}`, 'step', { x: m + 90, y: y + 4, w: lw - 90, h: rowH - 20 }, t, s, 34, { color: s.color.ink }, step(s, 1, i)),
      )
    })
    facts.forEach((f, i) => {
      const n = i + 1
      const y = m + 40 + i * factH
      els.push(
        label(`fact-label-${n}`, 'label', { x: cardX + 48, y, w: cardW - 96, h: 36 }, f.label, s, { color: s.color.muted }, step(s, 0, 3 + i)),
        display(`fact-${n}`, 'value', { x: cardX + 48, y: y + 48, w: cardW - 96, h: Math.min(140, factH - 70) }, f.value, s, 60, { lineHeight: 1.1, upper: false, fit: { min: 34 } }, step(s, 0, 3 + i)),
      )
    })
    return els
  },
}

export const mythFact: Pattern<{ kicker: string; title: string; pairs: { myth: string; fact: string }[] }> = {
  id: 'myth-fact',
  name: 'Myth and fact',
  intent: 'teaching',
  summary: 'Common beliefs on the left; the facts appear beside them one click at a time.',
  whenToUse: 'Correcting misconceptions in lessons, health and safety talks, or objections in a sales pitch. Two or three pairs.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the myths are about (≤ 8 words)', pairs: '2–3 items: myth (≤ 12 words) + fact (≤ 14 words)' },
  tags: ['myth', 'fact', 'myths vs facts', 'misconceptions', 'true or false', 'debunk', 'objections', 'truth', 'common mistakes'],
  samples: [
    { kicker: 'Myths', title: 'What people get wrong about meal planning', pairs: [{ myth: 'Planning takes hours every Sunday.', fact: 'Most families plan a week in under five minutes with templates.' }, { myth: 'Cooking at home always costs more time.', fact: 'Planned dinners save about forty minutes of deciding each week.' }, { myth: 'Healthy food is always more expensive.', fact: 'Seasonal vegetables and beans cost less per meal than takeaway.' }] },
    { kicker: 'Myth busting', title: 'Facts about the planets', pairs: [{ myth: 'The Sun is a planet.', fact: 'The Sun is a star; planets orbit around it.' }, { myth: 'It is cold on Venus because it is cloudy.', fact: 'Venus is the hottest planet; its thick air traps heat.' }, { myth: 'There is no gravity in space.', fact: 'Gravity is everywhere; astronauts float because they are falling around Earth.' }] },
    { kicker: 'Security', title: 'Password myths that put us at risk', pairs: [{ myth: 'A long password is hard to remember.', fact: 'Three random words are long, strong and easy to recall.' }, { myth: 'Changing passwords monthly keeps us safe.', fact: 'Unique passwords and two-step sign-in protect us far better.' }] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const pairs = c.pairs.slice(0, 3)
    const [left, right] = columns(s, 2, 64)
    const headY = h.y + 50
    const top = headY + 64
    const gap = 24
    const rowH = Math.min(220, (H - m - top - (pairs.length - 1) * gap) / Math.max(pairs.length, 1))
    const els: Element[] = [
      ...h.els,
      label('head-myth', 'column-head', { x: left.x, y: headY, w: left.w, h: 40 }, 'Myth', s, { color: s.color.muted }, step(s, 1, 0)),
      label('head-fact', 'column-head', { x: right.x, y: headY, w: right.w, h: 40 }, 'Fact', s, {}, step(s, 1, 0)),
    ]
    pairs.forEach((p, i) => {
      const n = i + 1
      const y = top + i * (rowH + gap)
      els.push(
        rect(`myth-box-${n}`, 'card', { x: left.x, y, w: left.w, h: rowH }, { stroke: { color: s.color.line, width: 2 }, radius: s.radius }, step(s, 1, 1 + i)),
        prose(`myth-${n}`, 'myth', { x: left.x + 36, y: y + 20, w: left.w - 72, h: rowH - 40 }, p.myth, s, 34, { valign: 'middle' }, step(s, 1, 1 + i)),
        rect(`fact-box-${n}`, 'card', { x: right.x, y, w: right.w, h: rowH }, { fill: s.color.surface, radius: s.radius }, step(s, 2 + i, 0)),
        rect(`fact-bar-${n}`, 'accent', { x: right.x, y, w: 8, h: rowH }, { fill: s.color.accent }, step(s, 2 + i, 0)),
        strong(`fact-${n}`, 'fact', { x: right.x + 44, y: y + 20, w: right.w - 80, h: rowH - 40 }, p.fact, s, 36, { valign: 'middle', fit: { min: 32 } }, step(s, 2 + i, 1)),
      )
    })
    return els
  },
}

export const instructions: Pattern<{ kicker: string; title: string; steps: string[]; tip: string }> = {
  id: 'instructions',
  name: 'How-to steps',
  intent: 'teaching',
  summary: 'Numbered instructions to follow in order, with an optional tip.',
  whenToUse: 'Recipes, set-up guides, lab procedures and tutorials, when people will follow along step by step. Three to six steps.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the steps achieve (≤ 8 words)', steps: '3–6 steps (≤ 12 words each), each starting with a verb', tip: 'A helpful tip (≤ 16 words), or empty' },
  tags: ['how to', 'instructions', 'steps', 'tutorial', 'guide', 'recipe', 'procedure', 'setup', 'walkthrough', 'method'],
  samples: [
    { kicker: 'Getting started', title: 'Your first shared list in four steps', steps: ['Open Pantry and tap the plus button.', 'Choose a template or start from an empty list.', 'Tap share and send the link to your household.', 'Watch items tick off live while you shop.'], tip: 'Pin the list to your home screen so it opens in one tap.' },
    { kicker: 'Method', title: 'How to grow a bean in a jar', steps: ['Line a clean jar with damp paper towel.', 'Push three beans between the paper and the glass.', 'Keep the paper damp and the jar near a window.', 'Check every day and draw what you see.', 'Measure the roots and shoot each Friday.'], tip: 'Label your jar with your name and the date you started.' },
    { kicker: 'Set-up', title: 'Join the new video meeting rooms', steps: ['Walk in; the screen wakes when it sees you.', 'Tap Join on the panel for your booked meeting.', 'Share your screen by plugging in the cable.'], tip: '' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const steps = c.steps.slice(0, 6)
    const hasTip = c.tip.trim() !== ''
    const tipH = hasTip ? 110 : 0
    const tipY = H - m - tipH
    const cols = steps.length > 3 ? 2 : 1
    const perCol = Math.ceil(steps.length / cols)
    const top = h.y + 60
    const rowH = Math.min(150, (tipY - (hasTip ? 30 : 0) - top) / Math.max(perCol, 1))
    const grid = columns(s, cols, 80)
    const els: Element[] = [...h.els]
    steps.forEach((t, i) => {
      const n = i + 1
      const { x, w } = grid[Math.floor(i / perCol)]
      const y = top + (i % perCol) * rowH
      els.push(
        ellipse(`dot-${n}`, 'number-dot', { x, y: y + 4, w: 64, h: 64 }, { fill: s.color.accent }, step(s, 1, i)),
        display(`index-${n}`, 'index', { x, y: y + 12, w: 64, h: 48 }, String(n), s, 34, { align: 'center', upper: false, lineHeight: 1.2, color: s.color.onAccent, fit: { min: 28 } }, step(s, 1, i)),
        prose(`step-${n}`, 'step', { x: x + 96, y: y + 4, w: w - 96, h: rowH - 20 }, t, s, 36, { color: s.color.ink }, step(s, 1, i)),
      )
    })
    if (hasTip) {
      els.push(
        rect('tip-box', 'card', { x: m, y: tipY, w: W - 2 * m, h: tipH }, { fill: s.color.surface, radius: s.radius }, step(s, 2, 0)),
        label('tip-label', 'label', { x: m + 40, y: tipY + 36, w: 120, h: 38 }, 'Tip', s, {}, step(s, 2, 0)),
        prose('tip', 'tip', { x: m + 180, y: tipY + 16, w: W - 2 * m - 220, h: tipH - 32 }, c.tip, s, 32, { color: s.color.ink, valign: 'middle' }, step(s, 2, 1)),
      )
    }
    return els
  },
}

export const doDont: Pattern<{ kicker: string; title: string; dos: string[]; donts: string[] }> = {
  id: 'do-dont',
  name: 'Do and don’t',
  intent: 'teaching',
  summary: 'Good practice on the left and what to avoid on the right, in green and red.',
  whenToUse: 'Guidelines, etiquette, brand rules, safety briefings and style guides. Two to four points on each side.',
  fields: { kicker: 'Label (1–3 words)', title: 'What the rules are for (≤ 8 words)', dos: '2–4 things to do (≤ 8 words each)', donts: '2–4 things to avoid (≤ 8 words each)' },
  tags: ['do and dont', 'dos and donts', 'guidelines', 'rules', 'best practice', 'etiquette', 'avoid', 'good vs bad', 'style guide'],
  samples: [
    { kicker: 'Support tone', title: 'How we reply to customers', dos: ['Use their name and our own', 'Answer the question in the first line', 'Say what happens next and when'], donts: ['Copy and paste long templates', 'Blame another team', 'Close the ticket without checking'] },
    { kicker: 'Lab safety', title: 'Staying safe in the science lab', dos: ['Wear goggles the whole time', 'Tie back long hair', 'Tell the teacher about spills'], donts: ['Eat or drink at the bench', 'Taste or smell chemicals directly', 'Leave the burner unattended'] },
    { kicker: 'Video calls', title: 'Meetings that respect everyone’s time', dos: ['Share the agenda the day before', 'Start and end on time', 'Write down decisions and owners'], donts: ['Invite people just in case', 'Present slides nobody can read', 'Let one voice fill the hour', 'Schedule over lunch'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const top = h.y + 60
    const els: Element[] = [...h.els]
    columns(s, 2, 96).forEach(({ x, w }, i) => {
      const n = i + 1
      const col = statusColor(s, i === 0 ? 'good' : 'bad')
      const items = (i === 0 ? c.dos : c.donts).slice(0, 4)
      const rowH = Math.min(120, (H - m - top - 150) / Math.max(items.length, 1))
      els.push(
        rect(`bar-${n}`, 'rule', { x, y: top, w, h: 10 }, { fill: col }, step(s, n, 0)),
        display(`heading-${n}`, 'heading', { x, y: top + 40, w, h: 80 }, i === 0 ? 'Do' : 'Don’t', s, 72, { upper: false, lineHeight: 1.1, color: col, fit: { min: 48 } }, step(s, n, 0)),
      )
      items.forEach((it, j) => {
        const y = top + 150 + j * rowH
        els.push(
          ellipse(`dot-${n}-${j + 1}`, 'bullet', { x, y: y + 18, w: 18, h: 18 }, { fill: col }, step(s, n, 1 + j)),
          prose(`item-${n}-${j + 1}`, 'item', { x: x + 44, y, w: w - 44, h: rowH - 12 }, it, s, 36, { color: s.color.ink }, step(s, n, 1 + j)),
        )
      })
    })
    return els
  },
}

export const swot: Pattern<{ kicker: string; title: string; strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] }> = {
  id: 'swot',
  name: 'SWOT',
  intent: 'structure',
  summary: 'Strengths, weaknesses, opportunities and threats in four labelled quarters.',
  whenToUse: 'Strategy reviews, business plans, case-study analysis in class and project retrospectives. Two or three short points per quarter.',
  fields: { kicker: 'Label (1–3 words)', title: 'What is being assessed (≤ 8 words)', strengths: '2–3 points (≤ 6 words each)', weaknesses: '2–3 points (≤ 6 words each)', opportunities: '2–3 points (≤ 6 words each)', threats: '2–3 points (≤ 6 words each)' },
  tags: ['swot', 'swot analysis', 'strengths', 'weaknesses', 'opportunities', 'threats', 'strategy', 'analysis', 'assessment'],
  samples: [
    { kicker: 'SWOT', title: 'Where Pantry stands before the raise', strengths: ['Families stay: 131% net retention', 'Fast, tiny team', 'Loved onboarding'], weaknesses: ['Only in English', 'One payment provider', 'Few partnerships with stores'], opportunities: ['Schools want meal plans', 'Grocery apps lack planning', 'Rising food prices'], threats: ['Big grocers copy features', 'App store fees rise', 'Ad costs keep climbing'] },
    { kicker: 'Case study', title: 'A SWOT of the town bakery', strengths: ['Loyal morning regulars', 'Recipes from 1952'], weaknesses: ['Closes at 2 pm', 'No online orders'], opportunities: ['New school opening nearby', 'Weekend farmers market'], threats: ['Supermarket bakery opened', 'Flour prices doubled'] },
    { kicker: 'Assessment', title: 'Our support team this year', strengths: ['Fast first replies', 'Deep product knowledge', 'Low staff turnover'], weaknesses: ['Night shifts are thin', 'Help centre is outdated'], opportunities: ['Self-serve answers for top questions', 'Chat in the app'], threats: ['Ticket volume doubles with launch', 'Hiring market is tight'] },
  ],
  layout: (c, s) => {
    const m = s.margin
    const h = header(s, c.kicker, c.title, 88, 1)
    const gap = 32
    const top = h.y + 50
    const cellH = (H - m - top - gap) / 2
    const [left, right] = columns(s, 2, gap)
    const quads: [string, string, string[], boolean][] = [
      ['S', 'Strengths', c.strengths, true], ['W', 'Weaknesses', c.weaknesses, false],
      ['O', 'Opportunities', c.opportunities, true], ['T', 'Threats', c.threats, false],
    ]
    const els: Element[] = [...h.els]
    quads.forEach(([letter, name, points, good], i) => {
      const n = i + 1
      const { x, w } = i % 2 === 0 ? left : right
      const y = top + Math.floor(i / 2) * (cellH + gap)
      const pad = 36
      const b = 64
      els.push(
        rect(`cell-${n}`, 'card', { x, y, w, h: cellH }, { fill: s.color.surface, radius: s.radius }, step(s, 1, i * 4)),
        rect(`badge-${n}`, 'badge', { x: x + pad, y: y + pad, w: b, h: b }, good ? { fill: s.color.accent, radius: Math.min(s.radius, 12) } : { stroke: { color: s.color.ink, width: 3 }, radius: Math.min(s.radius, 12) }, step(s, 1, i * 4)),
        display(`letter-${n}`, 'letter', { x: x + pad, y: y + pad + 8, w: b, h: b - 16 }, letter, s, 40, { align: 'center', valign: 'middle', upper: true, lineHeight: 1, color: good ? s.color.onAccent : s.color.ink, fit: { min: 30 } }, step(s, 1, i * 4)),
        strong(`heading-${n}`, 'heading', { x: x + pad + b + 24, y: y + pad + 6, w: w - 2 * pad - b - 24, h: 52 }, name, s, 40, { color: good ? s.color.accentText : s.color.ink }, step(s, 1, i * 4 + 1)),
      )
      points.slice(0, 3).forEach((p, j) => {
        const py = y + pad + b + 18 + j * 50
        els.push(
          ellipse(`dot-${n}-${j + 1}`, 'bullet', { x: x + pad + 4, y: py + 16, w: 12, h: 12 }, { fill: good ? s.color.accent : s.color.muted }, step(s, 1, i * 4 + 2 + Math.min(j, 1))),
          prose(`point-${n}-${j + 1}`, 'point', { x: x + pad + 34, y: py, w: w - 2 * pad - 34, h: 46 }, p, s, 32, { color: s.color.ink, lineHeight: 1.3 }, step(s, 1, i * 4 + 2 + Math.min(j, 1))),
        )
      })
    })
    return els
  },
}
