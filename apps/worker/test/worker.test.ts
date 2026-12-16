import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import worker, { type Env } from '../src/index.ts'

function memoryStore() {
  const m = new Map<string, string>()
  return {
    m,
    head: async (k: string) => (m.has(k) ? {} : null),
    get: async (k: string) => (m.has(k) ? { text: async () => m.get(k)! } : null),
    put: async (k: string, v: string) => { m.set(k, v) },
  }
}
const env = (extra: Partial<Env> = {}): Env => ({ DECKS: memoryStore(), SITE_URL: 'https://slidelore.test', ...extra })
const call = (e: Env, path: string, init?: RequestInit) => worker.fetch(new Request(`https://api.test${path}`, init), e)
const post = (e: Env, path: string, body: unknown) => call(e, path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) })

describe('REST API', () => {
  it('searches layouts by plain words', async () => {
    const r = await call(env(), '/v1/search?q=introduce%20the%20team')
    assert.equal(r.status, 200)
    assert.equal(r.headers.get('access-control-allow-origin'), '*')
    const body = await r.json() as any
    assert.equal(body.results[0].pattern, 'team')
    assert.match(body.results[0].previews[0].url, /^https:\/\/slidelore\.test\/m\/team\//)
  })

  it('explains what is missing instead of failing silently', async () => {
    const r = await call(env(), '/v1/search')
    assert.equal(r.status, 400)
    assert.match(((await r.json()) as any).error, /\?q=/)
    assert.equal((await call(env(), '/v1/patterns/nope')).status, 404)
    assert.equal((await call(env(), '/nope')).status, 404)
  })

  it('stores a deck once, content-addressed, and serves it back normalised', async () => {
    const e = env()
    const body = { style: 'gallery', title: 'Pitch', slides: [{ pattern: 'big-number', content: { number: '3.4×', label: 'growth', extra: 'dropped' } }] }
    const a = await post(e, '/v1/compose', body)
    assert.equal(a.status, 201)
    const made = await a.json() as any
    assert.match(made.id, /^[a-f0-9]{20}$/)
    assert.equal(made.url, `https://slidelore.test/d/${made.id}`)
    const b = await (await post(e, '/v1/compose', body)).json() as any
    assert.equal(b.id, made.id)
    const stored = await (await call(e, `/v1/decks/${made.id}`)).json() as any
    assert.equal(stored.style, 'gallery')
    assert.deepEqual(Object.keys(stored.slides[0].content), ['kicker', 'number', 'label', 'context'])
  })

  it('builds from an outline too', async () => {
    const r = await post(env(), '/v1/compose', { outline: '# Hello\n## Traction\n- 412 teams\n- 131% retention\n- 2% churn' })
    assert.equal(((await r.json()) as any).slides, 2)
  })

  it('rejects bad input with clear 4xx errors', async () => {
    assert.equal((await post(env(), '/v1/compose', { style: 'nope', slides: [{ pattern: 'title' }] })).status, 400)
    assert.equal((await post(env(), '/v1/compose', '{not json')).status, 400)
    assert.equal((await post(env(), '/v1/compose', { style: 'gallery', slides: [] })).status, 400)
    assert.equal((await post(env(), '/v1/compose', 'x'.repeat(300_000))).status, 413)
  })

  it('rate limits and answers CORS preflight', async () => {
    const limited = env({ LIMITER: { limit: async () => ({ success: false }) } })
    assert.equal((await call(limited, '/v1/styles')).status, 429)
    const pre = await call(env(), '/mcp', { method: 'OPTIONS' })
    assert.equal(pre.status, 204)
    assert.match(pre.headers.get('access-control-allow-headers')!, /mcp-protocol-version/)
  })
})

describe('remote MCP server', () => {
  it('serves the five tools to a real MCP client and composes decks as links', async () => {
    const points: { indexes?: string[]; blobs?: string[] }[] = []
    const e = env({ USAGE: { writeDataPoint: (p) => { points.push(p) } } })
    const client = new Client({ name: 'test', version: '1.0.0' })
    const transport = new StreamableHTTPClientTransport(new URL('https://api.test/mcp'), { fetch: (url, init) => worker.fetch(new Request(url, init), e) })
    await client.connect(transport)
    const { tools } = await client.listTools()
    assert.deepEqual(tools.map((t) => t.name).sort(), ['check_deck', 'compose_deck', 'get_slide', 'list_styles', 'search_slides'])
    const compose = tools.find((t) => t.name === 'compose_deck')!
    assert.ok(!('output' in (compose.inputSchema.properties ?? {})), 'remote compose has no file path')
    const r: any = await client.callTool({ name: 'compose_deck', arguments: { style: 'riso', slides: [{ pattern: 'title' }, { pattern: 'quote' }] } })
    const out = JSON.parse(r.content[0].text)
    assert.match(out.url, /^https:\/\/slidelore\.test\/d\/[a-f0-9]{20}$/)
    assert.equal(out.download, `${out.url}?download=pptx`)
    assert.deepEqual(r.structuredContent, out)
    assert.ok(client.getInstructions()?.includes('compose_deck'))
    const { prompts } = await client.listPrompts()
    assert.deepEqual(prompts.map((p) => p.name).sort(), ['improve_deck', 'lesson_slides', 'pitch_deck', 'team_update'])
    const pitch = await client.getPrompt({ name: 'pitch_deck', arguments: { about: 'a meal planner' } })
    assert.match((pitch.messages[0].content as { text: string }).text, /a meal planner/)
    assert.deepEqual(points.map((p) => p.indexes?.[0]), ['mcp:compose_deck', 'compose'])
    assert.equal(points[1].blobs?.[2], 'title quote')
    const check: any = await client.callTool({ name: 'check_deck', arguments: {} })
    assert.match(JSON.parse(check.content[0].text).url, /\/check$/)
    await client.close()
  })

  it('refuses GET on the MCP endpoint', async () => {
    assert.equal((await call(env(), '/mcp')).status, 405)
  })
})
