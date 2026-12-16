import type { Style } from './spec.ts'
import { styles } from './styles/index.ts'

export type FontFace = { family: string; weight: number; italic: boolean; file: string }

export const fontSlug = (family: string) => family.toLowerCase().replace(/\s+/g, '-')

const face = (family: string, weight: number, italic = false): FontFace => ({
  family, weight, italic, file: `${fontSlug(family)}-${weight}${italic ? '-italic' : ''}.woff2`,
})

/** Families that lack some of the weights the engine asks for; every other family has them all. */
const LIMITED: Record<string, number[]> = {
  'Instrument Serif': [400], 'DM Serif Display': [400], Anton: [400], 'Young Serif': [400],
  'Abril Fatface': [400], 'Archivo Black': [400], 'Courier Prime': [400, 700],
}

/** The nearest weight a family actually has (ties go to the heavier weight). */
export function weightFor(family: string, weight: number): number {
  const have = LIMITED[family]
  if (!have) return weight
  return have.reduce((a, b) => (Math.abs(b - weight) < Math.abs(a - weight) || (Math.abs(b - weight) === Math.abs(a - weight) && b > a) ? b : a))
}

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
