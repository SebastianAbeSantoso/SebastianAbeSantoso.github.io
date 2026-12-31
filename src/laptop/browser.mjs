// A plain DOM project browser. Its host supplies content, illustration,
// navigation and the optional expand action. No canvas or 3D engine required.
const node = (tag, cls, text) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text != null) e.textContent = text
  return e
}
export function projectIndex(projects, index, key) {
  const n = projects.length
  if (!n) return -1
  if (['ArrowDown', 'ArrowRight'].includes(key)) return (index + 1) % n
  if (['ArrowUp', 'ArrowLeft'].includes(key)) return (index + n - 1) % n
  if (key === 'Home') return 0
  if (key === 'End') return n - 1
  if (/^[1-9]$/.test(key) && Number(key) <= n) return Number(key) - 1
  return -1
}
export function mountProjectBrowser(root, {
  projects, title = 'Projects', onSelect, onExpand, icon,
  reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches,
}) {
  const ids = projects.map(p => p.id)
  if (!ids.length || ids.some(id => !id) || new Set(ids).size !== ids.length)
    throw new Error('Provide at least one project with a unique ID for each entry.')
  const panel = node('section', 'lb')
  panel.setAttribute('aria-label', title)
  const top = node('div', 'lb-bar')
  const folder = node('span', 'lb-folder')
  const name = node('strong', '', title)
  const link = node('a', 'lb-link')
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  const expand = node('button', 'lb-expand')
  expand.type = 'button'
  expand.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7"/></svg>'
  function expanded(value) {
    const label = value ? 'Restore screen' : 'Expand screen'
    expand.setAttribute('aria-label', label)
    expand.title = label
    expand.querySelector('path').setAttribute('d', value
      ? 'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6'
      : 'M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7')
  }
  top.append(folder, name, link)
  if (onExpand) {
    expanded(false)
    expand.onclick = onExpand
    top.append(expand)
  }
  const files = node('div', 'lb-files')
  const view = node('div', 'lb-preview')
  view.setAttribute('aria-live', 'polite')
  view.setAttribute('aria-atomic', 'true')
  const buttons = projects.map((p, i) => {
    const b = node('button', 'lb-file')
    b.type = 'button'
    b.setAttribute('aria-label', p.title)
    if (i < 9) b.setAttribute('aria-keyshortcuts', String(i + 1))
    const mark = icon?.(p) || node('span', 'lb-num', String(i + 1).padStart(2, '0'))
    mark.setAttribute('aria-hidden', 'true')
    b.append(mark, node('span', 'lb-label', p.title))
    b.onclick = () => select(i)
    files.append(b)
    return b
  })
  const content = node('div', 'lb-window')
  content.append(top, files, view)
  panel.append(content)
  root.append(panel)
  let current = -1
  function show(id) {
    const i = ids.indexOf(id)
    if (i < 0 || i === current) return
    const p = projects[i]
    const animate = current !== -1 && !reduced()
    current = i
    for (const [j, b] of buttons.entries()) b.setAttribute('aria-pressed', String(i === j))
    const b = buttons[i]
    if (b.offsetTop < files.scrollTop || b.offsetTop + b.offsetHeight > files.scrollTop + files.clientHeight)
      files.scrollTop = b.offsetTop - (files.clientHeight - b.offsetHeight) / 2
    link.hidden = !/^https?:\/\//i.test(p.link || '')
    if (!link.hidden) {
      link.href = p.link
      link.textContent = (p.linkLabel || 'Source') + ' ↗'
      link.setAttribute('aria-label', (p.linkLabel || 'Source') + ' · ' + p.title + ' (new tab)')
    } else link.removeAttribute('href')
    const header = node('div', 'lb-banner')
    if (p.tint) header.style.setProperty('--tint', p.tint)
    const copy = node('div')
    copy.append(node('strong', '', p.heading || p.title))
    if (p.subtitle) copy.append(node('span', '', p.subtitle))
    header.append(copy)
    const graphic = icon?.(p)
    if (graphic) {
      graphic.setAttribute('aria-hidden', 'true')
      header.append(graphic)
    }
    const body = node('div', 'lb-body')
    if (p.rows?.length) {
      const data = node('dl')
      for (const [label, value] of p.rows) {
        const row = node('div')
        row.append(node('dt', '', label), node('dd', '', value))
        data.append(row)
      }
      body.append(data)
    } else if (p.note) body.append(node('p', '', p.note))
    view.replaceChildren(header, body)
    view.scrollTop = 0
    if (animate) {
      const options = { duration: 205, easing: 'cubic-bezier(.16,.72,.23,1)' }
      body.animate([{ transform: 'translateX(10px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], options)
      graphic?.animate([{ transform: 'translateY(8px) rotate(-6deg)' }, { transform: 'none' }], options)
    }
  }
  function select(i) {
    if (!projects[i]) return false
    if (current !== i) {
      show(ids[i])
      onSelect?.(projects[i], i)
    }
    return true
  }
  function key(e) {
    if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey ||
      e.target?.isContentEditable || e.target?.closest?.('input, textarea, select, [role="textbox"]')) return false
    const i = projectIndex(projects, current, e.key)
    if (i < 0) return false
    e.preventDefault()
    const refocus = files.contains(document.activeElement)
    select(i)
    if (refocus) buttons[i].focus({ preventScroll: true })
    return true
  }
  function step(delta) {
    return select((current + delta + projects.length) % projects.length)
  }
  // A swipe can begin on a file. Suppress the tap only after a horizontal
  // gesture commits, leaving vertical scrolling and pinch zoom to the browser.
  let start
  panel.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null }
  panel.ontouchmove = e => {
    if (!start || e.touches.length !== 1 || !e.cancelable) return
    const touch = e.touches[0]
    // Claim horizontal motion early so a fling cannot consume the next tap.
    const dx = Math.abs(start.clientX - touch.clientX)
    if (dx > Math.max(8, Math.abs(start.clientY - touch.clientY))) e.preventDefault()
  }
  panel.ontouchcancel = () => { start = null }
  panel.ontouchend = e => {
    if (!start) return
    const end = e.changedTouches[0]
    const dx = start.clientX - end.clientX, dy = start.clientY - end.clientY
    start = null
    if (Math.abs(dx) > Math.max(45, Math.abs(dy))) {
      if (e.cancelable) e.preventDefault()
      step(dx > 0 ? 1 : -1)
    }
  }
  // Do not cancel native Tab or Escape when the browser did not handle the key.
  panel.onkeydown = event => { key(event) }
  show(ids[0])
  return {
    show, select, key, expanded,
    step,
    focus: () => buttons[current].focus({ preventScroll: true }),
    dispose: () => panel.remove(),
  }
}
