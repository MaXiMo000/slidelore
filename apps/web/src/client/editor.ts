// Generates an edit form from a pattern's sample shape and reads it back into content.

type Value = string | number | boolean | Value[] | { [k: string]: Value }

const human = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...kids)
  return node
}

let uid = 0

function input(path: string, label: string, value: string | number | boolean, help?: string): HTMLElement {
  const id = `f${++uid}`
  const wrap = el('div', { className: 'field' })
  if (typeof value === 'boolean') {
    const box = el('input', { type: 'checkbox', id, checked: value })
    box.dataset.path = path
    box.dataset.kind = 'boolean'
    wrap.className = 'field check'
    wrap.append(box, el('label', { htmlFor: id }, label))
    return wrap
  }
  const long = typeof value === 'string' && value.length > 48
  const ctl = long ? el('textarea', { id, rows: 2, value: String(value) }) : el('input', { id, type: typeof value === 'number' ? 'number' : 'text', value: String(value) })
  ctl.dataset.path = path
  ctl.dataset.kind = typeof value
  if (typeof value === 'string') ctl.setAttribute('maxlength', '400')
  wrap.append(el('label', { htmlFor: id }, label), ctl)
  if (help) wrap.append(el('small', { className: 'muted' }, help))
  return wrap
}

function group(path: string, label: string, value: Value, sample: Value, help?: string): HTMLElement {
  if (Array.isArray(sample)) {
    const item = sample[0]
    const list = (Array.isArray(value) ? value : []) as Value[]
    if (typeof item !== 'object') {
      // A list of plain values: one per line.
      const id = `f${++uid}`
      const ta = el('textarea', { id, rows: Math.max(3, list.length), value: list.join('\n') })
      ta.dataset.path = path
      ta.dataset.kind = typeof item === 'boolean' ? 'booleans' : typeof item === 'number' ? 'numbers' : 'lines'
      const wrap = el('div', { className: 'field' }, el('label', { htmlFor: id }, `${label} (one per line)`), ta)
      if (help) wrap.append(el('small', { className: 'muted' }, help))
      return wrap
    }
    const fs = el('fieldset', { className: 'list' }, el('legend', {}, label))
    fs.dataset.list = path
    list.forEach((v, i) => fs.append(listItem(path, i, v, item)))
    const add = el('button', { type: 'button', className: 'btn small' }, 'Add one')
    add.addEventListener('click', () => {
      const items = fs.querySelectorAll(':scope > .item')
      if (items.length >= 8) return
      fs.insertBefore(listItem(path, items.length, item, item), add)
      fs.dispatchEvent(new Event('input', { bubbles: true }))
    })
    fs.append(add)
    if (help) fs.append(el('small', { className: 'muted' }, help))
    return fs
  }
  if (sample && typeof sample === 'object') {
    const fs = el('fieldset', {}, el('legend', {}, label))
    for (const k of Object.keys(sample)) fs.append(group(`${path}.${k}`, human(k), (value as Record<string, Value>)?.[k] ?? '', (sample as Record<string, Value>)[k]))
    return fs
  }
  return input(path, label, value as string, help)
}

function listItem(path: string, i: number, value: Value, sample: Value): HTMLElement {
  const box = el('div', { className: 'item' })
  for (const k of Object.keys(sample as object)) box.append(group(`${path}.${i}.${k}`, human(k), (value as Record<string, Value>)[k] ?? '', (sample as Record<string, Value>)[k]))
  const remove = el('button', { type: 'button', className: 'link' }, 'Remove')
  remove.addEventListener('click', () => {
    const fs = box.parentElement!
    if (fs.querySelectorAll(':scope > .item').length <= 1) return
    box.remove()
    renumber(fs)
    fs.dispatchEvent(new Event('input', { bubbles: true }))
  })
  box.append(remove)
  return box
}

function renumber(fs: HTMLElement) {
  const base = fs.dataset.list!
  fs.querySelectorAll(':scope > .item').forEach((item, i) => {
    item.querySelectorAll<HTMLElement>('[data-path]').forEach((c) => {
      c.dataset.path = c.dataset.path!.replace(new RegExp(`^${base.replace('.', '\\.')}\\.\\d+`), `${base}.${i}`)
    })
  })
}

/** Builds the form for `content` (shaped like `sample`) into `root`. */
export function buildForm(root: HTMLElement, sample: Record<string, Value>, content: Record<string, Value>, help: Record<string, string>): void {
  root.replaceChildren(...Object.keys(sample).map((k) => group(k, human(k), content[k] ?? sample[k], sample[k], help[k])))
}

/** Reads the form back into a content object. */
export function readForm(root: HTMLElement): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const c of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-path]')) {
    const keys = c.dataset.path!.split('.')
    let v: unknown
    switch (c.dataset.kind) {
      case 'boolean': v = (c as HTMLInputElement).checked; break
      case 'number': v = Number(c.value); break
      case 'lines': v = c.value.split('\n').map((s) => s.trim()).filter(Boolean); break
      case 'numbers': v = c.value.split('\n').map(Number).filter(Number.isFinite); break
      case 'booleans': v = c.value.split('\n').map((s) => /^(y|yes|true|1|✓)$/i.test(s.trim())); break
      default: v = c.value
    }
    let node = out as Record<string, unknown>
    keys.forEach((k, i) => {
      if (i === keys.length - 1) { node[k] = v; return }
      node[k] ??= /^\d+$/.test(keys[i + 1]) ? [] : {}
      node = node[k] as Record<string, unknown>
    })
  }
  // Arrays built from numbered keys may have holes after removals; compact them.
  const compact = (v: unknown): unknown => Array.isArray(v) ? v.filter((x) => x !== undefined).map(compact) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, compact(x)])) : v
  return compact(out) as Record<string, unknown>
}
