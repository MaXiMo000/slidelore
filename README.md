<p align="center"><img src="docs/slidelore.png" alt="Slidelore: every great slide, ready for your words" width="760"></p>

# Slidelore

**A free library of animated slide layouts for people and AI assistants.** Find the slide by what it needs to say, type your words, and download a deck you can still edit in PowerPoint, Keynote or Google Slides. AI assistants use the same library through a free MCP server, so “make me a deck” comes back designed instead of generic.

[slidelore.com](https://slidelore.com) · [Use it from AI](https://slidelore.com/ai) · [npm](https://www.npmjs.com/package/slidelore)

## What you get

- **80 layouts in 32 looks (2,560 designs)**: openers, big numbers, charts and tables, comparisons, diagrams (SWOT, decision trees, journey maps, org charts), timelines, quizzes and lesson slides, status reports, OKRs and risks, pricing and closers. Every layout works in every look, and every text colour passes WCAG AA contrast.
- **Your words, fitted**: text is measured with the real fonts, shrunk to fit and balanced, so nothing overflows.
- **Editable exports**: `.pptx` with real text, shapes, native charts, speaker notes and build animations; a single-file HTML presentation; Google Slides through `.pptx`.
- **Deck builder**: write a Markdown outline (bullets, numbers, tables, checklists, quizzes, grouped sections) and Slidelore picks a layout for each slide from what you wrote.
- **Deck doctor**: drop in any `.pptx` for a score and fixes (tiny text, walls of words, weak contrast, overlaps, font sprawl). It runs in the browser; files are never uploaded.
- **Built for agents**: MCP server (local and hosted), CLI, REST API, `llms.txt`, and a Markdown twin of every page.

## Use it from your AI assistant

Claude Code, as a plugin (MCP server plus a skill that kicks in whenever you ask for slides):

```
/plugin marketplace add MaXiMo000/slidelore
/plugin install slidelore@slidelore
```

or just the MCP server:

```bash
claude mcp add slidelore -- npx -y slidelore mcp
```

Cursor, VS Code, Codex, Gemini CLI and others take the same command (`npx -y slidelore mcp`); Claude and ChatGPT on the web can add the hosted server at `https://slidelore.com/mcp`. Then ask for a presentation and add “use slidelore”. Setup for each client: [slidelore.com/ai](https://slidelore.com/ai).

| Tool | What it does |
|---|---|
| `search_slides` | Finds layouts for what a slide needs to say, with fields, a sample and previews |
| `get_slide` | One layout in full: fields with length limits, examples, when to use it |
| `list_styles` | The looks, with palette, fonts and mood |
| `compose_deck` | Builds the deck: a `.pptx` file locally, or a link to preview and download |
| `check_deck` | Scores a deck and lists fixes |

The server also sends usage instructions to the client and offers four prompts (`pitch_deck`, `lesson_slides`, `team_update`, `improve_deck`). Results come as structured content; the hosted server returns links to preview, download and present each deck.

## Command line

```bash
npx slidelore search "show revenue growth"
npx slidelore compose outline.md --style keynote-black --html deck.html
npx slidelore check deck.pptx
```

An outline is plain Markdown: `# Title`, then one `## Heading` per slide. Bullets that start with numbers become stats or a KPI grid, `label: number` lines become a ranking (or a trend when the labels are dates), dates become a timeline, times become a schedule, `1.` steps become a process, “Question? Answer” bullets become an FAQ, two `### groups` become a side-by-side choice (or pros and cons), a fenced code block becomes a code slide, and a heading ending in `?` becomes a question slide.

## How it works

Every slide is a small JSON spec of positioned elements on a 1920 × 1080 canvas. One engine turns a spec into:

- HTML for the site, with CSS build animations;
- PowerPoint through PptxGenJS, plus PresentationML timing so builds play on click;
- an SVG or native, editable chart.

Text is fitted with the same line-breaking algorithm everywhere, measuring with canvas in the browser and with the font files in Node, so line breaks match. A lint pass checks every layout × look × sample (7,680 slides) for overflow, overlaps, contrast and readable sizes on every test run.

## Project layout

```
packages/engine   Slide spec, layouts, looks, text fitting, HTML and PPTX renderers,
                  outline parser, composer, PPTX reader, deck doctor, search, MCP tools
packages/cli      The `slidelore` npm package: CLI and local (stdio) MCP server
apps/web          Astro site: library, slide pages, builder, doctor, AI docs, llms.txt
apps/worker       Cloudflare Worker: REST API, hosted MCP server, shared deck links (R2)
scripts           Font vendoring, slide posters and social card, QA contact sheets
plugin            Claude Code plugin: bundled MCP server and the slidelore skill
server.json       Entry for the official MCP Registry
```

## Development

Requires Node 22.18 or newer (TypeScript runs directly).

```bash
npm install
npm test                          # engine, CLI and Worker tests
npm run dev -w apps/web           # site on http://localhost:4321
node apps/worker/src/dev.ts       # API and MCP on http://localhost:8787 (the site proxies /v1 and /mcp)
node packages/cli/src/cli.ts --help
node scripts/sheets.ts out/       # contact sheets and lint report for every slide
```

`npm run build -w apps/web` renders slide posters with headless Chrome first (set `CHROME_PATH` if needed). Copy `.env.example` to `.env` to change the site address or API location.

## Deploy

The site is static (Cloudflare Pages); the API and hosted MCP server are a Cloudflare Worker with an R2 bucket for shared decks. Both fit the free plans.

1. Create the R2 bucket `slidelore-decks` and the Pages project `slidelore`.
2. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets; pushes to `main` deploy both. The Worker counts which tools, layouts and looks are used (Workers Analytics Engine dataset `slidelore_usage`); it never stores what people type.
3. To serve `/v1` and `/mcp` from the site's domain, enable the routes in `apps/worker/wrangler.toml`.
4. Tag `v*` to publish the CLI to npm (needs `NPM_TOKEN`).

## Add a layout or a look

Layouts live in `packages/engine/src/patterns` as small functions from content to positioned elements; looks live in `packages/engine/src/styles`. Add one, run `npm test` (the quality gate checks it in every combination), and open a pull request.

## License

Code and layouts: [MIT](LICENSE). Bundled fonts are open-source Google Fonts under the SIL Open Font License; their licences are in `packages/engine/fonts/licenses`.
