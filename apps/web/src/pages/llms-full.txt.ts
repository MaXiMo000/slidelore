import type { APIRoute } from 'astro'
import { llmsFull } from '../lib/markdown.ts'
export const GET: APIRoute = ({ site }) => new Response(llmsFull(site!), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
