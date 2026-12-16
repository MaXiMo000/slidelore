import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, it } from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const cli = new URL('../src/cli.ts', import.meta.url).pathname
const text = (r: any) => JSON.parse(r.content[0].text)

describe('local MCP server (stdio)', () => {
  let client: Client
  let dir: string
  before(async () => {
    dir = await mkdtemp(join(tmpdir(), 'slidelore-'))
    client = new Client({ name: 'test', version: '1.0.0' })
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [cli, 'mcp'], cwd: dir }))
  })
  after(async () => {
    await client.close()
    await rm(dir, { recursive: true, force: true })
  })

  it('lists the five tools with annotations', async () => {
    const { tools } = await client.listTools()
    assert.deepEqual(tools.map((t) => t.name).sort(), ['check_deck', 'compose_deck', 'get_slide', 'list_styles', 'search_slides'])
    assert.equal(tools.find((t) => t.name === 'search_slides')!.annotations?.readOnlyHint, true)
  })

  it('searches, composes a deck to disk and checks it', async () => {
    const found = text(await client.callTool({ name: 'search_slides', arguments: { query: 'introduce the team' } }))
    assert.equal(found.results[0].pattern, 'team')
    const made = text(await client.callTool({ name: 'compose_deck', arguments: { style: 'gallery', title: 'Test deck', slides: [{ pattern: 'title', content: { kicker: 'Hello', title: 'A test deck', subtitle: 'Made by a test' } }, { pattern: 'team' }] } }))
    assert.equal(made.slides, 2)
    assert.ok(made.path.endsWith('test-deck.pptx'))
    const report = text(await client.callTool({ name: 'check_deck', arguments: { path: made.path } }))
    assert.equal(report.slides, 2)
    assert.ok(report.score >= 90)
  })

  it('returns a tool error instead of crashing on bad input', async () => {
    const r: any = await client.callTool({ name: 'compose_deck', arguments: { style: 'nope', slides: [{ pattern: 'title' }] } })
    assert.equal(r.isError, true)
    assert.match(text(r).error, /Unknown style/)
  })
})
