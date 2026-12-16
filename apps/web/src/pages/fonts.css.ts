import type { APIRoute } from 'astro'
import { fontFaceCss } from '@slidelore/engine/core'
import { to } from '../lib/url.ts'

// Every look's @font-face rules in one cached file, instead of inline on every page.
export const GET: APIRoute = () => new Response(fontFaceCss(to('/fonts')), { headers: { 'content-type': 'text/css; charset=utf-8' } })
