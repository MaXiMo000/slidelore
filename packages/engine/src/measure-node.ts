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
    const file = `${fontSlug(family)}-${weightFor(family, weight)}${italic ? '-italic' : ''}.woff2`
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
