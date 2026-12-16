import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, extname, join, resolve } from 'node:path'
import { checkDeck, composeDeck, fontFaces, readPPTX, renderDeckHTML, renderPPTX, styleById, type DeckRequest, type Spec } from '@slidelore/engine'
import type { Backend } from '@slidelore/engine/mcp'
import { FONTS_DIR, nodeMeasure } from '@slidelore/engine/node'

const measure = nodeMeasure()

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'deck'

/** Writes to `path`, adding -2, -3… instead of overwriting an existing file. */
export async function writeUnique(path: string, data: Uint8Array | string): Promise<string> {
  const ext = extname(path)
  const stem = path.slice(0, path.length - ext.length)
  let out = path
  for (let n = 2; existsSync(out); n++) out = `${stem}-${n}${ext}`
  await writeFile(out, data)
  return out
}

/** @font-face rules with embedded data URLs, so an HTML deck works offline. */
export async function embeddedFonts(styleId: string): Promise<string> {
  const style = styleById(styleId)!
  const rules = await Promise.all(fontFaces([style]).map(async (f) => {
    const data = (await readFile(join(FONTS_DIR, f.file))).toString('base64')
    return `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:${f.italic ? 'italic' : 'normal'};src:url(data:font/woff2;base64,${data}) format('woff2')}`
  }))
  return rules.join('')
}

export function buildDeck(req: DeckRequest) {
  return composeDeck(req, measure)
}

export async function writeDeck(deck: { title: string; style: string; specs: Spec[] }, out: string, html?: string) {
  const files = [await writeUnique(out, await renderPPTX(deck.specs, { title: deck.title }))]
  if (html) files.push(await writeUnique(html, renderDeckHTML(deck.specs, { title: deck.title, fontCss: await embeddedFonts(deck.style) })))
  return files
}

const FONT_TIP = 'Fonts are free Google Fonts: Google Slides has them built in; for PowerPoint or Keynote install them from fonts.google.com.'

/** Local MCP backend: real files on disk, nothing leaves the machine. */
export function localBackend(cwd = process.cwd()): Backend {
  return {
    local: true,
    async compose(args) {
      const deck = buildDeck(args)
      const out = resolve(cwd, args.output ? (extname(args.output) ? args.output : `${args.output}.pptx`) : `${slug(deck.title)}.pptx`)
      const [path] = await writeDeck(deck, out)
      return { path, title: deck.title, style: deck.style, slides: deck.specs.length, issues: deck.issues, fonts: FONT_TIP, cite: 'Designed with Slidelore (slidelore.com)' }
    },
    async check(args) {
      if (!args.path) throw new Error('Give the path to a .pptx file')
      const path = resolve(cwd, args.path)
      if (extname(path).toLowerCase() !== '.pptx') throw new Error(`${basename(path)} is not a .pptx file`)
      return { file: basename(path), ...checkDeck(await readPPTX(await readFile(path))) }
    },
  }
}

export { FONT_TIP }
