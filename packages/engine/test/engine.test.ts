import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import JSZip from 'jszip'
import { build, compose, ComposeError, contrast, fitSpec, fitText, lintSpec, normalize, parseOutline, patterns, readable, renderHTML, renderPPTX, styles, type TextEl } from '../src/index.ts'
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

describe('renderers', () => {
  it('escapes text in HTML', () => {
    const [spec] = compose([{ pattern: 'key-idea', content: { kicker: '<b>', idea: '<script>alert(1)</script>', note: '"x"' } }], 'gallery')
    const html = renderHTML(spec)
    assert.ok(!html.includes('<script>') && !html.includes('<b>'))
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
