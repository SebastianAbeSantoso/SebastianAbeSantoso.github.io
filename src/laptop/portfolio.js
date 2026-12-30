import { mountProjectBrowser } from './browser.mjs'
import { projectIcon } from './icons.mjs'
import { studies } from '../../data/folio.json'

// The portfolio owns routing, data and the optional larger reading view.
export function portfolioLaptop({ items, viewer, still, select, reduced }) {
  const tints = {
    project05: '#bce4ce', project06: '#f9ceb3', project07: '#ded4fb',
    project08: '#c4ddf0', project10: '#bde4e8',
  }
  const projects = items.map(p => {
    const [heading, subtitle, rows] = studies[p.id] || []
    return { ...p, heading, subtitle, rows, tint: tints[p.id], linkLabel: 'GitHub' }
  })
  const face = document.createElement('div')
  face.className = 'laptop-plane'
  face.inert = true
  const root = document.createElement('div')
  root.className = 'laptop-browser'
  const panel = document.createElement('dialog')
  panel.className = 'laptop-expanded'
  panel.setAttribute('aria-label', 'Software projects')
  face.append(root)
  viewer.append(face)
  document.body.append(panel)

  let previous
  function expand() {
    if (panel.open) return restore()
    previous = document.activeElement
    panel.append(root)
    browser.expanded(true)
    panel.showModal()
    browser.focus()
  }
  function restore() {
    if (!panel.open) return
    panel.close()
    browser.expanded(false)
    face.append(root)
    const target = previous?.isConnected ? previous : viewer.querySelector('.laptop-open')
    target?.focus({ preventScroll: true })
  }
  panel.onkeydown = e => {
    if (e.key !== 'Escape' || e.isComposing) return
    e.preventDefault()
    restore()
  }
  panel.oncancel = e => {
    e.preventDefault()
    restore()
  }
  panel.onclick = e => {
    if (e.target !== panel) return
    const r = panel.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      restore()
  }
  const browser = mountProjectBrowser(root, {
    projects, onSelect: select, onExpand: expand, icon: projectIcon, reduced,
  })
  function display(work, tools, fallback) {
    if (work?.section !== 'software') {
      restore()
      return
    }
    if (fallback) {
      if (face.parentElement !== still) still.replaceChildren(face)
      face.inert = false
    } else if (face.parentElement !== viewer) {
      viewer.append(face)
    }
    browser.show(work.id)
    const button = document.createElement('button')
    button.className = 'laptop-open'
    button.type = 'button'
    button.setAttribute('aria-haspopup', 'dialog')
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7"/></svg>Expand screen'
    button.onclick = expand
    tools.replaceChildren(button)
  }
  const label = action => {
    if (action === 'prev') return 'Previous project'
    if (action === 'next') return 'Next project'
    if (action?.startsWith('key:')) return projects[Number(action.slice(4))]?.title
  }
  function press(action) {
    if (!label(action)) return
    if (action.startsWith('key:')) browser.select(Number(action.slice(4)))
    else browser.step(action === 'next' ? 1 : -1)
  }
  return { face, panel, display, restore, press, label, key: browser.key }
}
