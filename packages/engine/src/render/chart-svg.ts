import type { ChartEl } from '../spec.ts'

const fmt = (v: number, unit = '') => `${Number.isInteger(v) ? v : v.toFixed(1)}${unit}`
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** SVG for a chart element, drawn in its own box coordinates. */
export function chartSVG(el: ChartEl): string {
  const { w, h } = el.box
  const c = el.chart
  const text = (x: number, y: number, s: string, anchor = 'middle', opacity = 1) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="'${c.font}',sans-serif" font-size="${c.size}" fill="${c.ink}" fill-opacity="${opacity}">${esc(s)}</text>`
  const open = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">`

  if (c.type === 'donut') {
    const total = c.values.length > 1 ? c.values.reduce((a, b) => a + b, 0) : 100
    const share = Math.max(0, Math.min(1, c.values[0] / total))
    const r0 = Math.min(w, h) / 2
    const sw = r0 * 0.26
    const r = r0 - sw / 2
    const len = 2 * Math.PI * r
    return `${open}<circle cx="${w / 2}" cy="${h / 2}" r="${r}" fill="none" stroke="${c.track}" stroke-width="${sw}"/><circle cx="${w / 2}" cy="${h / 2}" r="${r}" fill="none" stroke="${c.color}" stroke-width="${sw}" stroke-dasharray="${len * share} ${len}" transform="rotate(-90 ${w / 2} ${h / 2})"/></svg>`
  }

  const n = c.values.length
  const max = Math.max(...c.values, 0) || 1
  const top = c.showValues ? c.size * 1.8 : c.size * 0.5
  const bottom = c.size * 2
  const plotH = h - top - bottom
  const slot = w / n
  const y = (v: number) => top + plotH * (1 - v / max)
  const labels = c.labels.map((l, i) => text(slot * i + slot / 2, h - c.size * 0.4, l, 'middle', 0.7)).join('')
  const base = `<line x1="0" y1="${top + plotH}" x2="${w}" y2="${top + plotH}" stroke="${c.track}" stroke-width="2"/>`

  if (c.type === 'bar') {
    const bw = slot * 0.62
    const bars = c.values.map((v, i) => {
      const x = slot * i + (slot - bw) / 2
      const val = c.showValues ? text(x + bw / 2, y(v) - c.size * 0.5, fmt(v, c.unit)) : ''
      return `<rect x="${x}" y="${y(v)}" width="${bw}" height="${top + plotH - y(v)}" fill="${c.color}"/>${val}`
    }).join('')
    return `${open}${base}${bars}${labels}</svg>`
  }

  const pts = c.values.map((v, i) => [slot * i + slot / 2, y(v)] as const)
  const line = pts.map(([px, py]) => `${px},${py}`).join(' ')
  const area = `${pts[0][0]},${top + plotH} ${line} ${pts[n - 1][0]},${top + plotH}`
  const dots = pts.map(([px, py], i) => `<circle cx="${px}" cy="${py}" r="9" fill="${c.color}"/>${c.showValues ? text(px, py - c.size * 0.7, fmt(c.values[i], c.unit)) : ''}`).join('')
  return `${open}${base}<polygon points="${area}" fill="${c.color}" fill-opacity="0.12"/><polyline points="${line}" fill="none" stroke="${c.color}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>${dots}${labels}</svg>`
}
