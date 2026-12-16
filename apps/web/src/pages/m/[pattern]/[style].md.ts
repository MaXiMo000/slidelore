import type { APIRoute } from 'astro'
import { patternById, patterns, styleById, styles } from '../../../lib/library.ts'
import { patternMd } from '../../../lib/markdown.ts'

export const getStaticPaths = () => patterns.flatMap((p) => styles.map((s) => ({ params: { pattern: p.id, style: s.id } })))

export const GET: APIRoute = ({ params, site }) =>
  new Response(patternMd(patternById(params.pattern!)!, site!, styleById(params.style!)), { headers: { 'content-type': 'text/markdown; charset=utf-8' } })
