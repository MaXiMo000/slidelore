// Bundles the CLI and engine into one dependency-free file for npm, plus the slide fonts.
import { cpSync, readFileSync, rmSync } from 'node:fs'
import { build } from 'rolldown'

const here = new URL('.', import.meta.url).pathname
const { version } = JSON.parse(readFileSync(`${here}package.json`, 'utf8'))
rmSync(`${here}dist`, { recursive: true, force: true })
await build({
  input: `${here}src/cli.ts`,
  platform: 'node',
  transform: { define: { 'process.env.SLIDELORE_VERSION': JSON.stringify(version) } },
  output: { file: `${here}dist/cli.js`, format: 'esm', minify: true }, // the entry's own #! line is kept
})
cpSync(`${here}../engine/fonts`, `${here}fonts`, { recursive: true })
console.log(`built slidelore ${version}`)
