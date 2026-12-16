// QA: renders every pattern × style × sample, lints them, and writes one contact sheet per style.
// Usage: node scripts/sheets.ts <outDir> [sampleIndex] [pattern,ids,to,show]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build, fitSpec, fontFaceCss, lintSpec, patterns, renderHTML, SLIDE_CSS, styles } from '../packages/engine/src/index.ts'
import { FONTS_DIR, nodeMeasure } from '../packages/engine/src/measure-node.ts'

const out = process.argv[2]
const only = process.argv[3] === undefined ? 0 : Number(process.argv[3])
const show = process.argv[4]?.split(',')
if (!out) throw new Error('usage: node scripts/sheets.ts <outDir> [sampleIndex]')
mkdirSync(out, { recursive: true })
const measure = nodeMeasure()
const fonts = fontFaceCss(`file://${FONTS_DIR}`)

let total = 0
const problems: string[] = []
for (const s of styles) {
  const cards: string[] = []
  for (const p of patterns) {
    p.samples.forEach((sample, i) => {
      const { spec, overflow } = fitSpec(build(p, s, sample), measure)
      total++
      for (const issue of lintSpec(spec, overflow)) problems.push(`${s.id} / ${p.id} #${i}: ${issue.message}`)
      if (i === only && (!show || show.includes(p.id))) cards.push(`<figure><figcaption>${p.id}</figcaption><div class="f">${renderHTML(spec)}</div></figure>`)
    })
  }
  writeFileSync(join(out, `${s.id}.html`), `<!doctype html><meta charset="utf-8"><style>${fonts}${SLIDE_CSS}
body{margin:0;padding:12px;background:#777;display:grid;grid-template-columns:repeat(4,480px);gap:12px;font:13px system-ui;color:#fff}
figure{margin:0}figcaption{margin:0 0 4px}.f{width:480px;height:270px;overflow:hidden}.f .sl-slide{transform:scale(.25);transform-origin:0 0}</style>${cards.join('')}`)
}
console.log(`${total} slides checked, ${problems.length} issues`)
for (const p of problems) console.log(p)
