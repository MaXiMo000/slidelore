// Browser entry for the deck doctor: read a .pptx and score it.
export { readPPTX, DeckReadError, type Deck, type DeckSlide, type DeckElement, type DeckRun } from './pptx-read.ts'
export { checkDeck, type Report, type Finding, type Severity } from './doctor.ts'
