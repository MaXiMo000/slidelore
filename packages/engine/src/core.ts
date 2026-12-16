// Browser-light entry: everything except PPTX writing/reading and Node-only helpers.
export * from './spec.ts'
export { patterns, patternById } from './patterns/index.ts'
export { styles, styleById } from './styles/index.ts'
export { fitSpec, fitText, canvasMeasure, type Measure } from './fit.ts'
export { extFile, fontFaceRules, fontFaces, fontFaceCss, fontSlug } from './fonts.ts'
export { lintSpec, type Issue } from './lint.ts'
export { contrast, readable } from './color.ts'
export { renderHTML, fontsOf, SLIDE_CSS, PREVIEW_STEP_GAP } from './render/html.ts'
export { renderDeckHTML } from './render/deck-html.ts'
export { compose, composeDeck, normalize, contentFor, ComposeError, LIMITS, type SlideInput, type DeckRequest } from './compose.ts'
export { parseOutline, type Outline } from './outline.ts'
export { searchPatterns, searchStyles } from './search.ts'
export { SITE, CITE, TOOL_DOCS, PROMPT_DOCS, momentUrl, posterUrl, searchSlides, getSlide, listStyles, listPatterns } from './agent.ts'

/** The content field a visitor's headline should replace, if any. */
export const headlineOf = (p: { headline?: string | null }) => (p.headline === undefined ? 'title' : p.headline)
