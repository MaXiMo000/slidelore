// Tells IndexNow search engines (Bing and others) about the site's main pages after a deploy.
// Usage: node scripts/indexnow.ts   (reads the live sitemap of SLIDELORE_URL)
import { SITE } from '../packages/engine/src/site.ts'

// Public by design: the same key is served as <site>/<key>.txt to prove ownership.
const KEY = '4c20a5fefe05bc7aa602d08444321568'

const site = new URL(SITE)
const sitemap = await (await fetch(`${SITE}/sitemap-0.xml`)).text()
// Slide pages (/m/...) are found through the sitemap; ping only the pages that change with each release.
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !u.includes('/m/'))
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: site.host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
})
console.log(`IndexNow: ${res.status} for ${urls.length} pages`)
if (!res.ok && res.status !== 202) process.exitCode = 1
