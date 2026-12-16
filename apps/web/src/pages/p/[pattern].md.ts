import type { APIRoute } from 'astro'
import { patternById, patterns } from '../../lib/library.ts'
import { patternMd } from '../../lib/markdown.ts'

export const getStaticPaths = () => patterns.map((p) => ({ params: { pattern: p.id } }))

export const GET: APIRoute = ({ params, site }) =>
  new Response(patternMd(patternById(params.pattern!)!, site!), { headers: { 'content-type': 'text/markdown; charset=utf-8' } })
