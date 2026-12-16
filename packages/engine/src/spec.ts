/** Slide spec v1: every slide is a 1920×1080 canvas of absolutely positioned elements. */

export const W = 1920
export const H = 1080

export type Box = { x: number; y: number; w: number; h: number }

export type Effect = 'fade' | 'rise' | 'wipe'

/** Build animation. Step 0 plays when the slide opens; each later step waits for a click. */
export type Anim = { step: number; effect: Effect; order?: number }

export type TextStyle = {
  font: string
  size: number // px on the 1920 canvas
  weight: number
  color: string
  lineHeight: number // multiple of size
  tracking?: number // px
  align?: 'left' | 'center' | 'right'
  valign?: 'top' | 'middle' | 'bottom'
  italic?: boolean
  upper?: boolean
  /** Shrink down to `min` px to fit the box; `balance` evens out headline lines. */
  fit?: { min: number; balance?: boolean }
  /** Keep line breaks and spaces exactly (code): never re-wrap, only shrink. */
  pre?: boolean
}

type Base = { id: string; role: string; box: Box; anim?: Anim }

export type TextEl = Base & { kind: 'text'; text: string; style: TextStyle; lines?: string[] }
export type Stroke = { color: string; width: number }
/** `opacity` (0–1) applies to the fill, e.g. overlapping circles in a Venn diagram. */
export type RectEl = Base & { kind: 'rect'; fill?: string; stroke?: Stroke; radius?: number; opacity?: number }
export type EllipseEl = Base & { kind: 'ellipse'; fill?: string; stroke?: Stroke; opacity?: number }
export type LineEl = Base & { kind: 'line'; color: string; width: number }

/** Single-series chart; rendered as SVG on the web and as a native, editable chart in PPTX. */
export type ChartEl = Base & {
  kind: 'chart'
  chart: { type: 'bar' | 'line' | 'donut'; labels: string[]; values: number[]; color: string; track: string; ink: string; font: string; size: number; showValues?: boolean; unit?: string }
}

export type Element = TextEl | RectEl | EllipseEl | LineEl | ChartEl

export type Motion = { effect: Effect; duration: number; stagger: number } // ms

export type Spec = { v: 1; bg: string; motion: Motion; elements: Element[]; notes?: string }

export type Style = {
  id: string
  name: string
  dark: boolean
  mood: string[]
  /** accentText, onAccent and a readable muted are derived from the palette (see styles). */
  color: { bg: string; surface: string; ink: string; muted: string; accent: string; line: string; accentText: string; onAccent: string }
  font: {
    display: string
    displayWeight: number
    displayLineHeight: number
    displayTracking: number
    displayUpper: boolean
    text: string
    textWeight: number
  }
  margin: number
  radius: number
  motion: Motion
}

export const INTENTS = ['opener', 'numbers', 'structure', 'people', 'product', 'story', 'teaching', 'work', 'closer'] as const
export type Intent = (typeof INTENTS)[number]

export type Pattern<C> = {
  id: string
  name: string
  intent: Intent
  summary: string
  whenToUse: string
  /** What each content field means, with length limits; shown to people and AI agents. */
  fields: Record<string, string>
  /** Search words people use for this kind of slide. */
  tags: string[]
  /** Field that holds the slide's main line, where a visitor's own words go (null: none). Default "title". */
  headline?: string | null
  samples: C[]
  layout: (content: C, style: Style) => Element[]
}

/** Render a pattern with one of its samples (or given content) in a style. */
export function build<C>(pattern: Pattern<C>, style: Style, content: C = pattern.samples[0]): Spec {
  return { v: 1, bg: style.color.bg, motion: style.motion, elements: pattern.layout(content, style) }
}
