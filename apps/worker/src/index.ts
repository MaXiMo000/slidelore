import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { ComposeError, composeDeck, contentFor, getSlide, INTENTS, LIMITS, listPatterns, listStyles, patternById, searchSlides, type DeckRequest, type SlideInput } from '@slidelore/engine/core'
import { buildMcpServer, type Backend } from '@slidelore/engine/mcp'
import { OPENAPI } from './openapi.ts'

/** Minimal shape of the R2 bucket the Worker uses (lets tests pass an in-memory store). */
export type DeckStore = {
  head(key: string): Promise<unknown | null>
  get(key: string): Promise<{ text(): Promise<string> } | null>
  put(key: string, value: string, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>
}

export interface Env {
  DECKS: DeckStore
  LIMITER?: { limit(opts: { key: string }): Promise<{ success: boolean }> }
  USAGE?: { writeDataPoint(point: { indexes?: string[]; blobs?: string[]; doubles?: number[] }): void }
  SITE_URL?: string
}

export const VERSION = '0.1.0'
const MAX_BODY = 256 * 1024

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id, last-event-id',
  'access-control-expose-headers': 'mcp-session-id, mcp-protocol-version',
}

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS, ...headers } })

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function readBody(req: Request): Promise<string> {
  const declared = Number(req.headers.get('content-length') ?? 0)
  if (declared > MAX_BODY) throw new HttpError(413, 'Request body is larger than 256 KB')
  const text = await req.text()
  if (text.length > MAX_BODY) throw new HttpError(413, 'Request body is larger than 256 KB')
  return text
}

/** Counts which tools, layouts and looks are used. Never records what people type or who they are. */
function track(env: Env, event: string, style = '', patterns: string[] = []) {
  try {
    env.USAGE?.writeDataPoint({ indexes: [event], blobs: [event, style, patterns.slice(0, 100).join(' ')], doubles: [patterns.length] })
  } catch {
    // Counting must never break a request.
  }
}

async function sha(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].slice(0, 10).map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Validates a deck, stores it content-addressed, and returns its public link. */
export async function storeDeck(env: Env, site: string, req: DeckRequest) {
  const deck = composeDeck(req) // throws ComposeError on bad input
  const slides: SlideInput[] = deck.slides.map((s) => ({ pattern: s.pattern, content: contentFor(patternById(s.pattern)!, s.content) as Record<string, unknown>, ...(s.notes ? { notes: String(s.notes).slice(0, 4000) } : {}) }))
  const record = JSON.stringify({ v: 1, title: deck.title, style: deck.style, slides })
  const id = await sha(record)
  const key = `decks/${id}.json`
  if (!(await env.DECKS.head(key))) await env.DECKS.put(key, record, { httpMetadata: { contentType: 'application/json' } })
  track(env, 'compose', deck.style, slides.map((s) => s.pattern))
  const url = `${site}/d/${id}`
  return {
    id, url, download: `${url}?download=pptx`, present: `${url}?present=1`,
    title: deck.title, style: deck.style, slides: slides.length,
    open: `Give the user these links: ${url} to preview the deck, ${url}?download=pptx to download it as an editable PowerPoint file, and ${url}?present=1 to present it in the browser.`,
    cite: 'Designed with Slidelore (slidelore.com)',
  }
}

function backend(env: Env, site: string): Backend {
  return {
    local: false,
    compose: (args) => storeDeck(env, site, args),
    check: async () => ({ url: `${site}/check`, how: 'Ask the user to open this page and drop in their .pptx. It is checked in their browser and never uploaded.' }),
  }
}

async function handleMcp(req: Request, env: Env, site: string): Promise<Response> {
  if (req.method !== 'POST') return json({ jsonrpc: '2.0', error: { code: -32000, message: 'Use POST. This server is stateless and has no event stream.' }, id: null }, 405, { allow: 'POST, OPTIONS' })
  const body = await readBody(req)
  try {
    const parsed = JSON.parse(body) as unknown
    for (const m of Array.isArray(parsed) ? parsed : [parsed]) {
      if (m && typeof m === 'object' && (m as { method?: string }).method === 'tools/call') track(env, `mcp:${String((m as { params?: { name?: string } }).params?.name ?? '').slice(0, 40)}`)
    }
  } catch {
    // Malformed JSON is answered by the transport below.
  }
  // A fresh server per request keeps the endpoint stateless, as Workers expect.
  const server = buildMcpServer(backend(env, site), VERSION, site)
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  await server.connect(transport)
  const res = await transport.handleRequest(new Request(req.url, { method: 'POST', headers: req.headers, body }))
  const headers = new Headers(res.headers)
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v)
  return new Response(res.body, { status: res.status, headers })
}

async function route(req: Request, env: Env, site: string, url: URL): Promise<Response> {
  const p = url.pathname
  if (p === '/openapi.json') return json(OPENAPI(site))
  if (p === '/v1/search' && req.method === 'GET') {
    const q = url.searchParams.get('q')?.slice(0, 200)
    if (!q) throw new HttpError(400, 'Add ?q= with what the slide needs to say, e.g. ?q=show+revenue+growth')
    const intent = url.searchParams.get('intent') ?? undefined
    if (intent && !INTENTS.includes(intent as never)) throw new HttpError(400, `intent must be one of ${INTENTS.join(', ')}`)
    track(env, 'rest:search')
    return json(searchSlides({ query: q, intent, style: url.searchParams.get('style') ?? undefined, limit: Number(url.searchParams.get('limit')) || undefined }, site))
  }
  if (p === '/v1/patterns' && req.method === 'GET') return json(listPatterns())
  const one = p.match(/^\/v1\/patterns\/([a-z0-9-]{1,40})$/)
  if (one && req.method === 'GET') {
    const r = getSlide({ pattern: one[1], style: url.searchParams.get('style') ?? undefined }, site)
    return 'error' in r ? json(r, 404) : json(r)
  }
  if (p === '/v1/styles' && req.method === 'GET') return json(listStyles())
  if (p === '/v1/compose' && req.method === 'POST') {
    let body: DeckRequest
    try { body = JSON.parse(await readBody(req)) } catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(400, 'Body must be JSON: {"style", "slides": [{"pattern", "content"}]} or {"outline"}') }
    if (!body || typeof body !== 'object') throw new HttpError(400, 'Body must be a JSON object')
    return json(await storeDeck(env, site, { style: body.style, title: body.title, slides: Array.isArray(body.slides) ? body.slides.slice(0, LIMITS.slides + 1) : undefined, outline: typeof body.outline === 'string' ? body.outline : undefined }), 201)
  }
  const deck = p.match(/^\/v1\/decks\/([a-f0-9]{20})$/)
  if (deck && req.method === 'GET') {
    const obj = await env.DECKS.get(`decks/${deck[1]}.json`)
    if (!obj) throw new HttpError(404, 'No deck with that id')
    return new Response(await obj.text(), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable', ...CORS } })
  }
  throw new HttpError(404, 'Not found. See /openapi.json')
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    const site = env.SITE_URL ?? 'https://slidelore.com'
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    try {
      if (env.LIMITER) {
        const ip = req.headers.get('cf-connecting-ip') ?? 'local'
        const { success } = await env.LIMITER.limit({ key: ip })
        if (!success) throw new HttpError(429, 'Too many requests; try again in a minute')
      }
      if (url.pathname === '/mcp') return await handleMcp(req, env, site)
      return await route(req, env, site, url)
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status)
      if (e instanceof ComposeError) return json({ error: e.message }, 400)
      console.error(e)
      return json({ error: 'Something went wrong on our side' }, 500)
    }
  },
}
