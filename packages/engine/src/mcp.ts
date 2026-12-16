import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { getSlide, INSTRUCTIONS, listStyles, searchSlides, SITE, TOOL_DOCS } from './agent.ts'
import { LIMITS, type SlideInput } from './compose.ts'
import { INTENTS } from './spec.ts'

export type ComposeArgs = { style: string; title?: string; slides?: SlideInput[]; outline?: string; output?: string }
export type CheckArgs = { path?: string }

/** Where decks are built and checked: on disk for the local server, as links for the hosted one. */
export type Backend = {
  local: boolean
  compose(args: ComposeArgs): Promise<Record<string, unknown>>
  check(args: CheckArgs): Promise<Record<string, unknown>>
}

// Structured content lets clients render results; the text copy keeps older clients working.
const json = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }], structuredContent: data as Record<string, unknown> })
const safe = async (fn: () => unknown) => {
  try { return json(await fn()) } catch (e) { return { ...json({ error: (e as Error).message }), isError: true } }
}

const slideSchema = z.object({
  pattern: z.string().max(40).describe('Pattern id from search_slides, e.g. "big-number"'),
  content: z.record(z.string(), z.unknown()).optional().describe('Fields for that pattern (see its "fields"); omit to use the sample'),
  notes: z.string().max(4000).optional().describe('Speaker notes'),
})

/** One MCP server definition for both transports, so every client sees the same tools. */
export function buildMcpServer(backend: Backend, version: string, site = SITE): McpServer {
  const server = new McpServer({ name: 'slidelore', title: 'Slidelore', version, websiteUrl: site } as { name: string; version: string }, { instructions: INSTRUCTIONS })

  server.registerTool('search_slides', {
    title: 'Search slide patterns',
    description: TOOL_DOCS.search_slides,
    inputSchema: {
      query: z.string().min(1).max(200).describe('What the slide must say or do, in plain words'),
      intent: z.enum(INTENTS).optional().describe('Narrow to one family'),
      style: z.string().max(40).optional().describe('Style id to preview in'),
      limit: z.number().int().min(1).max(20).optional(),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, (args) => safe(() => searchSlides(args, site)))

  server.registerTool('get_slide', {
    title: 'Get a slide pattern',
    description: TOOL_DOCS.get_slide,
    inputSchema: { pattern: z.string().max(40), style: z.string().max(40).optional() },
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, (args) => safe(() => getSlide(args, site)))

  server.registerTool('list_styles', {
    title: 'List deck styles',
    description: TOOL_DOCS.list_styles,
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, () => safe(() => listStyles()))

  server.registerTool('compose_deck', {
    title: 'Compose a deck',
    description: TOOL_DOCS.compose_deck + (backend.local ? ' Writes a .pptx file and returns its path.' : ' Returns a link where the deck can be previewed and downloaded as .pptx.'),
    inputSchema: {
      style: z.string().max(40).describe('Style id from list_styles'),
      title: z.string().max(120).optional(),
      slides: z.array(slideSchema).max(LIMITS.slides).optional(),
      outline: z.string().max(50_000).optional().describe('Markdown outline instead of slides: "# Title", "## Slide", bullets'),
      ...(backend.local ? { output: z.string().max(400).optional().describe('Where to write the .pptx (default: ./<title>.pptx)') } : {}),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: !backend.local, openWorldHint: false },
  }, (args) => safe(() => backend.compose(args as ComposeArgs)))

  server.registerTool('check_deck', {
    title: 'Check a deck',
    description: TOOL_DOCS.check_deck + (backend.local ? ' Give the path to a .pptx file.' : ' Returns the link to the in-browser checker; files never leave the user\'s device.'),
    inputSchema: backend.local ? { path: z.string().max(400).describe('Path to a .pptx file') } : {},
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, (args: Record<string, unknown>) => safe(() => backend.check(args as CheckArgs)))

  registerPrompts(server, backend.local)
  return server
}

const ask = (text: string) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] })
const opt = (s?: string) => (s && s.trim() ? s.trim() : '')

/** Ready-made requests that show up as slash commands in MCP clients. */
function registerPrompts(server: McpServer, local: boolean) {
  server.registerPrompt('pitch_deck', {
    title: 'Pitch deck',
    description: 'A designed investor or sales pitch from a short description of the company.',
    argsSchema: { about: z.string().describe('What the company or product does'), audience: z.string().optional().describe('Who will watch it, e.g. "seed investors"') },
  }, ({ about, audience }) => ask(`Use Slidelore to make a 10-slide pitch deck about: ${about}.${opt(audience) ? ` The audience is ${opt(audience)}.` : ''} Run: title → problem → solution → process-steps → growth-chart or kpi-grid → market-size → case-study or testimonial-trio → team → the-ask → contact. Pick one look with list_styles, fill each layout's fields within its word limits, add speaker notes, then compose_deck.`))

  server.registerPrompt('lesson_slides', {
    title: 'Lesson slides',
    description: 'Lesson slides with objectives, key words, an activity and a quiz.',
    argsSchema: { topic: z.string().describe('What the lesson teaches'), level: z.string().optional().describe('Who it is for, e.g. "Year 6" or "first-year students"') },
  }, ({ topic, level }) => ask(`Use Slidelore to make lesson slides about ${topic}${opt(level) ? ` for ${opt(level)}` : ''}. Run: title → objectives → question → glossary → process-steps or cycle → activity → quiz → recap. Choose a friendly, readable look (for example playground, notebook, chalkboard or hyperlegible), keep every slide short, then compose_deck.`))

  server.registerPrompt('team_update', {
    title: 'Team update',
    description: 'A status update with health, numbers, progress, risks and next steps.',
    argsSchema: { team: z.string().describe('The team or project'), period: z.string().optional().describe('The period, e.g. "this week" or "Q3"'), notes: z.string().optional().describe('Raw notes to turn into slides') },
  }, ({ team, period, notes }) => ask(`Use Slidelore to make a short update deck for ${team}${opt(period) ? ` covering ${opt(period)}` : ''}. Run: title → status-report → kpi-grid → kanban → risks → decision → next-steps; skip any slide the facts do not support.${opt(notes) ? `\n\nNotes:\n${opt(notes)}` : ''} Pick a calm, formal look such as boardroom, slate or swiss-paper, then compose_deck.`))

  server.registerPrompt('improve_deck', {
    title: 'Improve a deck',
    description: 'Check an existing presentation and rebuild its weakest slides.',
    argsSchema: local ? { path: z.string().describe('Path to the .pptx file') } : {},
  }, (args: { path?: string }) => ask(local
    ? `Run check_deck on ${args.path}. Summarise the score and the three most important fixes, then rebuild the weakest slides with matching Slidelore layouts via search_slides and compose_deck, keeping the original message of each slide.`
    : 'Call check_deck and give me the link to check my presentation in the browser. Then help me rebuild the weakest slides with matching Slidelore layouts via search_slides and compose_deck.'))
}
