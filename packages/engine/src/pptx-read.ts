import JSZip from 'jszip'
import { XMLParser } from 'fast-xml-parser'
import { W, type Box } from './spec.ts'

/** A text run as the audience sees it, with inherited size, font and colour resolved. */
export type DeckRun = { text: string; size: number; font: string; color: string; bold: boolean } // size in pt
export type DeckElement = { kind: 'text' | 'shape' | 'picture' | 'table' | 'chart' | 'other'; name: string; placeholder?: string; geom?: string; box: Box; fill?: string; fillOpacity?: number; runs: DeckRun[]; lines: number }
export type DeckSlide = { index: number; bg: string; elements: DeckElement[] }
/** Slide geometry in px, scaled so the slide is 1920 px wide like Slidelore specs. */
export type Deck = { width: number; height: number; slides: DeckSlide[] }

export class DeckReadError extends Error {}

// Any parsed XML node; the PresentationML schema is too large to type usefully here.
type X = any

const ARRAYS = new Set(['p:sp', 'p:pic', 'p:graphicFrame', 'p:grpSp', 'p:cxnSp', 'a:p', 'a:r', 'a:fld', 'p:sldId', 'Relationship', 'a:tr', 'a:tc'])
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', isArray: (n) => ARRAYS.has(n), parseAttributeValue: false, parseTagValue: false, trimValues: false })

const MAX_SLIDES = 300
const MAX_BYTES = 60 * 1024 * 1024

function resolve(from: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1)
  const parts = from.split('/').slice(0, -1)
  for (const seg of target.split('/')) {
    if (seg === '..') parts.pop()
    else if (seg !== '.') parts.push(seg)
  }
  return parts.join('/')
}

const relsPath = (part: string) => part.replace(/([^/]+)$/, '_rels/$1.rels')

// ---------- colour ----------

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
const hexOf = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`

function applyMods(hex: string, node: X): string {
  const mod = (k: string) => (node?.[k]?.val ? Number(node[k].val) / 100000 : undefined)
  const lumMod = mod('a:lumMod')
  const lumOff = mod('a:lumOff')
  const shade = mod('a:shade')
  const tint = mod('a:tint')
  if (lumMod === undefined && lumOff === undefined && shade === undefined && tint === undefined) return hex
  let [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  if (lumMod !== undefined || lumOff !== undefined) [r, g, b] = [r, g, b].map((v) => v * (lumMod ?? 1) + 255 * (lumOff ?? 0))
  if (shade !== undefined) [r, g, b] = [r, g, b].map((v) => v * shade)
  if (tint !== undefined) [r, g, b] = [r, g, b].map((v) => v + (255 - v) * (1 - tint))
  return hexOf(r, g, b)
}

type Theme = { colors: Record<string, string>; major: string; minor: string }

function colorOf(fill: X, theme: Theme, map: Record<string, string>): string | undefined {
  if (!fill) return undefined
  if (fill['a:srgbClr']) return applyMods(`#${String(fill['a:srgbClr'].val).toUpperCase()}`, fill['a:srgbClr'])
  if (fill['a:sysClr']) return applyMods(`#${String(fill['a:sysClr'].lastClr ?? '000000').toUpperCase()}`, fill['a:sysClr'])
  if (fill['a:schemeClr']) {
    const name = map[fill['a:schemeClr'].val] ?? fill['a:schemeClr'].val
    const base = theme.colors[name]
    return base ? applyMods(base, fill['a:schemeClr']) : undefined
  }
  if (fill['a:prstClr']) return fill['a:prstClr'].val === 'white' ? '#FFFFFF' : '#000000'
  return undefined
}

// ---------- parts ----------

type Part = { path: string; xml: X; rels: Map<string, string>; types: Map<string, string> }

async function loadPart(zip: JSZip, path: string): Promise<Part> {
  const file = zip.file(path)
  if (!file) throw new DeckReadError(`Missing part ${path}`)
  const xml = parser.parse(await file.async('string'))
  const rels = new Map<string, string>()
  const types = new Map<string, string>()
  const rf = zip.file(relsPath(path))
  if (rf) for (const r of parser.parse(await rf.async('string'))?.Relationships?.Relationship ?? []) {
    rels.set(r.Id, resolve(path, r.Target))
    types.set(String(r.Type).split('/').pop()!, resolve(path, r.Target))
  }
  return { path, xml, rels, types }
}

// ---------- shapes ----------

type Ph = { type: string; idx?: string }
const phOf = (sp: X): Ph | undefined => {
  const ph = (sp['p:nvSpPr'] ?? sp['p:nvPicPr'] ?? sp['p:nvGraphicFramePr'])?.['p:nvPr']?.['p:ph']
  if (ph === undefined) return undefined
  return { type: ph?.type ?? 'obj', idx: ph?.idx }
}

const masterType = (t: string) => (t === 'ctrTitle' || t === 'title' ? 'title' : t === 'subTitle' || t === 'obj' || t === 'body' ? 'body' : t)

function findPh(tree: X, ph: Ph, master: boolean): X | undefined {
  const sps: X[] = tree?.['p:sp'] ?? []
  const want = master ? masterType(ph.type) : ph.type
  return (
    (!master && ph.idx !== undefined ? sps.find((s) => phOf(s)?.idx === ph.idx) : undefined) ??
    sps.find((s) => { const p = phOf(s); return p && (master ? masterType(p.type) : p.type) === want })
  )
}

type Ctx = { theme: Theme; map: Record<string, string>; layout: X; master: X; txStyles: X; scale: number }

const lvl1 = (sp: X) => sp?.['p:txBody']?.['a:lstStyle']?.['a:lvl1pPr']?.['a:defRPr']

function textRuns(sp: X, ph: Ph | undefined, ctx: Ctx): { runs: DeckRun[]; lines: number } {
  const chain: X[] = []
  const layoutPh = ph ? findPh(ctx.layout, ph, false) : undefined
  const masterPh = ph ? findPh(ctx.master, ph, true) : undefined
  chain.push(lvl1(sp), lvl1(layoutPh), lvl1(masterPh))
  const styleKey = !ph ? 'p:otherStyle' : masterType(ph.type) === 'title' ? 'p:titleStyle' : 'p:bodyStyle'
  chain.push(ctx.txStyles?.[styleKey]?.['a:lvl1pPr']?.['a:defRPr'])
  const pick = <T,>(get: (n: X) => T | undefined, run?: X): T | undefined => {
    const own = run ? get(run) : undefined
    if (own !== undefined) return own
    for (const n of chain) { const v = n ? get(n) : undefined; if (v !== undefined) return v }
    return undefined
  }
  const font = (n: X) => {
    const t = n?.['a:latin']?.typeface
    return t === '+mj-lt' ? ctx.theme.major : t === '+mn-lt' ? ctx.theme.minor : t
  }
  const runs: DeckRun[] = []
  let lines = 0
  const paras: X[] = sp?.['p:txBody']?.['a:p'] ?? []
  for (const p of paras) {
    let had = false
    for (const r of [...(p['a:r'] ?? []), ...(p['a:fld'] ?? [])]) {
      const text = typeof r['a:t'] === 'object' ? String(r['a:t']?.['#text'] ?? '') : String(r['a:t'] ?? '')
      if (!text.trim()) continue
      had = true
      const rPr = r['a:rPr']
      runs.push({
        text,
        size: Number(pick((n) => n?.sz, rPr) ?? 1800) / 100,
        font: pick(font, rPr) ?? ctx.theme.minor,
        color: pick((n) => colorOf(n?.['a:solidFill'], ctx.theme, ctx.map), rPr) ?? ctx.theme.colors[ctx.map.tx1 ?? 'dk1'] ?? '#000000',
        bold: pick((n) => (n?.b === undefined ? undefined : n.b === '1' || n.b === 'true'), rPr) ?? false,
      })
    }
    if (had) lines++
  }
  return { runs, lines }
}

function boxOf(xfrm: X, scale: number): Box | undefined {
  if (!xfrm?.['a:off'] || !xfrm?.['a:ext']) return undefined
  return { x: Number(xfrm['a:off'].x) * scale, y: Number(xfrm['a:off'].y) * scale, w: Number(xfrm['a:ext'].cx) * scale, h: Number(xfrm['a:ext'].cy) * scale }
}

type Tx = (b: Box) => Box
const identity: Tx = (b) => b

function walk(tree: X, ctx: Ctx, tx: Tx, out: DeckElement[]): void {
  for (const sp of tree?.['p:sp'] ?? []) {
    const ph = phOf(sp)
    const xfrm = sp['p:spPr']?.['a:xfrm'] ?? (ph && (findPh(ctx.layout, ph, false)?.['p:spPr']?.['a:xfrm'] ?? findPh(ctx.master, ph, true)?.['p:spPr']?.['a:xfrm']))
    const box = boxOf(xfrm, ctx.scale)
    if (!box) continue
    const { runs, lines } = textRuns(sp, ph, ctx)
    const solid = sp['p:spPr']?.['a:solidFill']
    const fill = colorOf(solid, ctx.theme, ctx.map)
    const alpha = (solid?.['a:srgbClr'] ?? solid?.['a:schemeClr'] ?? solid?.['a:sysClr'])?.['a:alpha']?.val
    const geom = sp['p:spPr']?.['a:prstGeom']?.prst
    out.push({ kind: runs.length ? 'text' : 'shape', name: String(sp['p:nvSpPr']?.['p:cNvPr']?.name ?? ''), placeholder: ph?.type, geom, box: tx(box), fill, fillOpacity: alpha === undefined ? undefined : Number(alpha) / 100000, runs, lines })
  }
  for (const pic of tree?.['p:pic'] ?? []) {
    const box = boxOf(pic['p:spPr']?.['a:xfrm'], ctx.scale)
    if (box) out.push({ kind: 'picture', name: String(pic['p:nvPicPr']?.['p:cNvPr']?.name ?? ''), box: tx(box), runs: [], lines: 0 })
  }
  for (const gf of tree?.['p:graphicFrame'] ?? []) {
    const box = boxOf(gf['p:xfrm'], ctx.scale)
    if (!box) continue
    const data = gf['a:graphic']?.['a:graphicData']
    const tbl = data?.['a:tbl']
    const runs: DeckRun[] = []
    let lines = 0
    for (const tr of tbl?.['a:tr'] ?? []) for (const tc of tr['a:tc'] ?? []) {
      const r = textRuns({ 'p:txBody': tc['a:txBody'] }, undefined, ctx)
      runs.push(...r.runs)
      lines += r.lines
    }
    const kind = tbl ? 'table' : String(data?.uri ?? '').includes('chart') ? 'chart' : 'other'
    out.push({ kind, name: String(gf['p:nvGraphicFramePr']?.['p:cNvPr']?.name ?? ''), box: tx(box), runs, lines })
  }
  for (const g of tree?.['p:grpSp'] ?? []) {
    const x = g['p:grpSpPr']?.['a:xfrm']
    const off = x?.['a:off']
    const ext = x?.['a:ext']
    const chOff = x?.['a:chOff']
    const chExt = x?.['a:chExt']
    const sx = ext && chExt && Number(chExt.cx) ? Number(ext.cx) / Number(chExt.cx) : 1
    const sy = ext && chExt && Number(chExt.cy) ? Number(ext.cy) / Number(chExt.cy) : 1
    const ox = (Number(off?.x ?? 0) - Number(chOff?.x ?? 0) * sx) * ctx.scale
    const oy = (Number(off?.y ?? 0) - Number(chOff?.y ?? 0) * sy) * ctx.scale
    const child: Tx = (b) => tx({ x: ox + b.x * sx, y: oy + b.y * sy, w: b.w * sx, h: b.h * sy })
    walk(g, ctx, child, out)
  }
}

function background(cSld: X, ctx: Ctx): string | undefined {
  const bg = cSld?.['p:bg']
  return colorOf(bg?.['p:bgPr']?.['a:solidFill'], ctx.theme, ctx.map) ?? colorOf(bg?.['p:bgRef'], ctx.theme, ctx.map)
}

/** Reads a .pptx into positioned elements with inherited text styles resolved. */
export async function readPPTX(data: Uint8Array | ArrayBuffer): Promise<Deck> {
  const bytes = data instanceof ArrayBuffer ? data.byteLength : data.length
  if (bytes > MAX_BYTES) throw new DeckReadError('File is larger than 60 MB')
  let zip: JSZip
  try { zip = await JSZip.loadAsync(data) } catch { throw new DeckReadError('Not a valid .pptx file') }
  const pres = await loadPart(zip, 'ppt/presentation.xml').catch(() => { throw new DeckReadError('Not a PowerPoint presentation') })
  const sz = pres.xml['p:presentation']?.['p:sldSz']
  const cx = Number(sz?.cx ?? 12192000)
  const cy = Number(sz?.cy ?? 6858000)
  const scale = W / cx
  const ids: X[] = pres.xml['p:presentation']?.['p:sldIdLst']?.['p:sldId'] ?? []
  if (ids.length > MAX_SLIDES) throw new DeckReadError(`More than ${MAX_SLIDES} slides`)

  const themePath = pres.types.get('theme')
  const themeXml = themePath ? (await loadPart(zip, themePath)).xml : undefined
  const scheme = themeXml?.['a:theme']?.['a:themeElements']?.['a:clrScheme'] ?? {}
  const colors: Record<string, string> = {}
  for (const k of ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink']) {
    const c = colorOf(scheme[`a:${k}`], { colors: {}, major: '', minor: '' }, {})
    if (c) colors[k] = c
  }
  const fonts = themeXml?.['a:theme']?.['a:themeElements']?.['a:fontScheme']
  const theme: Theme = { colors, major: fonts?.['a:majorFont']?.['a:latin']?.typeface ?? 'Calibri Light', minor: fonts?.['a:minorFont']?.['a:latin']?.typeface ?? 'Calibri' }

  const cache = new Map<string, Part>()
  const part = async (p: string) => { let v = cache.get(p); if (!v) { v = await loadPart(zip, p); cache.set(p, v) } return v }

  const slides: DeckSlide[] = []
  for (const [i, id] of ids.entries()) {
    try {
      const slidePath = pres.rels.get(id['r:id'])
      if (!slidePath) continue
      const slide = await part(slidePath)
      const layoutPath = slide.types.get('slideLayout')
      const layout = layoutPath ? await part(layoutPath) : undefined
      const masterPath = layout?.types.get('slideMaster')
      const master = masterPath ? await part(masterPath) : undefined
      const m = master?.xml?.['p:sldMaster']
      const map: Record<string, string> = { ...(m?.['p:clrMap'] ?? { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' }) }
      const ctx: Ctx = { theme, map, layout: layout?.xml?.['p:sldLayout']?.['p:cSld']?.['p:spTree'], master: m?.['p:cSld']?.['p:spTree'], txStyles: m?.['p:txStyles'], scale }
      const cSld = slide.xml['p:sld']?.['p:cSld']
      const elements: DeckElement[] = []
      walk(cSld?.['p:spTree'], ctx, identity, elements)
      const bg = background(cSld, ctx) ?? background(layout?.xml?.['p:sldLayout']?.['p:cSld'], ctx) ?? background(m?.['p:cSld'], ctx) ?? theme.colors[map.bg1 ?? 'lt1'] ?? '#FFFFFF'
      slides.push({ index: i + 1, bg, elements })
    } catch {
      slides.push({ index: i + 1, bg: '#FFFFFF', elements: [] }) // unreadable slide: reported as empty, never fatal
    }
  }
  return { width: W, height: (cy * scale), slides }
}
