import { existsSync } from 'node:fs'
import { openSync, type Font } from 'fontkit'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import type { Measure } from './fit.ts'
import { fontSlug, weightFor } from './fonts.ts'

export const FONTS_DIR = fileURLToPath(new URL('../fonts', import.meta.url))

/** Node measurer reading the vendored font files, so Node and browsers break lines the same way. */
export function nodeMeasure(dir = FONTS_DIR): Measure {
  const cache = new Map<string, Font>()
  const load = (family: string, weight: number, italic: boolean) => {
    const slug = fontSlug(family)
    const w = weightFor(family, weight)
    // Fall back to the upright face, then to 400, if a style is not bundled.
    const file = [`${slug}-${w}${italic ? '-italic' : ''}.woff2`, `${slug}-${w}.woff2`, `${slug}-400.woff2`].find((f) => existsSync(join(dir, f)))
    if (!file) throw new Error(`No font file for ${family} ${weight}`)
    let font = cache.get(file)
    if (!font) {
      font = openSync(join(dir, file)) as Font
      cache.set(file, font)
    }
    return font
  }
  return (text, f) => {
    const font = load(f.font, f.weight, !!f.italic)
    return (font.layout(text).advanceWidth / font.unitsPerEm) * f.size
  }
}
