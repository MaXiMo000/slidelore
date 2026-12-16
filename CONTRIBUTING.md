# Contributing to Slidelore

Thanks for helping. The most useful contributions are new layouts, new looks, and fixes to how existing slides read.

## Set up

```bash
npm install
npm test
```

Node 22.18 or newer runs the TypeScript directly; there is no build step for the engine.

## Add a layout

A layout is one function from content to positioned elements on a 1920×1080 canvas.

1. Add it to the file in `packages/engine/src/patterns` that fits its family (or a new file), using the helpers in `kit.ts`: `header`, `display`, `body`, `prose`, `strong`, `label`, `rect`, `ellipse`, `hline`, `vline`, `chart`, `columns`.
2. Give it three samples in this order: a startup, a classroom and a company. They are shown on the site and used by the tests.
3. Describe every field with its length limit in `fields`, and add the words people would search for in `tags`.
4. Register it in `packages/engine/src/patterns/index.ts` and name it in the layout guide in `plugin/skills/slidelore/SKILL.md`.
5. See it in every look: `node scripts/sheets.ts /tmp/sheets 0 your-layout-id` writes one contact sheet per look.
6. Run `npm test`. The quality gate renders every layout in every look with every sample and fails on text that overflows or overlaps, text below 16 pt in sentences, or colours below WCAG AA contrast.

If the outline builder should pick your layout on its own, teach `packages/engine/src/outline.ts` the shape and add a case to the outline test.

## Add a look

1. Add it to `packages/engine/src/styles/index.ts`. Use open-licence Google Fonts so decks open the same in Google Slides.
2. Add the font as a dev dependency (`@fontsource/<family>`) and run `node scripts/vendor-fonts.ts`.
3. Run `npm test`; accent text and muted colours are adjusted for contrast automatically, but the gate will tell you if a combination still fails.

## Pull requests

- Keep one layout, look or fix per pull request.
- Include a screenshot of the contact sheet for new layouts and looks.
- Run `npx tsc -p .` and `npm test` before opening it.

By contributing you agree that your work is released under the project's licence.
