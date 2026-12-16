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
}

type Base = { id: string; role: string; box: Box; anim?: Anim }

export type TextEl = Base & { kind: 'text'; text: string; style: TextStyle }
export type RectEl = Base & { kind: 'rect'; fill: string; radius?: number }
export type LineEl = Base & { kind: 'line'; color: string; width: number }

export type Element = TextEl | RectEl | LineEl

export type Motion = { effect: Effect; duration: number; stagger: number } // ms

export type Spec = { v: 1; bg: string; motion: Motion; elements: Element[]; notes?: string }

export type Style = {
  id: string
  name: string
  dark: boolean
  mood: string[]
  color: { bg: string; surface: string; ink: string; muted: string; accent: string; line: string }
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

export type Pattern<C> = {
  id: string
  name: string
  intent: string
  summary: string
  whenToUse: string
  samples: C[]
  layout: (content: C, style: Style) => Element[]
}

/** Render a pattern with one of its samples (or given content) in a style. */
export function build<C>(pattern: Pattern<C>, style: Style, content: C = pattern.samples[0]): Spec {
  return { v: 1, bg: style.color.bg, motion: style.motion, elements: pattern.layout(content, style) }
}
