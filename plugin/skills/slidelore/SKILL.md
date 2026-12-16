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

- Openers: `title`, `agenda`, `objectives`, `you-are-here` (progress through the talk), `section-break`, `schedule`, `countdown`, `break`
- Numbers: `big-number` (one hero metric, use once or twice per deck), `stat-trio`, `kpi-grid`, `before-after`, `growth-chart`, `line-trend`, `ranking`, `funnel`, `donut-share`, `data-table` (any small table), `waterfall` (what moved a total), `stacked-bars`, `progress-goal`, `dot-share` ("1 in 4"), `equation` (price × customers = revenue), `rating` (average and spread), `trend-tiles` (numbers with sparklines), `ab-test`
- Structure: `three-pillars`, `two-options`, `pros-cons`, `grid-2x2`, `process-steps`, `cycle`, `timeline`, `roadmap`, `matrix`, `pyramid`, `venn`, `swot`, `hub-spoke`, `cause-effect`, `decision-tree`, `journey`, `venn-3`, `spectrum`, `iceberg`, `stairs` (maturity levels), `top-list` (numbered tips), `from-to` (old way to new way)
- People: `quote`, `testimonial-trio`, `team`, `about-me` (speaker intro), `spotlight` (shout-out), `org-chart`, `logo-wall` (customers, sponsors), `social-post`, `chat` (conversation bubbles), `speakers` (event lineup)
- Product: `feature-hero`, `feature-grid`, `comparison-table`, `pricing`, `code-snippet`, `changelog`, `tech-stack`, `persona`
- Story: `problem`, `solution`, `market-size`, `case-study`, `themes` (feedback themes), `milestone` (celebration), `the-ask`
- Teaching: `key-idea`, `definition`, `glossary`, `question`, `quiz` (answer revealed on click), `faq`, `recap`, `activity`, `worked-example` (step-by-step solution), `myth-fact`, `instructions`, `do-dont`, `timetable`, `exit-ticket`
- Work updates: `status-report` (on track / at risk / off track), `okrs`, `kanban` (done, doing, next), `risks`, `decision` (recommendation first), `gantt`, `checklist`, `next-steps` (owners and dates), `calendar` (month with key dates), `open-roles` (hiring)
- Closers: `contact`, `call-to-action`, `thank-you`

A pitch usually runs: title → problem → solution → process-steps → growth-chart or kpi-grid → market-size → case-study or testimonial-trio → team → the-ask → contact. A lesson: title → objectives → question → glossary → process-steps or cycle → activity → quiz → recap. A team update: title → status-report → kpi-grid → kanban → risks → decision → next-steps.
