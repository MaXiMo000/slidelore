// Browser runtime shared by every interactive page: loads slide fonts, fits and renders slides.
import { build, canvasMeasure, composeDeck, fitSpec, fontFaces, patternById, renderHTML, styleById, type DeckRequest, type Measure, type Spec } from '@slidelore/engine/core'

let measure: Measure | undefined
const loaded = new Set<string>()

/** Waits for the fonts of the given styles so text is measured with the real faces. */
export async function ready(styleIds: string[]): Promise<void> {
  const list = styleIds.map((id) => styleById(id)).filter((s) => !!s)
  await Promise.all(fontFaces(list).filter((f) => !loaded.has(f.file)).map(async (f) => {
    await document.fonts.load(`${f.italic ? 'italic ' : ''}${f.weight} 100px '${f.family}'`)
    loaded.add(f.file)
  }))
  measure ??= canvasMeasure()
}

export function specFor(patternId: string, styleId: string, content?: unknown): Spec {
  const p = patternById(patternId)!
  return fitSpec(build(p, styleById(styleId)!, content ?? p.samples[0]), measure!).spec
}

/** Composes and fits a whole deck (call ready() for its style first). */
export const deck = (req: DeckRequest) => composeDeck(req, measure!)

/** Renders a slide into a .screen element; `play` runs its build animation once. */
export function show(screen: HTMLElement, spec: Spec, play = false): void {
  screen.innerHTML = renderHTML(spec, { play })
}

/** Replays a slide's build animation. */
export function replay(screen: HTMLElement): void {
  const slide = screen.querySelector('.sl-slide')
  if (!slide) return
  slide.classList.remove('sl-play')
  void (slide as HTMLElement).offsetWidth
  slide.classList.add('sl-play')
}

/** Keeps every .screen scaled to its width (slides are authored at 1920 px). */
const scaler = new ResizeObserver((entries) => {
  for (const e of entries) (e.target as HTMLElement).style.setProperty('--k', String(e.contentRect.width / 1920))
})
export function scale(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-screen]').forEach((el) => scaler.observe(el))
}

/** Plays a mount's build when it is hovered or focused, once per visit. */
export function playOnHover(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-mount]').forEach((m) => {
    const screen = m.querySelector<HTMLElement>('[data-screen]')
    if (!screen) return // poster cards have no live slide to replay
    const go = () => replay(screen)
    m.addEventListener('pointerenter', go)
    m.addEventListener('focus', go)
  })
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
