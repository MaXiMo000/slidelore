// Copies the engine's vendored slide fonts into the site's public folder.
import { cpSync, mkdirSync } from 'node:fs'
const root = new URL('..', import.meta.url).pathname
mkdirSync(`${root}apps/web/public/fonts`, { recursive: true })
cpSync(`${root}packages/engine/fonts`, `${root}apps/web/public/fonts`, { recursive: true })
