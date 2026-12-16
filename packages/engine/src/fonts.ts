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
  'Abril Fatface': [400], 'Archivo Black': [400], 'Courier Prime': [400, 700], Limelight: [400], Bungee: [400],
  VT323: [400], 'Bebas Neue': [400], Righteous: [400], Rye: [400], Gloock: [400], 'DM Serif Text': [400], 'Poiret One': [400],
  'Space Mono': [400, 700],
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

// unicode-range of each bundled subset; browsers fetch the extended file only when a slide uses those letters.
const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'

/** The extended-Latin companion of a bundled font file (Polish, Czech, Turkish, Romanian letters...). */
export const extFile = (file: string) => file.replace(/\.woff2$/, '-ext.woff2')

/** @font-face rules for faces, each covering Latin and extended Latin; `src` turns a file name into a URL. */
export function fontFaceRules(faces: FontFace[], src: (file: string) => string): string {
  return faces
    .flatMap((f) => ([[f.file, LATIN], [extFile(f.file), LATIN_EXT]] as const).map(([file, range]) =>
      `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:${f.italic ? 'italic' : 'normal'};font-display:swap;src:url(${src(file)}) format('woff2');unicode-range:${range}}`))
    .join('\n')
}

/** CSS @font-face rules for self-hosted fonts under `baseUrl`. */
export function fontFaceCss(baseUrl: string, list: Style[] = styles): string {
  return fontFaceRules(fontFaces(list), (file) => `${baseUrl}/${file}`)
}
