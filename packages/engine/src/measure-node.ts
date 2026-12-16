import { existsSync } from 'node:fs'
import { openSync, type Font } from 'fontkit'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import type { Measure } from './fit.ts'
import { extFile, fontSlug, weightFor } from './fonts.ts'

export const FONTS_DIR = fileURLToPath(new URL('../fonts', import.meta.url))

/** Node measurer reading the vendored font files, so Node and browsers break lines the same way. */
export function nodeMeasure(dir = FONTS_DIR): Measure {
  const cache = new Map<string, Font | null>()
  const open = (file: string) => {
    if (!cache.has(file)) cache.set(file, existsSync(join(dir, file)) ? (openSync(join(dir, file)) as Font) : null)
    return cache.get(file) ?? null
  }
  const load = (family: string, weight: number, italic: boolean): [Font, Font | null] => {
    const slug = fontSlug(family)
    const w = weightFor(family, weight)
    // Fall back to the upright face, then to 400, if a style is not bundled.
    const file = [`${slug}-${w}${italic ? '-italic' : ''}.woff2`, `${slug}-${w}.woff2`, `${slug}-400.woff2`].find((f) => existsSync(join(dir, f)))
    if (!file) throw new Error(`No font file for ${family} ${weight}`)
    return [open(file)!, open(extFile(file))]
  }
  return (text, f) => {
    const [font, ext] = load(f.font, f.weight, !!f.italic)
    // Lay out runs of characters per font; characters neither file covers (CJK, Devanagari, Arabic...)
    // are set by the reader's system fonts, so use typical advances for them.
    let width = 0
    let run = ''
    let runFont: Font | null = null
    const flush = () => {
      if (run && runFont) width += (runFont.layout(run).advanceWidth / runFont.unitsPerEm) * f.size
      run = ''
    }
    for (const ch of text) {
      const cp = ch.codePointAt(0)!
      const by = font.hasGlyphForCodePoint(cp) ? font : ext?.hasGlyphForCodePoint(cp) ? ext : null
      if (by !== runFont) { flush(); runFont = by }
      if (by) run += ch
      else width += estimate(ch) * f.size
    }
    flush()
    return width
  }
}

const WIDE = /[\u1100-\u115F\u2E80-\u303E\u3041-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/u

/** Typical advance, in ems, of a character the bundled fonts lack. */
function estimate(ch: string): number {
  if (/\p{M}/u.test(ch)) return 0
  if (WIDE.test(ch)) return 1
  return 0.6
}
