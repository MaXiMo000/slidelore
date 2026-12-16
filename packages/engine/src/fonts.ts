import type { Style } from './spec.ts'
import { styles } from './styles/index.ts'

export type FontFace = { family: string; weight: number; italic: boolean; file: string }

export const fontSlug = (family: string) => family.toLowerCase().replace(/\s+/g, '-')

const face = (family: string, weight: number, italic = false): FontFace => ({
  family, weight, italic, file: `${fontSlug(family)}-${weight}${italic ? '-italic' : ''}.woff2`,
})

/** Weights each family offers among the ones the engine asks for (some display faces ship one weight). */
const ONLY_400 = new Set(['Instrument Serif', 'DM Serif Display', 'Anton', 'Young Serif'])

/** The nearest weight a family actually has (single-weight faces render every weight as 400). */
export const weightFor = (family: string, weight: number) => (ONLY_400.has(family) ? 400 : weight)

/** Every font face the styles use: display weight, plus 400 and 600 of the text face. */
export function fontFaces(list: Style[] = styles): FontFace[] {
  const seen = new Map<string, FontFace>()
  const add = (f: FontFace) => seen.set(f.file, f)
  for (const s of list) {
    add(face(s.font.display, weightFor(s.font.display, s.font.displayWeight)))
    add(face(s.font.display, weightFor(s.font.display, 400)))
    for (const w of [400, 600]) add(face(s.font.text, weightFor(s.font.text, w)))
  }
  return [...seen.values()]
}

/** CSS @font-face rules for self-hosted fonts under `baseUrl`. */
export function fontFaceCss(baseUrl: string, list: Style[] = styles): string {
  return fontFaces(list)
    .map((f) => `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:${f.italic ? 'italic' : 'normal'};font-display:swap;src:url(${baseUrl}/${f.file}) format('woff2')}`)
    .join('\n')
}
