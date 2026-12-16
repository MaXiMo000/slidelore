// Downloads, done entirely in the browser: nothing is uploaded.
import { extFile, fontFaceRules, fontFaces, renderDeckHTML, styleById, type DeckRequest, type Spec } from '@slidelore/engine/core'
import { to } from '../lib/url.ts'

export function download(name: string, data: BlobPart, type: string): void {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export const fileName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'slides'

export async function downloadPPTX(specs: Spec[], title: string): Promise<void> {
  const { renderPPTX } = await import('@slidelore/engine/pptx')
  const bytes = await renderPPTX(specs, { title })
  download(`${fileName(title)}.pptx`, bytes, 'application/vnd.openxmlformats-officedocument.presentationml.presentation')
}

async function embeddedFonts(styleId: string): Promise<string> {
  const faces = fontFaces([styleById(styleId)!])
  const files = faces.flatMap((f) => [f.file, extFile(f.file)])
  const data = new Map(await Promise.all(files.map(async (file) => {
    const buf = new Uint8Array(await (await fetch(to(`/fonts/${file}`))).arrayBuffer())
    let bin = ''
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
    return [file, `data:font/woff2;base64,${btoa(bin)}`] as const
  })))
  return fontFaceRules(faces, (file) => data.get(file)!)
}

export async function downloadHTML(specs: Spec[], title: string, styleId: string): Promise<void> {
  const html = renderDeckHTML(specs, { title, fontCss: await embeddedFonts(styleId) })
  download(`${fileName(title)}.html`, html, 'text/html')
}

/** Runs an async action from a button, showing progress and errors inline. */
export function action(button: HTMLButtonElement, status: HTMLElement, run: () => Promise<string | void>): void {
  button.addEventListener('click', async () => {
    const label = button.textContent
    button.disabled = true
    button.textContent = 'Working…'
    status.textContent = ''
    try {
      const msg = await run()
      if (msg) status.textContent = msg
    } catch (e) {
      status.textContent = `Could not finish: ${(e as Error).message}`
    } finally {
      button.disabled = false
      button.textContent = label
    }
  })
}

/** Opens the deck in a new tab as a presentation, reusing this page's slide fonts. */
export function present(specs: Spec[], title: string): string | void {
  const w = window.open('', '_blank')
  if (!w) return 'Allow pop-ups for this site to present in a new tab.'
  const css = [...document.styleSheets].map((sheet) => {
    try {
      return [...sheet.cssRules].filter((r) => r.cssText.startsWith('@font-face')).map((r) => r.cssText.replace(/url\("?\//g, `url("${location.origin}/`)).join('')
    } catch {
      return '' // cross-origin sheets cannot be read
    }
  }).join('')
  w.document.write(renderDeckHTML(specs, { title, fontCss: css }))
  w.document.close()
}

export const API = import.meta.env.PUBLIC_API_URL ?? ''

/** Stores the deck and returns its public link. */
export async function share(req: DeckRequest): Promise<string> {
  const res = await fetch(`${API}/v1/compose`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(req) })
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
  if (!res.ok || !body.url) throw new Error(body.error ?? 'sharing is not available right now')
  return body.url
}
