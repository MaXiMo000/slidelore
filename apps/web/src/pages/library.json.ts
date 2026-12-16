import type { APIRoute } from 'astro'
import { listStyles } from '@slidelore/engine/core'
import { patterns } from '../lib/library.ts'

export const GET: APIRoute = ({ site }) => new Response(JSON.stringify({
  name: 'Slidelore', url: site!.href, license: 'Layouts: CC BY 4.0. Engine: MIT.',
  patterns: patterns.map((p) => ({ id: p.id, name: p.name, intent: p.intent, summary: p.summary, whenToUse: p.whenToUse, fields: p.fields, tags: p.tags, samples: p.samples, url: new URL(`/p/${p.id}`, site).href })),
  ...listStyles(),
}, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8' } })
