// Checks the built site (apps/web/dist). Run after `npm run build -w apps/web`; skipped when there is no build.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { patterns, SITE, styles } from '@slidelore/engine/core'

const dist = new URL('../dist/', import.meta.url).pathname
const built = existsSync(join(dist, 'index.html'))
const read = (p: string) => readFileSync(join(dist, p), 'utf8')
// The path the site is served under, e.g. /slidelore on GitHub Pages; every internal link must start with it.
const base = new URL(SITE).pathname.replace(/\/$/, '')

function htmlFiles(dir = dist): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? htmlFiles(p) : f.endsWith('.html') ? [p] : []
  })
}

/** Where a site-relative link is served from in the static build (build.format "file"). */
function target(href: string): string {
  const path = decodeURIComponent(href.split(/[?#]/)[0]).slice(base.length) || '/'
  if (path === '/') return join(dist, 'index.html')
  if (/\.[a-z0-9]+$/i.test(path)) return join(dist, path)
  return join(dist, `${path}.html`)
}

describe('built site', { skip: !built && 'run `npm run build -w apps/web` first' }, () => {
  it('has a page, a Markdown twin and a poster for every layout in every look', () => {
    for (const p of patterns) {
      assert.ok(existsSync(join(dist, 'p', `${p.id}.html`)), `/p/${p.id}`)
      for (const s of styles) {
        const page = join('m', p.id, `${s.id}.html`)
        assert.ok(existsSync(join(dist, page)), page)
        assert.ok(existsSync(join(dist, 'm', p.id, `${s.id}.md`)), `${page}.md`)
        assert.ok(existsSync(join(dist, 'media', p.id, `${s.id}.jpg`)), `poster ${p.id}/${s.id}`)
      }
    }
  })

  it('gives slide pages canonical links, a poster preview and valid structured data', () => {
    for (const [file, path] of [['index.html', '/'], ['library.html', '/library'], ['styles.html', '/styles']]) {
      assert.ok(read(file).includes(`<link rel="canonical" href="${new URL(SITE).origin}${base}${path}"`), `canonical of ${file}`)
    }
    const html = read('m/big-number/gallery.html')
    assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+\/m\/big-number\/gallery"/)
    assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+\/media\/big-number\/gallery\.jpg"/)
    const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)
    assert.ok(ld, 'JSON-LD present')
    assert.equal(JSON.parse(ld[1])['@type'], 'CreativeWork')
  })

  it('publishes machine-readable files for AI assistants and crawlers', () => {
    const llms = read('llms.txt')
    for (const p of patterns) assert.ok(llms.includes(`/p/${p.id}.md`), `llms.txt lists ${p.id}`)
    const lib = JSON.parse(read('library.json'))
    assert.equal(lib.patterns.length, patterns.length)
    assert.equal(lib.styles.length, styles.length)
    assert.match(read('robots.txt'), /Sitemap: https:\/\/.+sitemap-index\.xml/)
    assert.ok(existsSync(join(dist, 'sitemap-index.xml')))
    assert.ok(existsSync(join(dist, 'og.png')))
  })

  it('has no broken internal links', () => {
    const broken = new Set<string>()
    for (const file of htmlFiles()) {
      for (const [, href] of read(file.slice(dist.length)).matchAll(/href="(\/[^"]*)"/g)) {
        if (href.startsWith('//') || href.startsWith(`${base}/d/`)) continue // /d/* is rewritten to the deck viewer
        if (!href.startsWith(`${base}/`) || !existsSync(target(href))) broken.add(`${href} (in ${file.slice(dist.length)})`)
      }
    }
    assert.deepEqual([...broken].slice(0, 20), [])
  })
})
