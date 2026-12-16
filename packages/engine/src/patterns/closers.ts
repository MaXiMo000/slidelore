import { W, type Pattern } from '../spec.ts'
import { body, display, hline, label, rect, step, strong } from './kit.ts'

export const callToAction: Pattern<{ kicker: string; title: string; body: string; action: string; contact: string }> = {
  id: 'call-to-action',
  name: 'Call to action',
  intent: 'closer',
  summary: 'The one thing you want people to do next, as a clear button.',
  whenToUse: 'Last slide of a sales, launch or recruiting deck. One action only.',
  fields: { kicker: 'Label (1–3 words)', title: 'The invitation (≤ 8 words)', body: 'Why now (≤ 18 words)', action: 'Button text (1–4 words)', contact: 'Where to go: URL, email or handle' },
  tags: ['call to action', 'cta', 'next steps', 'sign up', 'contact', 'closing', 'get started', 'join'],
  samples: [
    { kicker: 'Get started', title: 'Try a week of meals on us', body: 'The first week is free, and setup takes under two minutes on your phone.', action: 'Start free week', contact: 'pantry.example/start' },
    { kicker: 'Your turn', title: 'Catch a sunset this week', body: 'Watch the colours change and see if you can spot the moment blue gives way to red.', action: 'Share your photo', contact: '#sunsetscience' },
    { kicker: 'Next step', title: 'Join the pilot in January', body: 'We are taking ten teams for the first wave and will support you every day.', action: 'Reserve a spot', contact: 'pilot@company.example' },
  ],
  layout: (c, s) => {
    const m = s.margin
    const bw = 560
    return [
      label('kicker', 'kicker', { x: m, y: 220, w: 1200, h: 40 }, c.kicker, s, {}, step(s, 0, 0)),
      display('title', 'title', { x: m, y: 280, w: 1500, h: 300 }, c.title, s, 120, {}, step(s, 0, 1)),
      body('body', 'body', { x: m, y: 610, w: 1150, h: 120 }, c.body, s, 36, {}, step(s, 0, 2)),
      rect('button', 'button', { x: m, y: 780, w: bw, h: 110 }, { fill: s.color.accent, radius: Math.max(s.radius, 55) }, step(s, 1, 0)),
      strong('action', 'action', { x: m, y: 780 + 28, w: bw, h: 56 }, c.action, s, 38, { align: 'center', color: s.color.onAccent }, step(s, 1, 1)),
      body('contact', 'contact', { x: m + bw + 60, y: 812, w: W - 2 * m - bw - 60, h: 50 }, c.contact, s, 34, { color: s.color.ink }, step(s, 1, 2)),
    ]
  },
}

export const thankYou: Pattern<{ title: string; name: string; contact: string }> = {
  id: 'thank-you',
  headline: null,
  name: 'Thank you',
  intent: 'closer',
  summary: 'A warm close with who you are and how to reach you.',
  whenToUse: 'Final slide of talks and lessons, left up during questions.',
  fields: { title: 'Closing words, e.g. "Thank you" or "Questions?" (≤ 4 words)', name: 'Your name and role', contact: 'Email, site or handle' },
  tags: ['thank you', 'thanks', 'questions', 'q&a', 'end', 'closing', 'contact', 'final slide'],
  samples: [
    { title: 'Thank you', name: 'Ana Souza · CEO, Pantry', contact: 'ana@pantry.example' },
    { title: 'Questions?', name: 'Mr. Daniel Brooks · Year 8 Science', contact: 'Room 14 · Thursday lunch' },
    { title: 'Thanks, team', name: 'Operations · Q3 review', contact: 'Slides in the #ops channel' },
  ],
  layout: (c, s) => {
    const m = s.margin
    return [
      display('title', 'title', { x: m, y: 240, w: W - 2 * m, h: 440 }, c.title, s, 240, { valign: 'bottom', lineHeight: 0.95, fit: { min: 140 } }, step(s, 0, 0)),
      hline('rule', 'rule', m, 740, W - 2 * m, s.color.line, 2, step(s, 0, 1)),
      body('name', 'name', { x: m, y: 780, w: 1060 - m, h: 60 }, c.name, s, 38, { color: s.color.ink }, step(s, 0, 2)),
      body('contact', 'contact', { x: 1100, y: 780, w: W - m - 1100, h: 60 }, c.contact, s, 38, { color: s.color.accentText, align: 'right' }, step(s, 0, 3)),
    ]
  },
}
