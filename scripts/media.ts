// Renders a JPEG poster for every pattern × style plus the site's social card, using headless
// Chrome over the DevTools protocol (Node's built-in WebSocket, no extra packages).
// Usage: node scripts/media.ts   (set CHROME_PATH if Chrome is not in the usual place)
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, fitSpec, fontFaceCss, patterns, renderHTML, SLIDE_CSS, styleById, styles, type Spec } from '../packages/engine/src/core.ts'
import { FONTS_DIR, nodeMeasure } from '../packages/engine/src/measure-node.ts'

const root = new URL('..', import.meta.url).pathname
const out = join(root, 'apps/web/public')
const chrome = process.env.CHROME_PATH ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome')
const measure = nodeMeasure()
const work = mkdtempSync(join(tmpdir(), 'slidelore-media-'))
const PORT = 9333 + Math.floor(Math.random() * 500)

// CI runners (Linux containers) cannot use Chrome's sandbox; the pages rendered here are our own.
const sandbox = process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []
const proc = spawn(chrome, ['--headless=new', ...sandbox, `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(work, 'profile')}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' })

async function target(): Promise<string> {
  for (let i = 0; i < 150; i++) { // up to 30 s: a cold CI runner can be slow to start Chrome
    try {
      const list = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()) as { type: string; webSocketDebuggerUrl: string }[]
      const page = list.find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch { /* Chrome is still starting */ }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error('Chrome did not start; set CHROME_PATH')
}

const ws = new WebSocket(await target())
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map<number, (v: any) => void>()
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(String(e.data))
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)!(msg); pending.delete(msg.id) }
})
const send = (method: string, params: object = {}) => new Promise<any>((resolve, reject) => {
  const id = ++seq
  pending.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)))
  ws.send(JSON.stringify({ id, method, params }))
})

async function load(html: string, width: number, height: number) {
  const file = join(work, `page-${seq}.html`)
  writeFileSync(file, html)
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: `file://${file}` })
  await send('Runtime.evaluate', { expression: 'new Promise(r => (document.readyState === "complete" ? r() : addEventListener("load", r))).then(() => document.fonts.ready).then(() => true)', awaitPromise: true })
}
const shot = async (clip: { x: number; y: number; width: number; height: number; scale: number }, format: 'jpeg' | 'png') =>
  Buffer.from((await send('Page.captureScreenshot', { format, quality: format === 'jpeg' ? 82 : undefined, clip, captureBeyondViewport: true })).data, 'base64')

const page = (body: string, extra = '') => `<!doctype html><meta charset="utf-8"><style>${fontFaceCss(`file://${FONTS_DIR}`)}${SLIDE_CSS}body{margin:0}.sl-slide{display:block}${extra}</style>${body}`
const fitted = (p: (typeof patterns)[number], styleId: string): Spec => fitSpec(build(p, styleById(styleId)!), measure).spec

await send('Page.enable')
let count = 0
for (const s of styles) {
  await load(page(patterns.map((p) => renderHTML(fitted(p, s.id))).join('')), 1920, 1080)
  for (const [i, p] of patterns.entries()) {
    mkdirSync(join(out, 'media', p.id), { recursive: true })
    writeFileSync(join(out, 'media', p.id, `${s.id}.jpg`), await shot({ x: 0, y: i * 1080, width: 1920, height: 1080, scale: 0.5 }, 'jpeg'))
    count++
  }
}

// Social card: the brand line beside a projected slide, in the site's stage colours.
const card = (pattern: string, style: string) => `<div class="m"><div class="s">${renderHTML(fitted(patterns.find((p) => p.id === pattern)!, style))}</div></div>`
await load(page(`<div class="card"><div class="t"><div class="b"><i></i>Slidelore</div><h1>Every great slide, ready for your words.</h1><p>${patterns.length} free layouts in ${styles.length} looks. Editable in PowerPoint, Keynote and Google Slides. Free for AI assistants.</p></div><div class="g">${card('big-number', 'swiss-paper')}${card('quote', 'gallery')}${card('growth-chart', 'keynote-black')}${card('team', 'forest')}</div></div>`, `
@font-face{font-family:'Familjen Grotesk';font-weight:400 700;src:url(file://${root}node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2) format('woff2')}
.card{width:1200px;height:630px;background:#111216;color:#ECEDEF;font-family:'Familjen Grotesk';display:grid;grid-template-columns:520px 1fr;gap:36px;padding:56px;box-sizing:border-box;align-items:center;overflow:hidden}
.b{display:flex;align-items:center;gap:12px;font-size:30px;font-weight:700;letter-spacing:-.02em}.b i{width:30px;height:30px;border-radius:6px;background:#E4E6EA;box-shadow:inset 0 0 0 6px #E4E6EA,inset 0 -8px 0 6px #E4E6EA;outline:0;position:relative}.b i::after{content:'';position:absolute;left:5px;top:7px;width:20px;height:12px;background:#FFB020;border-radius:1px}
h1{font-size:62px;line-height:.98;letter-spacing:-.035em;margin:28px 0 22px;font-weight:700}p{font-size:21px;color:#A2A5AE;margin:0;line-height:1.4}
.g{display:grid;grid-template-columns:repeat(2,262px);gap:14px;justify-content:end}.m{background:#E4E6EA;border-radius:6px;padding:6px 6px 14px}.s{width:250px;height:140.625px;overflow:hidden;position:relative}.s .sl-slide{transform:scale(.1302);transform-origin:0 0;position:absolute}`), 1200, 630)
writeFileSync(join(out, 'og.png'), await shot({ x: 0, y: 0, width: 1200, height: 630, scale: 1 }, 'png'))

ws.close()
await new Promise((r) => { proc.once('exit', r); proc.kill() })
rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(`wrote ${count} posters and og.png to apps/web/public`)
