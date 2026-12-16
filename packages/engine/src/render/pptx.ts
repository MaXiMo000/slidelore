import PptxGenJS from 'pptxgenjs'
import JSZip from 'jszip'
import type { Element, Spec, Stroke } from '../spec.ts'
import { animateSlideXml } from './pptx-anim.ts'

const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/

const PX_PER_IN = 144 // 1920 px canvas = 13.333 in wide (LAYOUT_WIDE)
const inch = (px: number) => px / PX_PER_IN
const pt = (px: number) => px / 2 // 1920 px canvas = 960 pt wide
const hex = (c: string) => c.replace('#', '').toUpperCase()

const paint = (fill?: string, stroke?: Stroke, opacity = 1) => ({
  fill: fill ? { color: hex(fill), transparency: Math.round((1 - opacity) * 100) } : { type: 'none' as const },
  line: stroke ? { color: hex(stroke.color), width: pt(stroke.width) } : { type: 'none' as const },
})

function addElement(pptx: PptxGenJS, slide: PptxGenJS.Slide, el: Element): void {
  const { x, y, w, h } = el.box
  const at = { x: inch(x), y: inch(y), w: inch(w), h: inch(h), objectName: el.id }
  switch (el.kind) {
    case 'text': {
      const t = el.style
      // Arabic, Hebrew and other right-to-left scripts read from the right edge.
      const rtl = RTL.test(el.text)
      const align = rtl && (t.align ?? 'left') === 'left' ? 'right' : (t.align ?? 'left')
      slide.addText(el.lines ? el.lines.join('\n') : el.text, {
        rtlMode: rtl,
        ...at,
        fontFace: t.font,
        fontSize: pt(t.size),
        bold: t.weight >= 600,
        italic: t.italic,
        color: hex(t.color),
        lineSpacingMultiple: t.lineHeight,
        charSpacing: t.tracking ? pt(t.tracking) : undefined,
        align,
        valign: t.valign ?? 'top',
        margin: 0,
        fit: 'none',
      })
      return
    }
    case 'rect':
      slide.addShape(el.radius ? pptx.ShapeType.roundRect : pptx.ShapeType.rect, {
        ...at,
        ...paint(el.fill, el.stroke, el.opacity),
        rectRadius: el.radius ? Math.min(0.5, el.radius / Math.min(w, h)) : undefined,
      })
      return
    case 'ellipse':
      slide.addShape(pptx.ShapeType.ellipse, { ...at, ...paint(el.fill, el.stroke, el.opacity) })
      return
    case 'chart': {
      const c = el.chart
      const type = ({ bar: 'bar', line: 'line', donut: 'doughnut' } as const)[c.type]
      const donut = c.type === 'donut'
      const values = donut && c.values.length === 1 ? [c.values[0], 100 - c.values[0]] : c.values
      const labels = donut && c.labels.length === 1 ? [c.labels[0], ''] : c.labels
      const font = { fontFace: c.font, fontSize: pt(c.size), color: hex(c.ink) }
      slide.addChart(type, [{ name: el.role, labels, values }], {
        ...at,
        chartColors: donut ? [hex(c.color), hex(c.track)] : [hex(c.color)],
        barDir: 'col', barGapWidthPct: 62,
        holeSize: 74, showLegend: false, showTitle: false,
        showValue: !!c.showValues && !donut, dataLabelPosition: c.type === 'bar' ? 'outEnd' : 't',
        dataLabelFontFace: font.fontFace, dataLabelFontSize: font.fontSize, dataLabelColor: font.color,
        catAxisLabelFontFace: font.fontFace, catAxisLabelFontSize: font.fontSize, catAxisLabelColor: font.color,
        catAxisLineShow: true, catAxisLineColor: hex(c.track), valAxisHidden: true,
        valGridLine: { style: 'none' }, catGridLine: { style: 'none' },
        lineSize: 4, lineDataSymbol: 'circle', lineDataSymbolSize: 9,
        dataLabelFormatCode: c.unit ? `0.#"${c.unit}"` : undefined,
      })
      return
    }
    case 'line':
      slide.addShape(pptx.ShapeType.line, { ...at, h: 0, line: { color: hex(el.color), width: pt(el.width) } })
      return
  }
}

/** Build an editable .pptx (16:9) from slide specs, with build animations. */
export async function renderPPTX(specs: Spec[], meta: { title?: string } = {}): Promise<Uint8Array> {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  pptx.title = meta.title ?? 'Slidelore deck'
  pptx.company = 'Slidelore'
  for (const spec of specs) {
    const slide = pptx.addSlide()
    slide.background = { color: hex(spec.bg) }
    for (const el of spec.elements) addElement(pptx, slide, el)
    if (spec.notes) slide.addNotes(spec.notes)
  }
  const raw = (await pptx.write({ outputType: 'uint8array' })) as Uint8Array
  const zip = await JSZip.loadAsync(raw)
  for (let i = 0; i < specs.length; i++) {
    const path = `ppt/slides/slide${i + 1}.xml`
    const xml = await zip.file(path)!.async('string')
    zip.file(path, animateSlideXml(xml, specs[i]))
  }
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
}
