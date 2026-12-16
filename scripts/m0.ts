// M0 spike: render every pattern × style to HTML and PPTX for side-by-side comparison.
// Usage: node scripts/m0.ts <outDir>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build, fontsOf, patterns, renderHTML, renderPPTX, SLIDE_CSS, styles, type Spec } from '../packages/engine/src/index.ts'

const out = process.argv[2]
if (!out) throw new Error('usage: node scripts/m0.ts <outDir>')
mkdirSync(out, { recursive: true })

const specs: { name: string; spec: Spec }[] = []
for (const p of patterns) for (const s of styles) specs.push({ name: `${p.id}--${s.id}`, spec: build(p, s) })

const fontLink = (all: Spec[]) => {
  const fams = fontsOf(all).map((f) => `family=${f.replace(/ /g, '+')}:ital,wght@0,400;0,600;0,800;1,400`).join('&')
  return `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams}&display=block">`
}

for (const [i, { name, spec }] of specs.entries()) {
  const n = i + 1
  writeFileSync(join(out, `slide-${n}.html`), `<!doctype html><meta charset="utf-8">${fontLink([spec])}<style>${SLIDE_CSS}body{margin:0}</style>${renderHTML(spec)}`)
  writeFileSync(join(out, `slide-${n}.pptx`), await renderPPTX([spec], { title: name }))
}
writeFileSync(join(out, 'deck.pptx'), await renderPPTX(specs.map((s) => s.spec), { title: 'Slidelore M0' }))

const all = specs.map((s) => s.spec)
const cards = specs.map(({ name, spec }) => `<figure><figcaption>${name}</figcaption><div class="frame">${renderHTML(spec, { play: true })}</div></figure>`).join('')
writeFileSync(join(out, 'preview.html'), `<!doctype html><meta charset="utf-8">${fontLink(all)}<style>${SLIDE_CSS}
body{margin:0;padding:32px;background:#222;color:#ddd;font:14px system-ui;display:grid;grid-template-columns:repeat(2,960px);gap:24px}
.frame{width:960px;height:540px;overflow:hidden}.frame .sl-slide{transform:scale(.5);transform-origin:0 0}
figure{margin:0}figcaption{margin:0 0 6px}</style>${cards}`)

console.log(JSON.stringify(specs.map((s, i) => ({ n: i + 1, name: s.name }))))
