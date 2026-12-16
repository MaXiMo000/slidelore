// Copies the latin woff2 files the styles use (and each family's OFL licence) from
// @fontsource into packages/engine/fonts, so the engine ships only what it needs.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { extFile, fontFaces, fontSlug } from '../packages/engine/src/fonts.ts'

const root = new URL('..', import.meta.url).pathname
const dest = join(root, 'packages/engine/fonts')
rmSync(dest, { recursive: true, force: true })
mkdirSync(join(dest, 'licenses'), { recursive: true })

const families = new Set<string>()
for (const f of fontFaces()) {
  const slug = fontSlug(f.family)
  const from = (subset: string) => join(root, 'node_modules/@fontsource', slug, 'files', `${slug}-${subset}-${f.weight}-${f.italic ? 'italic' : 'normal'}.woff2`)
  copyFileSync(from('latin'), join(dest, f.file))
  copyFileSync(from('latin-ext'), join(dest, extFile(f.file)))
  families.add(slug)
}
for (const slug of families) copyFileSync(join(root, 'node_modules/@fontsource', slug, 'LICENSE'), join(dest, 'licenses', `${slug}.txt`))
console.log(`vendored ${fontFaces().length} faces from ${families.size} families`)
