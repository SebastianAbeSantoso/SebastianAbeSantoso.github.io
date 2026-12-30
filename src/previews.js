import { charm } from './charms.js'
import { chosen, memory, asPage } from './memory.js'
import { esc } from './index-view.js'

// Preview the work the link will actually open, including a selected game still.
// Keep the links stationary and never intercept the pointer over the preview.
export function previews(asset, rest) {
  const row = document.querySelector('#categories')
  const intro = row.closest('.intro')
  const heading = intro.querySelector('h1')
  const tagline = intro.querySelector('p')
  const links = [...row.querySelectorAll('[data-to]')]
  const slot = document.createElement('div')
  slot.className = 'peek'
  slot.setAttribute('aria-hidden', 'true')
  row.append(slot)
  let active, enterTimer, leaveTimer
  function hide() {
    clearTimeout(enterTimer)
    clearTimeout(leaveTimer)
    active = null
    intro.classList.remove('peeking')
  }
  function show(a) {
    if (
      document.querySelector('dialog[open]') ||
      document.body.classList.contains('film')
    )
      return hide()
    const w = asPage(chosen(a.dataset.to.slice(1)))
    if (!w || active === a) return
    const last = active
    active = a
    const i = links.indexOf(a)
    const cw = slot.offsetWidth
    const mid = a.offsetLeft + a.offsetWidth / 2
    const x = Math.min(
      Math.max(0, intro.offsetWidth - cw + 10),
      Math.max(i * 10, mid - cw * 0.44),
    )
    const file = w.image || w.shots?.[memory.shots[w.id] || 0]
    slot.innerHTML = `<div class="printSlip" data-kind="${w.section}" data-work="${w.id}">
      ${charm(w, file ? asset(file) : '')}
      <div class="peekCaption">${esc(w.title)}</div>
    </div>`
    const slip = slot.firstElementChild
    // The category row stays anchored. Move both lines of copy together.
    // Scale the name from its baseline only when it would cross the top edge.
    const gap = Math.max(10, Math.min(22, innerHeight * 0.022))
    const previewTop = row.offsetTop + slot.offsetTop
    const up = Math.max(
      0,
      tagline.offsetTop + tagline.offsetHeight + gap - previewTop,
    )
    const safeTop = Math.max(14, innerHeight * 0.04)
    const top = intro.getBoundingClientRect().top + heading.offsetTop - up
    const ratio = Math.max(
      0.32,
      Math.min(1, 1 + (top - safeTop) / heading.offsetHeight),
    )
    intro.style.setProperty('--mini', ratio)
    intro.style.setProperty('--lift', -up + 'px')
    const priorX = last ? parseFloat(slot.style.left) || 0 : x
    slot.style.left = x + 'px'
    intro.classList.add('peeking')
    if (!rest()) {
      const dx = Math.max(-48, Math.min(48, priorX - x))
      slip.animate(
        [
          {
            opacity: 0,
            transform: `translate(${dx}px,${last ? 6 : 16}px) scale(.87)`,
          },
          {
            opacity: 1,
            transform: 'translateY(-2px) scale(1.015)',
            offset: 0.72,
          },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: last ? 255 : 320,
          delay: last || w.section === 'games' ? 0 : 160,
          fill: 'backwards',
          easing: 'cubic-bezier(.22,.55,.31,1)',
        },
      )
    }
  }
  for (const a of links) {
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return
      clearTimeout(leaveTimer)
      clearTimeout(enterTimer)
      enterTimer = setTimeout(() => show(a), active || a.dataset.item === 'games' ? 0 : 85)
    })
    a.addEventListener('pointerleave', () => {
      clearTimeout(enterTimer)
      leaveTimer = setTimeout(hide, 90)
    })
    a.addEventListener('focus', () => {
      if (!a.matches(':focus-visible')) return
      clearTimeout(leaveTimer)
      clearTimeout(enterTimer)
      show(a)
    })
    a.addEventListener('blur', hide)
    a.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') hide()
    })
    a.addEventListener('click', hide)
  }
  window.addEventListener('resize', hide)
  window.addEventListener('blur', hide)
  window.addEventListener('hashchange', hide)
  document.querySelector('#play').addEventListener('click', hide)
}
