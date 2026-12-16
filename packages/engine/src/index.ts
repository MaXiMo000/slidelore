export * from './core.ts'
export { renderPPTX } from './render/pptx.ts'
export { readPPTX, DeckReadError, type Deck, type DeckSlide, type DeckElement, type DeckRun } from './pptx-read.ts'
export { checkDeck, type Report, type Finding, type Severity } from './doctor.ts'
