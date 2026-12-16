import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import JSZip from 'jszip'
import { build, checkDeck, compose, ComposeError, contrast, DeckReadError, fitSpec, fitText, lintSpec, normalize, parseOutline, patterns, readable, readPPTX, renderHTML, renderPPTX, styles, type TextEl } from '../src/index.ts'
import { nodeMeasure } from '../src/measure-node.ts'

const measure = nodeMeasure()

describe('library quality gate', () => {
  it('every pattern × style × sample fits and passes lint', () => {
    const problems: string[] = []
    for (const s of styles) for (const p of patterns) p.samples.forEach((sample, i) => {
      const { spec, overflow } = fitSpec(build(p, s, sample), measure)
      for (const issue of lintSpec(spec, overflow)) problems.push(`${s.id}/${p.id}#${i}: ${issue.message}`)
    })
    assert.deepEqual(problems, [])
  })

  it('patterns have unique ids, docs and three samples', () => {
    assert.equal(new Set(patterns.map((p) => p.id)).size, patterns.length)
    for (const p of patterns) {
      assert.ok(p.summary && p.whenToUse && p.tags.length >= 3, p.id)
      assert.equal(p.samples.length, 3, p.id)
      for (const key of Object.keys(p.samples[0])) assert.ok(p.fields[key], `${p.id} documents "${key}"`)
    }
  })
})

describe('fitText', () => {
  const el = (text: string): TextEl => ({ id: 't', role: 'title', kind: 'text', box: { x: 0, y: 0, w: 1000, h: 300 }, text, style: { font: 'Archivo', size: 150, weight: 800, color: '#000', lineHeight: 1, upper: true, fit: { min: 60, balance: true } } })

  it('keeps the design size when the text fits', () => {
    assert.equal(fitText(el('Hi'), measure).el.style.size, 150)
  })
  it('shrinks long text and balances lines in the original case', () => {
    const r = fitText(el('Groceries that plan themselves every week'), measure)
    assert.ok(r.el.style.size < 150 && !r.overflow)
    assert.ok(r.el.lines!.every((l) => l !== l.toUpperCase()))
    assert.ok(r.el.lines!.length * r.el.style.size <= 300)
  })
  it('reports overflow when even the minimum size is too big', () => {
    assert.equal(fitText(el('word '.repeat(80)), measure).overflow, true)
  })
})

describe('compose and normalize', () => {
  it('coerces untrusted content to the sample shape and limits length', () => {
    const out = normalize({ a: '', n: 0, list: [{ t: '' }] }, { a: 5, n: '7', list: [{ t: 'x'.repeat(1000) }, 'bad'], extra: 1 }) as any
    assert.deepEqual(Object.keys(out), ['a', 'n', 'list'])
    assert.equal(out.a, '5')
    assert.equal(out.n, 7)
    assert.equal(out.list[0].t.length, 400)
    assert.deepEqual(out.list[1], { t: '' })
  })
  it('rejects unknown styles and patterns', () => {
    assert.throws(() => compose([{ pattern: 'title' }], 'nope'), ComposeError)
    assert.throws(() => compose([{ pattern: 'nope' }], 'gallery'), ComposeError)
  })
  it('falls back to sample content when none is given', () => {
    const [spec] = compose([{ pattern: 'big-number' }], 'gallery')
    assert.ok(spec.elements.some((e) => e.kind === 'text' && e.text === '3.4×'))
  })
})

describe('languages', () => {
  it('wraps Chinese and Japanese between characters and measures scripts the fonts lack', () => {
    for (const idea of ['我们在不增加人手的情况下把收入翻了一番，并且客户满意度创下新高', '私たちは人員を増やさずに売上を二倍にし、顧客満足度も過去最高になりました']) {
      const [spec] = compose([{ pattern: 'key-idea', content: { kicker: 'T', idea, note: '' } }], 'night-editorial')
      const { spec: fitted, overflow } = fitSpec(spec, measure)
      const el = fitted.elements.find((e) => e.id === 'idea') as TextEl
      assert.deepEqual(overflow, [])
      assert.ok(el.lines!.length >= 2 && el.lines!.every((l) => l.length <= 16), el.lines!.join(' | '))
    }
  })
  it('keeps the original casing when upper-cased headlines are balanced across lines', () => {
    const [spec] = compose([{ pattern: 'title', content: { kicker: 'K', title: 'Zażółć gęślą jaźń in eleven weeks flat', subtitle: '' } }], 'swiss-paper')
    const el = fitSpec(spec, measure).spec.elements.find((e) => e.id === 'title') as TextEl
    assert.equal(el.lines!.join(' '), 'Zażółć gęślą jaźń in eleven weeks flat')
  })
  it('sets right-to-left text from the right in HTML and PowerPoint', async () => {
    const [spec] = compose([{ pattern: 'key-idea', content: { kicker: 'T', idea: 'ضاعفنا الإيرادات دون توظيف أشخاص جدد', note: '' } }], 'gallery')
    const fitted = fitSpec(spec, measure).spec
    assert.match(renderHTML(fitted), /dir="auto"/)
    const zip = await JSZip.loadAsync(await renderPPTX([fitted]))
    assert.match(await zip.file('ppt/slides/slide1.xml')!.async('string'), /rtl="1"/)
  })
})

describe('agent guide', () => {
  it('names every layout in the Claude Code skill', () => {
    const skill = readFileSync(new URL('../../../plugin/skills/slidelore/SKILL.md', import.meta.url), 'utf8')
    const missing = patterns.filter((p) => !skill.includes(`\`${p.id}\``)).map((p) => p.id)
    assert.deepEqual(missing, [])
  })
})

describe('outline', () => {
  it('maps outline shapes to patterns', () => {
    const o = parseOutline(`style: riso
# Groceries that plan themselves
Pantry turns a week of meals into one tap.
## Agenda
- Problem
- Product
- Traction
## Traction
- 412 paying teams
- 131% net revenue retention
- 2.1% monthly churn
## Our story
- 2022: First customer
- 2024: Mobile app
- 2026: 400 teams
## How it works
1. Order: customer checks out
2. Pick: store packs it
3. Deliver: driver drops it off
## Build or buy?
### Build
- Six months
### Buy (recommended)
- Three weeks
## Why does this matter?
## Thank you
ana@pantry.example`)
    assert.equal(o.style, 'riso')
    assert.deepEqual(o.slides.map((s) => s.pattern), ['title', 'agenda', 'stat-trio', 'timeline', 'process-steps', 'two-options', 'question', 'thank-you'])
    assert.equal((o.slides[5].content as any).pick, 'right')
  })
})

describe('outline: data, lists and code', () => {
  it('recognises code, FAQs, schedules, pros and cons, rankings, trends, KPIs and funnels', () => {
    const o = parseOutline(['# T', '## Setup', '```ts', 'const a = 1', '  if (a) go()', '```', '## FAQ', '- Why now? Because costs fell.', '- Who pays? Families do.',
      '## Day plan', '- 09:00 Welcome — Ana', '- 10:30 Workshop', '- 12:00 Lunch', '## Should we?', '### Pros', '- Fast', '### Cons', '- Costly',
      '## Top requests', '- Offline mode: 41%', '- Budgets: 27%', '- Import: 18%', '## Users per year', '- 2022: 1.2k', '- 2023: 2.4k', '- 2024: 4.1k',
      '## Our KPIs', '- 412 teams: up 61', '- 131% retention: up 9', '- 2% churn', '- 4.8 rating', '## Signup funnel', '- 48,000 visited', '- 6,200 trialled', '- 1,150 paid'].join('\n'))
    assert.deepEqual(o.slides.map((s) => s.pattern), ['title', 'code-snippet', 'faq', 'schedule', 'pros-cons', 'ranking', 'line-trend', 'kpi-grid', 'funnel'])
    assert.equal((o.slides[1].content as any).code, 'const a = 1\n  if (a) go()')
    assert.equal((o.slides[1].content as any).language, 'ts')
    assert.deepEqual((o.slides[5].content as any).items[0], { label: 'Offline mode', value: 41 })
  })
  it('recognises tables, checklists, statuses, quizzes, SWOT, boards, myths, rules, OKRs, glossaries, actions, risks and more', () => {
    const o = parseOutline(['# T', '## Plans', '| Plan | Price |', '|---|---|', '| Solo | $4 |', '| Family | $9 |',
      '## Launch checklist', '- [x] Build approved', '- [ ] Email scheduled', '## Where we are', '- Apps: on track — approved', '- Payments: at risk — bank review late',
      '## Which gas do plants take in?', '- Oxygen', '- Carbon dioxide ✓', '- Helium', 'why: Plants use it to make sugar.',
      '## SWOT', '### Strengths', '- Loyal', '### Weaknesses', '- English only', '### Opportunities', '- Schools', '### Threats', '- Copycats',
      '## This week', '### Done', '- Sync', '### Doing', '- Labels', '### Next', '- Launch', '## Sleep', '### Myths', '- Catch up at weekends', '### Facts', '- Lost sleep is not repaid',
      '## Lab rules', '### Do', '- Wear goggles', "### Don't", '- Eat at the bench', '## Q3 OKRs', 'Make week one effortless', '- Plan a full week: 72%', '- Fast lists: 45%',
      '## Glossary', '- Churn: customers who stop paying', '- Basket: what you plan to buy', '## Next steps', '- Finish fallback — Dev team — Fri', '- Record video — Maya — Mon',
      '## Launch risks', '- Approval late — high — cards only', '- Traffic spike — medium — load test', '## Learning objectives', '- Name the states of water', '- Explain clouds',
      '## Coffee break', 'Back at 10:45', '## Contact', '- Email: maya@pantry.example', '- Web: pantry.example'].join('\n'))
    assert.deepEqual(o.slides.map((s) => s.pattern), ['title', 'data-table', 'checklist', 'status-report', 'quiz', 'swot', 'kanban', 'myth-fact', 'do-dont', 'okrs', 'glossary', 'next-steps', 'risks', 'objectives', 'break', 'contact'])
    assert.deepEqual((o.slides[1].content as any).rows, [['Solo', '$4'], ['Family', '$9']])
    assert.equal((o.slides[4].content as any).answer, 2)
    assert.deepEqual((o.slides[9].content as any).results[0], { text: 'Plan a full week', progress: 72 })
    assert.deepEqual((o.slides[11].content as any).actions[0], { task: 'Finish fallback', owner: 'Dev team', due: 'Fri' })
  })
})

describe('renderers', () => {
  it('escapes text in HTML', () => {
    const [spec] = compose([{ pattern: 'key-idea', content: { kicker: '<b>', idea: '<script>alert(1)</script>', note: '"x"' } }], 'gallery')
    const html = renderHTML(spec)
    assert.ok(!html.includes('<script>') && !html.includes('<b>'))
  })
  it('marks every animated element with its build step when presenting', () => {
    const [spec] = compose([{ pattern: 'stat-trio' }], 'riso')
    const html = renderHTML(spec, { present: true })
    const steps = [...html.matchAll(/ data-step="([^"]*)"/g)].map((m) => m[1])
    assert.equal(steps.length, spec.elements.filter((e) => e.anim).length)
    assert.ok(steps.every((v) => /^\d+$/.test(v)), `steps: ${steps.join(',')}`)
    assert.ok(!/class="[^"]*data-step/.test(html))
  })

  it('writes a PPTX whose animations point at real shapes', async () => {
    const specs = compose(patterns.map((p) => ({ pattern: p.id })), 'night-editorial').map((s) => fitSpec(s, measure).spec)
    const zip = await JSZip.loadAsync(await renderPPTX(specs))
    for (let i = 1; i <= specs.length; i++) {
      const xml = await zip.file(`ppt/slides/slide${i}.xml`)!.async('string')
      const ids = new Set([...xml.matchAll(/<p:cNvPr id="(\d+)"/g)].map((m) => m[1]))
      const targets = [...xml.matchAll(/<p:spTgt spid="(\d+)"/g)].map((m) => m[1])
      assert.ok(targets.length > 0, `slide ${i} has animations`)
      for (const t of targets) assert.ok(ids.has(t), `slide ${i} animates missing shape ${t}`)
      const ctn = [...xml.matchAll(/<p:cTn id="(\d+)"/g)].map((m) => m[1])
      assert.equal(new Set(ctn).size, ctn.length, `slide ${i} timing ids are unique`)
    }
  })
})

describe('colour', () => {
  it('readable() reaches the target contrast on every background', () => {
    for (const s of styles) for (const c of [s.color.accentText, s.color.muted]) {
      assert.ok(contrast(c, s.color.bg) >= 4.5 && contrast(c, s.color.surface) >= 4.5, `${s.id} ${c}`)
    }
    assert.ok(contrast(readable('#FFFF00', ['#FFFFFF']), '#FFFFFF') >= 4.5)
  })
})

describe('pptx reader and doctor', () => {
  it('reads back what the renderer wrote: positions, sizes, colours', async () => {
    const specs = compose([{ pattern: 'big-number' }, { pattern: 'three-pillars' }], 'swiss-paper').map((s) => fitSpec(s, measure).spec)
    const deck = await readPPTX(await renderPPTX(specs))
    assert.equal(deck.slides.length, 2)
    assert.equal(deck.slides[0].bg, '#F4F1EA')
    const num = specs[0].elements.find((e) => e.id === 'number') as TextEl
    const read = deck.slides[0].elements.find((e) => e.name === 'number')!
    assert.ok(Math.abs(read.box.x - num.box.x) < 1 && Math.abs(read.box.w - num.box.w) < 1)
    assert.equal(read.runs[0].size, num.style.size / 2)
    assert.equal(read.runs[0].color, num.style.color.toUpperCase())
    assert.equal(read.runs[0].font, 'Archivo')
  })

  it('resolves placeholder position and size from the layout when the slide omits them', async () => {
    const zip = await JSZip.loadAsync(await renderPPTX(compose([{ pattern: 'title' }], 'gallery')))
    const slide = await zip.file('ppt/slides/slide1.xml')!.async('string')
    // Turn the first shape into a title placeholder with no own geometry or size.
    const edited = slide.replace(/<p:sp>([\s\S]*?)<p:nvPr><\/p:nvPr>([\s\S]*?)<a:xfrm>[\s\S]*?<\/a:xfrm>/, '<p:sp>$1<p:nvPr><p:ph type="title"/></p:nvPr>$2').replace(/ sz="\d+"/, '')
    zip.file('ppt/slides/slide1.xml', edited)
    const layoutPath = 'ppt/slideLayouts/slideLayout1.xml'
    const layout = await zip.file(layoutPath)!.async('string')
    zip.file(layoutPath, layout.replace('<p:spTree>', '<p:spTree><p:sp><p:nvSpPr><p:cNvPr id="90" name="Title PH"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="914400" y="457200"/><a:ext cx="9144000" cy="1371600"/></a:xfrm></p:spPr><p:txBody><a:bodyPr/><a:lstStyle><a:lvl1pPr><a:defRPr sz="5400"/></a:lvl1pPr></a:lstStyle><a:p/></p:txBody></p:sp>'))
    const deck = await readPPTX(await zip.generateAsync({ type: 'uint8array' }))
    const ph = deck.slides[0].elements.find((e) => e.placeholder === 'title')!
    assert.ok(ph, 'title placeholder found')
    assert.ok(Math.abs(ph.box.x - 144) < 1 && Math.abs(ph.box.w - 1440) < 1)
    assert.equal(ph.runs[0].size, 54)
  })

  it('scores a clean Slidelore deck highly and flags a bad slide', async () => {
    const clean = compose(patterns.map((p) => ({ pattern: p.id })), 'night-editorial').map((s) => fitSpec(s, measure).spec)
    const good = checkDeck(await readPPTX(await renderPPTX(clean)))
    assert.ok(good.score >= 90, `clean deck scored ${good.score}: ${good.findings.map((f) => f.message).join('; ')}`)

    const bad = clean[0]
    const t = bad.elements.find((e) => e.kind === 'text') as TextEl
    const messy = { ...bad, elements: [...bad.elements, { ...t, id: 'wall', text: 'word '.repeat(120), box: { ...t.box, y: t.box.y + 4 }, style: { ...t.style, size: 18, color: '#2A2A2A' } }] }
    const report = checkDeck(await readPPTX(await renderPPTX([messy])))
    const rules = new Set(report.findings.map((f) => f.rule))
    for (const r of ['tiny-text', 'wordy', 'contrast', 'overlap']) assert.ok(rules.has(r), `expected ${r}`)
    assert.ok(report.score < good.score)
  })

  it('rejects files that are not presentations', async () => {
    await assert.rejects(readPPTX(new TextEncoder().encode('hello')), DeckReadError)
  })
})
