#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { listPatterns, listStyles, momentUrl, searchSlides, type SlideInput } from '@slidelore/engine'
import { buildMcpServer } from '@slidelore/engine/mcp'
import { buildDeck, FONT_TIP, localBackend, slug, writeDeck } from './local.ts'

const VERSION = process.env.SLIDELORE_VERSION ?? '0.0.0-dev' // replaced at build time

const HELP = `Slidelore ${VERSION}: great slides for people and AI agents. https://slidelore.com

Usage
  slidelore search <what the slide must say>   Find slide patterns, e.g. "show revenue growth"
  slidelore patterns | styles                   List patterns or styles
  slidelore compose <outline.md|deck.json>      Build an editable, animated .pptx
      --style <id>   --out <file.pptx>   --html <file.html>
  slidelore check <deck.pptx>                   Score a deck and list fixes
  slidelore mcp                                 Run the MCP server on stdio (for Claude Code, Cursor, Codex…)

Options
  --json      Machine-readable output
  --help, --version

Add to Claude Code:  claude mcp add slidelore -- npx -y slidelore mcp`

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    style: { type: 'string' }, out: { type: 'string', short: 'o' }, html: { type: 'string' },
    intent: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' },
  },
})

const print = (data: unknown, text: () => string) => console.log(opt.json ? JSON.stringify(data, null, 2) : text())

async function main() {
  const [cmd, ...rest] = positionals
  if (opt.version) return console.log(VERSION)
  if (!cmd || opt.help || cmd === 'help') return console.log(HELP)

  switch (cmd) {
    case 'search': {
      const query = rest.join(' ')
      if (!query) throw new Error('Tell me what the slide must say, e.g. slidelore search "introduce the team"')
      const r = searchSlides({ query, intent: opt.intent, style: opt.style })
      return print(r, () => r.results.length
        ? r.results.map((x) => `${x.pattern.padEnd(18)} ${x.summary}\n${' '.repeat(19)}${x.previews[0].url}`).join('\n')
        : 'No pattern matched. Try simpler words, or run "slidelore patterns".')
    }
    case 'patterns': {
      const r = listPatterns()
      return print(r, () => r.patterns.map((p) => `${p.pattern.padEnd(18)} ${p.intent.padEnd(10)} ${p.summary}`).join('\n'))
    }
    case 'styles': {
      const r = listStyles()
      return print(r, () => r.styles.map((s) => `${s.id.padEnd(16)} ${s.dark ? 'dark ' : 'light'} ${s.fonts.display} + ${s.fonts.text} · ${s.mood.join(', ')}`).join('\n'))
    }
    case 'compose': {
      const file = rest[0]
      if (!file) throw new Error('Give an outline (.md) or slides (.json): slidelore compose deck.md')
      const text = await readFile(resolve(file), 'utf8')
      const req: { style?: string; title?: string; slides?: SlideInput[]; outline?: string } = extname(file) === '.json' ? JSON.parse(text) : { outline: text }
      const deck = buildDeck({ ...req, style: opt.style ?? req.style })
      const out = resolve(opt.out ?? `${slug(deck.title)}.pptx`)
      const files = await writeDeck(deck, out, opt.html && resolve(opt.html))
      return print({ files, ...deck, specs: undefined }, () => [
        `✓ ${deck.specs.length} slides in "${deck.style}" → ${files.join(', ')}`,
        ...deck.issues.map((i) => `  ! ${i}`),
        `  ${FONT_TIP}`,
        `  Preview the style: ${momentUrl('title', deck.style)}`,
      ].join('\n'))
    }
    case 'check': {
      if (!rest[0]) throw new Error('Give a .pptx file: slidelore check deck.pptx')
      const r = await localBackend().check({ path: rest[0] })
      return print(r, () => {
        const rep = r as unknown as { score: number; grade: string; slides: number; findings: { slide?: number; severity: string; message: string; fix: string }[] }
        const lines = [`${rep.grade}  ${rep.score}/100 · ${rep.slides} slides · ${rep.findings.length} findings`]
        for (const f of rep.findings) lines.push(`  ${f.severity === 'error' ? '✗' : f.severity === 'warning' ? '!' : '·'} ${f.slide ? `Slide ${f.slide}: ` : ''}${f.message}\n      → ${f.fix}`)
        return lines.join('\n')
      })
    }
    case 'mcp': {
      const server = buildMcpServer(localBackend(), VERSION)
      await server.connect(new StdioServerTransport())
      return
    }
    default:
      throw new Error(`Unknown command "${cmd}". Run slidelore --help`)
  }
}

main().catch((e: Error) => {
  console.error(`slidelore: ${e.message}`)
  process.exit(1)
})
