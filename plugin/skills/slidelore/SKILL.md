---
name: slidelore
description: Use whenever the user asks for slides, a slide deck, a presentation, a pitch deck, a keynote, a talk, lesson slides, a quarterly review deck, or to improve or check a .pptx file. Builds designed, animated, editable PowerPoint decks with the Slidelore MCP tools instead of plain bullet slides.
---

# Making presentations with Slidelore

Slidelore turns what each slide must say into a proven, designed layout and writes an editable `.pptx`.

## Workflow

1. **Understand the deck.** Who is the audience, what should they do or believe afterwards, and roughly how many slides? Ask one short question only if the request leaves this unclear.
2. **Outline first.** One idea per slide. Write the line each slide must land before choosing any layout.
3. **Pick one look for the whole deck** with `list_styles`, matching the mood (formal, playful, technical, warm) and light or dark.
4. **Choose a layout per slide** with `search_slides`, describing the job in plain words ("show revenue growth", "compare two plans", "introduce the team"). Prefer variety: do not use the same layout on consecutive slides unless it is a sequence.
5. **Fill the fields** from the layout's `fields`, staying inside the stated word limits. Short, concrete text beats full sentences. Numbers go in number fields with their unit ("3.4×", "71%", "$4.1M").
6. **Compose** with `compose_deck` (one style, slides as `[{pattern, content}]`, speaker notes in `notes` when the spoken version needs more than the slide shows).
7. **Check** the result with `check_deck` when a file path is available, and fix anything it flags.
8. **Hand over** the file path or link, the look you chose, and one line on fonts: they are free Google Fonts, built into Google Slides; install them for PowerPoint or Keynote.

## Layout guide

- Openers: `title`, `agenda`, `section-break`, `schedule`
- Numbers: `big-number` (one hero metric, use once or twice per deck), `stat-trio`, `kpi-grid`, `before-after`, `growth-chart`, `line-trend`, `ranking`, `funnel`, `donut-share`
- Structure: `three-pillars`, `two-options`, `pros-cons`, `grid-2x2`, `process-steps`, `cycle`, `timeline`, `roadmap`, `matrix`, `pyramid`, `venn`
- People: `quote`, `testimonial-trio`, `team`
- Product: `feature-hero`, `comparison-table`, `pricing`, `code-snippet`
- Story: `problem`, `market-size`, `the-ask`
- Teaching: `key-idea`, `definition`, `question`, `faq`, `recap`
- Closers: `call-to-action`, `thank-you`

A pitch usually runs: title → problem → feature-hero or key-idea → process-steps → growth-chart or kpi-grid → market-size → comparison-table → testimonial-trio or team → the-ask → thank-you. A lesson: title → question → definition → process-steps or cycle → key-idea → faq → recap.
