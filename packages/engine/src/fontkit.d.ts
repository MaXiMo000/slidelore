// Minimal types for the part of fontkit the engine uses.
declare module 'fontkit' {
  export interface Font {
    unitsPerEm: number
    layout(text: string): { advanceWidth: number }
    hasGlyphForCodePoint(codePoint: number): boolean
  }
  export function openSync(path: string): Font
}
