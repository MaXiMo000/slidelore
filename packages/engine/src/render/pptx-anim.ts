import type { Effect, Element, Spec } from '../spec.ts'

/**
 * Adds PresentationML build animations (<p:timing>), a fade transition and all-caps runs
 * to a slide written by PptxGenJS, matching shapes by the objectName set to each element id.
 */
export function animateSlideXml(xml: string, spec: Spec): string {
  const spids = new Map<string, number>()
  for (const m of xml.matchAll(/<p:cNvPr id="(\d+)" name="([^"]*)"/g)) spids.set(m[2], Number(m[1]))

  const upper = new Set(spec.elements.filter((e) => e.kind === 'text' && e.style.upper).map((e) => e.id))
  if (upper.size) {
    xml = xml.replace(/<p:sp>[\s\S]*?<\/p:sp>/g, (block) => {
      const name = block.match(/<p:cNvPr id="\d+" name="([^"]*)"/)?.[1]
      return name && upper.has(name) ? block.replace(/<a:rPr (?![^>]*\bcap=)/g, '<a:rPr cap="all" ') : block
    })
  }

  const timing = timingXml(spec, spids)
  return xml.replace('</p:sld>', `<p:transition spd="med"><p:fade/></p:transition>${timing}</p:sld>`)
}

function timingXml(spec: Spec, spids: Map<string, number>): string {
  const steps = new Map<number, Element[]>()
  for (const el of spec.elements) {
    if (!el.anim || !spids.has(el.id)) continue
    const list = steps.get(el.anim.step) ?? []
    list.push(el)
    steps.set(el.anim.step, list)
  }
  if (!steps.size) return ''

  let id = 2 // 1 = tmRoot, 2 = mainSeq
  const next = () => ++id
  const { duration, stagger } = spec.motion
  const groups = [...steps.keys()].sort((a, b) => a - b).map((step, gi) => {
    const els = steps.get(step)!.sort((a, b) => (a.anim!.order ?? 0) - (b.anim!.order ?? 0))
    const auto = gi === 0 && step === 0
    const start = auto ? '<p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' : '<p:cond delay="indefinite"/>'
    const outer = next()
    const inner = next()
    const effects = els.map((el, i) => {
      const kind = i > 0 ? 'withEffect' : auto ? 'afterEffect' : 'clickEffect'
      return effectXml(el.anim!.effect, spids.get(el.id)!, kind, i * stagger, duration, next)
    })
    return `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst>${start}</p:stCondLst><p:childTnLst><p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${effects.join('')}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`
  })

  const builds = spec.elements
    .filter((el) => el.anim && (el.kind === 'text' || el.kind === 'chart') && spids.has(el.id))
    .map((el) => el.kind === 'chart'
      ? `<p:bldGraphic spid="${spids.get(el.id)}" grpId="0"><p:bldAsOne/></p:bldGraphic>`
      : `<p:bldP spid="${spids.get(el.id)}" grpId="0" animBg="1"/>`)
    .join('')

  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${groups.join('')}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${builds ? `<p:bldLst>${builds}</p:bldLst>` : ''}</p:timing>`
}

// PowerPoint preset ids: 10 Fade, 22 Wipe (subtype 8 = from left), 42 Float In.
const PRESET: Record<Effect, { id: number; sub: number }> = { fade: { id: 10, sub: 0 }, wipe: { id: 22, sub: 8 }, rise: { id: 42, sub: 0 } }

function effectXml(effect: Effect, spid: number, nodeType: string, delay: number, dur: number, next: () => number): string {
  const ctn = next()
  const tgt = `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>`
  const show = `<p:set><p:cBhvr><p:cTn id="${next()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>${tgt}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`
  const filter = (f: string) => `<p:animEffect transition="in" filter="${f}"><p:cBhvr><p:cTn id="${next()}" dur="${dur}"/>${tgt}</p:cBhvr></p:animEffect>`
  const move = (attr: string, from: string) =>
    `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${next()}" dur="${dur}" fill="hold"/>${tgt}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${from}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#${attr}"/></p:val></p:tav></p:tavLst></p:anim>`

  const body =
    effect === 'fade' ? show + filter('fade')
    : effect === 'wipe' ? show + filter('wipe(right)')
    : show + filter('fade') + move('ppt_x', '#ppt_x') + move('ppt_y', '#ppt_y+0.03')
  const p = PRESET[effect]
  return `<p:par><p:cTn id="${ctn}" presetID="${p.id}" presetClass="entr" presetSubtype="${p.sub}" fill="hold" grpId="0" nodeType="${nodeType}"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>${body}</p:childTnLst></p:cTn></p:par>`
}
