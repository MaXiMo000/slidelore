import { H, W, type Element, type Spec, type Stroke, type TextStyle } from '../spec.ts'
import { chartSVG } from './chart-svg.ts'

/** Gap between automatic build steps in previews (ms). Presenting waits for clicks instead. */
export const PREVIEW_STEP_GAP = 900

/** Shared CSS for rendered slides; include once per page. */
export const SLIDE_CSS = `
.sl-slide{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.sl-el{position:absolute;box-sizing:border-box;margin:0}
.sl-text{display:flex;flex-direction:column;white-space:pre-wrap;overflow-wrap:break-word}
.sl-play .sl-anim{animation-fill-mode:both;animation-timing-function:cubic-bezier(.2,.7,.2,1)}
.sl-play .sl-fade{animation-name:sl-fade}
.sl-play .sl-rise{animation-name:sl-rise}
.sl-play .sl-wipe{animation-name:sl-wipe}
@keyframes sl-fade{from{opacity:0}to{opacity:1}}
@keyframes sl-rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes sl-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@media (prefers-reduced-motion:reduce){.sl-play .sl-anim{animation:none}}
`

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const justify = { top: 'flex-start', middle: 'center', bottom: 'flex-end' } as const

function textCss(t: TextStyle, fixedLines: boolean): string {
  return [
    `font-family:'${t.font}',system-ui,sans-serif`,
    `font-size:${t.size}px`,
    `font-weight:${t.weight}`,
    `line-height:${t.lineHeight}`,
    `color:${t.color}`,
    t.tracking ? `letter-spacing:${t.tracking}px` : '',
    // start/end rather than left/right, so right-to-left text (dir=auto) aligns to its own side.
    `text-align:${{ left: 'start', center: 'center', right: 'end' }[t.align ?? 'left']}`,
    `justify-content:${justify[t.valign ?? 'top']}`,
    t.italic ? 'font-style:italic' : '',
    t.upper ? 'text-transform:uppercase' : '',
    // Lines chosen by the fitter (or code) must not be re-wrapped by the browser.
    t.pre || fixedLines ? 'white-space:pre' : '',
  ].filter(Boolean).join(';')
}

const paint = (fill?: string, stroke?: Stroke, opacity = 1) =>
  [fill ? `background:${opacity < 1 ? `color-mix(in srgb, ${fill} ${Math.round(opacity * 100)}%, transparent)` : fill}` : '', stroke ? `border:${stroke.width}px solid ${stroke.color}` : ''].filter(Boolean).join(';') || 'background:none'

function elementHTML(el: Element, spec: Spec, present: boolean): string {
  const { x, y, w, h } = el.box
  const pos = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
  let cls = 'sl-el'
  let anim = ''
  let attrs = `data-role="${el.role}"`
  if (el.anim) {
    // Previews play every step on a timer; presenting plays one step per click.
    const order = (el.anim.order ?? 0) * spec.motion.stagger
    const delay = present ? order : el.anim.step * PREVIEW_STEP_GAP + order
    cls += ` sl-anim sl-${el.anim.effect}`
    anim = `;animation-duration:${spec.motion.duration}ms;animation-delay:${delay}ms`
    if (present) attrs += ` data-step="${el.anim.step}"`
  }
  switch (el.kind) {
    case 'text':
      return `<div class="${cls} sl-text" dir="auto" ${attrs} style="${pos};${textCss(el.style, !!el.lines)}${anim}">${esc(el.lines ? el.lines.join('\n') : el.text)}</div>`
    case 'rect':
      return `<div class="${cls}" ${attrs} style="${pos};${paint(el.fill, el.stroke, el.opacity)};border-radius:${el.radius ?? 0}px${anim}"></div>`
    case 'ellipse':
      return `<div class="${cls}" ${attrs} style="${pos};${paint(el.fill, el.stroke, el.opacity)};border-radius:50%${anim}"></div>`
    case 'chart':
      return `<div class="${cls}" ${attrs} style="${pos}${anim}">${chartSVG(el)}</div>`
    case 'line':
      return `<div class="${cls}" ${attrs} style="left:${x}px;top:${y - el.width / 2}px;width:${w}px;height:${el.width}px;background:${el.color}${anim}"></div>`
  }
}

/** Slide as an HTML string at native 1920×1080; scale it with CSS transform where shown. */
export function renderHTML(spec: Spec, opts: { play?: boolean; present?: boolean } = {}): string {
  const inner = spec.elements.map((el) => elementHTML(el, spec, !!opts.present)).join('')
  return `<div class="sl-slide${opts.play ? ' sl-play' : ''}" style="background:${spec.bg}">${inner}</div>`
}

/** Font families a set of slides needs, for loading web fonts. */
export function fontsOf(specs: Spec[]): string[] {
  const set = new Set<string>()
  for (const s of specs) for (const el of s.elements) if (el.kind === 'text') set.add(el.style.font)
  return [...set]
}
