import type { APIRoute } from 'astro'
import { listStyles } from '@slidelore/engine/core'
import { patterns } from '../lib/library.ts'
import { to } from '../lib/url.ts'

export const GET: APIRoute = ({ site }) => new Response(JSON.stringify({
  name: 'Slidelore', url: new URL(to('/'), site).href, license: 'MIT',
  patterns: patterns.map((p) => ({ id: p.id, name: p.name, intent: p.intent, summary: p.summary, whenToUse: p.whenToUse, fields: p.fields, tags: p.tags, samples: p.samples, url: new URL(to(`/p/${p.id}`), site).href })),
  ...listStyles(),
}, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8' } })
