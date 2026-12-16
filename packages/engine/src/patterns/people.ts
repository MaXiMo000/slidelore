import { W, type Element, type Pattern } from '../spec.ts'
import { body, columns, display, ellipse, header, initials, label, step, strong } from './kit.ts'

export const quote: Pattern<{ quote: string; author: string; role: string }> = {
  id: 'quote',
  headline: 'quote',
  name: 'Quote',
  intent: 'people',
  summary: 'One strong quote, set large, with who said it.',
  whenToUse: 'Customer voice, an expert, a famous line that frames your point. Short quotes hit hardest.',
  fields: { quote: 'The quote without quotation marks (≤ 30 words)', author: 'Who said it', role: 'Their role, company or date (≤ 8 words)' },
  tags: ['quote', 'testimonial', 'customer quote', 'citation', 'voice of customer', 'saying', 'feedback'],
  samples: [
    { quote: 'We closed the books in two days for the first time in the company’s history.', author: 'Maya Lindqvist', role: 'CFO, Northwind Freight' },
    { quote: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.', author: 'Albert Einstein', role: 'Physicist, 1955' },
    { quote: 'Support used to feel like a queue. Now it feels like a conversation.', author: 'Priya Raman', role: 'Head of Customer Experience' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      display('mark', 'mark', { x: m - 8, y: m - 90, w: 300, h: 380 }, '“', s, 360, { color: s.color.accentText, upper: false, lineHeight: 1, fit: { min: 360 } }, step(s, 0, 0)),
      display('quote', 'quote', { x: m, y: 300, w: W - 2 * m - 120, h: 450 }, c.quote, s, 84, { upper: false, lineHeight: 1.12, valign: 'middle' }, step(s, 0, 1)),
      strong('author', 'author', { x: m, y: 820, w: 1200, h: 56 }, c.author, s, 40, {}, step(s, 1, 0)),
      body('role', 'role', { x: m, y: 880, w: 1200, h: 50 }, c.role, s, 30, {}, step(s, 1, 1)),
    ]
  },
}

export const team: Pattern<{ kicker: string; title: string; people: { name: string; role: string; note: string }[] }> = {
  id: 'team',
  name: 'Team',
  intent: 'people',
  summary: 'The people behind the work, with roles and one line of credibility each.',
  whenToUse: 'Pitch decks, project kick-offs, speaker intros. Three or four people; link photos later if you have them.',
  fields: { kicker: 'Label (1–3 words)', title: 'Why this team (≤ 8 words)', people: '2–4 items: name, role (≤ 4 words), note (≤ 10 words)' },
  tags: ['team', 'founders', 'people', 'about us', 'who we are', 'leadership', 'speakers', 'staff'],
  samples: [
    { kicker: 'Team', title: 'We have lived this problem for a decade', people: [{ name: 'Ana Souza', role: 'CEO', note: 'Ran grocery operations for 900 stores' }, { name: 'Leo Park', role: 'CTO', note: 'Built routing at a delivery unicorn' }, { name: 'Sam Okafor', role: 'Design', note: 'Led mobile design at two consumer apps' }] },
    { kicker: 'The crew', title: 'Who flew Apollo 11', people: [{ name: 'Neil Armstrong', role: 'Commander', note: 'First person to walk on the Moon' }, { name: 'Buzz Aldrin', role: 'Lunar module pilot', note: 'Second on the surface, nineteen minutes later' }, { name: 'Michael Collins', role: 'Command module pilot', note: 'Orbited alone, sixty-nine kilometres above' }] },
    { kicker: 'Project team', title: 'Who to ask about the migration', people: [{ name: 'Jordan Lee', role: 'Project lead', note: 'Owns the timeline and risks' }, { name: 'Fatima Noor', role: 'Data', note: 'Moves and checks every account' }, { name: 'Chris Wong', role: 'Support', note: 'Prepares the help team and FAQs' }, { name: 'Elena Rossi', role: 'Security', note: 'Signs off each phase' }] },
  ],
  layout: (c, s) => {
    const h = header(s, c.kicker, c.title)
    const ppl = c.people.slice(0, 4)
    const els: Element[] = [...h.els]
    const top = Math.max(h.y + 80, 470)
    columns(s, ppl.length, 56).forEach(({ x, w }, i) => {
      const p = ppl[i]
      const n = i + 1
      const d = 150
      els.push(
        ellipse(`avatar-${n}`, 'avatar', { x, y: top, w: d, h: d }, { fill: s.color.surface }, step(s, n, 0)),
        display(`initials-${n}`, 'initials', { x, y: top + d / 2 - 36, w: d, h: 72 }, initials(p.name), s, 56, { align: 'center', upper: false, lineHeight: 1.2, color: s.color.accentText, fit: { min: 40 } }, step(s, n, 1)),
        strong(`name-${n}`, 'name', { x, y: top + d + 40, w, h: 56 }, p.name, s, 40, {}, step(s, n, 2)),
        label(`role-${n}`, 'role', { x, y: top + d + 104, w, h: 36 }, p.role, s, {}, step(s, n, 3)),
        body(`note-${n}`, 'note', { x, y: top + d + 152, w, h: 100 }, p.note, s, 32, {}, step(s, n, 4)),
      )
    })
    return els
  },
}
