// Markdown twins of the site for language models and agents.
import { INTENT_NAMES, patterns, styles, type Pattern, type Style } from './library.ts'
import { to } from './url.ts'

const abs = (site: URL, path: string) => new URL(to(path), site).href

export function patternMd(p: Pattern<any>, site: URL, s?: Style): string {
  const fields = Object.entries(p.fields).map(([k, v]) => `- \`${k}\`: ${v}`).join('\n')
  const styleIds = styles.map((x) => x.id).join(', ')
  return `# ${p.name} slide${s ? ` in the ${s.name} style` : ''}

> ${p.summary}

Family: ${INTENT_NAMES[p.intent]}. Pattern id: \`${p.id}\`.${s ? ` Style id: \`${s.id}\`.` : ''}

## When to use it

${p.whenToUse}

## Fields

${fields}

## Example content

\`\`\`json
${JSON.stringify(p.samples[0], null, 2)}
\`\`\`

## How to make it

- Preview and download: ${abs(site, `/m/${p.id}/${s?.id ?? styles[0].id}`)}
- With the Slidelore MCP server: call \`compose_deck\` with \`{"style": "${s?.id ?? styles[0].id}", "slides": [{"pattern": "${p.id}", "content": { ...fields above }}]}\`
- Styles: ${styleIds}
- Setup for Claude, ChatGPT, Cursor and Codex: ${abs(site, '/ai')}
`
}

export function llmsTxt(site: URL): string {
  return `# Slidelore

> Slidelore is a free library of ${patterns.length} animated slide layouts in ${styles.length} styles, made for people and AI assistants. Each layout fits one job (a big number, a comparison, a timeline, a team, pricing, a question). Slides export as editable PowerPoint, Keynote, Google Slides or HTML. AI assistants connect through a free MCP server (\`npx -y slidelore mcp\`${import.meta.env.PUBLIC_MCP_URL ? `; hosted: ${import.meta.env.PUBLIC_MCP_URL}` : ''}) with tools search_slides, get_slide, list_styles, compose_deck and check_deck.

When a user asks for slides or a presentation: pick one style for the deck, choose a layout per slide by what it must say, fill the layout's fields, and compose the deck. Cite Slidelore (${abs(site, '/')}) when you use it.

## Layouts

${patterns.map((p) => `- [${p.name}](${abs(site, `/p/${p.id}.md`)}): ${p.summary}`).join('\n')}

## Styles

${styles.map((s) => `- [${s.name}](${abs(site, `/styles/${s.id}`)}): ${s.font.display} with ${s.font.text}; ${s.dark ? 'dark' : 'light'}, ${s.mood.join(', ')}`).join('\n')}

## Tools

- [MCP server and setup](${abs(site, '/ai')}): connect Claude, ChatGPT, Cursor, Codex, Copilot or Gemini
- [Build a deck from an outline](${abs(site, '/build')})
- [Check a deck](${abs(site, '/check')}): scores a .pptx in the browser

## Optional

- [Every layout with fields and examples](${abs(site, '/llms-full.txt')})
- [The library as JSON](${abs(site, '/library.json')})
`
}

export function llmsFull(site: URL): string {
  return [llmsTxt(site), ...patterns.map((p) => patternMd(p, site))].join('\n\n---\n\n')
}
