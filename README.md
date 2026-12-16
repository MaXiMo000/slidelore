<p align="center"><img src="docs/demo.gif" alt="One headline typed into four Slidelore layouts at once; each layout refits the words as they are typed" width="760"></p>

<h1 align="center">Slidelore</h1>

<p align="center"><b>100 slide layouts in 64 looks, free for people and AI assistants.</b><br>Type your words, pick a look, and download a deck you can still edit in PowerPoint, Keynote or Google Slides.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/slidelore"><img src="https://img.shields.io/npm/v/slidelore?color=FFB020&label=npm" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FFB020" alt="MIT licence"></a>
  <a href="https://maximo000.github.io/slidelore/ai"><img src="https://img.shields.io/badge/MCP-server-FFB020" alt="MCP server"></a>
</p>

<p align="center"><a href="https://maximo000.github.io/slidelore">Try it live</a> &nbsp;&nbsp; <a href="https://maximo000.github.io/slidelore/ai">Connect your AI assistant</a> &nbsp;&nbsp; <a href="https://maximo000.github.io/slidelore/library">Browse the library</a></p>

Ask any AI assistant for slides and you get the same deck every time: a title and five bullets. Slidelore gives people and assistants a library of slide layouts that each do one job well (a number that should land, a choice to make, a quiz, a status update), fits your words into them with the real fonts, and exports real, editable PowerPoint files.

<p align="center"><img src="docs/gallery.jpg" alt="Twelve Slidelore slides: a big number, a quiz, a growth chart, a SWOT, a quote, a status report, a hub-and-spoke diagram, a waterfall, a dot chart, a done-doing-next board, a decision tree and an org chart, each in a different look" width="900"></p>

## Get started in a minute

- **In the browser:** open [the website](https://maximo000.github.io/slidelore), type a headline, pick a look, download. Or paste an outline into [the deck builder](https://maximo000.github.io/slidelore/build).
- **In Claude Code:** `claude mcp add slidelore -- npx -y slidelore mcp`, then ask for a presentation and add “use slidelore”.
- **In Cursor, VS Code, ChatGPT, Claude and others:** one-click install buttons and setup steps on [the AI page](https://maximo000.github.io/slidelore/ai).
- **From the terminal:** `npx slidelore compose outline.md --style keynote-black`.

## What you get

- **100 layouts in 64 looks (6,400 designs)**, from Art Deco, Victorian and DOS to Bento, Material and Swiss: openers, big numbers, charts and tables, ratings and A/B tests, comparisons, diagrams (SWOT, Venn, iceberg, decision trees, journey maps, org charts), timelines and calendars, quizzes, worked examples and timetables, status reports, OKRs and risks, social posts and chats, pricing and closers. Every layout works in every look, and every text colour passes WCAG AA contrast.
- **Your words, fitted, in any language**: text is measured with the real fonts, shrunk to fit and balanced, so nothing overflows. Chinese, Japanese and Korean wrap between characters, right-to-left scripts read from the right, and extended Latin letters use each look's own fonts.
- **Editable exports**: `.pptx` with real text, shapes, native charts, speaker notes and build animations; a single-file HTML presentation; Google Slides through `.pptx`.
- **Deck builder**: write a Markdown outline (bullets, numbers, tables, checklists, quizzes, grouped sections) and Slidelore picks a layout for each slide from what you wrote.
- **Deck doctor**: drop in any `.pptx` for a score and fixes (tiny text, walls of words, weak contrast, overlaps, font sprawl). It runs in the browser; files are never uploaded.
- **Built for agents**: MCP server, CLI, REST API, `llms.txt`, and a Markdown twin of every page.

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

Cursor, VS Code, Codex, Gemini CLI and others take the same command (`npx -y slidelore mcp`); a hosted server for Claude and ChatGPT on the web is on the way. Then ask for a presentation and add “use slidelore”. Setup for each client: [the AI page](https://maximo000.github.io/slidelore/ai).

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

Text is fitted with the same line-breaking algorithm everywhere, measuring with canvas in the browser and with the font files in Node, so line breaks match. A lint pass checks every layout × look × sample (19,200 slides) for overflow, overlaps, contrast and readable sizes on every test run.

## Project layout

```
packages/engine   Slide spec, layouts, looks, text fitting, HTML and PPTX renderers,
                  outline parser, composer, PPTX reader, deck doctor, search, MCP tools
packages/cli      The `slidelore` npm package: CLI and local (stdio) MCP server
apps/web          Astro site: library, slide pages, builder, doctor, AI docs, llms.txt
apps/worker       Cloudflare Worker: REST API, hosted MCP server, shared deck links (R2)
scripts           Font vendoring, slide posters and social card, QA contact sheets
docs              Images used in this README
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

The site is static. Every push to `main` publishes it to GitHub Pages (`.github/workflows/pages.yml`) and tells IndexNow search engines about the update. The site address lives in one place, `packages/engine/src/site.ts` (override with `SLIDELORE_URL`).

The API, the hosted MCP server and shared deck links run on a Cloudflare Worker with an R2 bucket; both fit the free plans:

1. Create the R2 bucket `slidelore-decks` and the Pages project `slidelore`.
2. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets; pushes to `main` deploy both. The Worker counts which tools, layouts and looks are used (Workers Analytics Engine dataset `slidelore_usage`); it never stores what people type.
3. To serve `/v1` and `/mcp` from the site's domain, enable the routes in `apps/worker/wrangler.toml`, and set `PUBLIC_MCP_URL` so the AI page lists the hosted server.
4. Tag `v*` to publish the CLI to npm (needs the `NPM_TOKEN` secret) and list it in the official MCP Registry (`server.json`, signed in through GitHub). Keep the version in `server.json` and `packages/cli/package.json` in step.

## Contributing

New layouts and looks are the most welcome contributions: each one is a small function, and the test suite checks it in every combination for you. See [CONTRIBUTING.md](CONTRIBUTING.md), or [ask for a layout](https://github.com/MaXiMo000/slidelore/issues/new?template=layout.yml) you wish existed.

If Slidelore made a deck better for you, a star helps other people find it.

## License

Code and layouts: [MIT](LICENSE). Bundled fonts are open-source Google Fonts under the SIL Open Font License; their licences are in `packages/engine/fonts/licenses`.
