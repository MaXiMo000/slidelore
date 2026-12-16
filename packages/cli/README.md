# slidelore

Designed, animated, editable slide decks for people and AI assistants. This package is the [Slidelore](https://maximo000.github.io/slidelore) command line and MCP server: search 100 proven slide layouts, compose PowerPoint decks from an outline in 48 looks, and check any `.pptx` for readability problems. Everything runs locally; nothing is uploaded.

<!-- mcp-name: io.github.MaXiMo000/slidelore -->

## Use it from an AI assistant

```bash
claude mcp add slidelore -- npx -y slidelore mcp
```

Other clients (Cursor, VS Code, Codex, Gemini CLI) run the same command: `npx -y slidelore mcp`. Then ask for a presentation and add “use slidelore”. Tools: `search_slides`, `get_slide`, `list_styles`, `compose_deck` (writes a `.pptx`), `check_deck`.

## Use it yourself

```bash
npx slidelore search "show revenue growth"
npx slidelore styles
npx slidelore compose outline.md --style keynote-black --out deck.pptx --html deck.html
npx slidelore check deck.pptx
```

An outline is Markdown: `# Deck title`, then one `## Heading` per slide; Slidelore picks a layout from what each slide contains. Fonts are free Google Fonts (built into Google Slides; install them for PowerPoint or Keynote).

Browse every layout, edit slides live and read the setup for each assistant on [the Slidelore website](https://maximo000.github.io/slidelore). MIT licensed.
