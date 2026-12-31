// Keep ordinary links in the static index when scripts are disabled.
// With scripting, use the same controls as the boat, including modified clicks.
export function upgradeIndex(root) {
  for (const link of root.querySelectorAll('a[href]')) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = link.className
    button.setAttribute('role', 'link')
    button.dataset.to = link.getAttribute('href')
    button.append(...link.childNodes)
    link.replaceWith(button)
  }
}

export function installInterface() {
  document.documentElement.classList.add('interactive')
  const prevent = (event) => event.preventDefault()
  // Native drag and text selection can take a drag away from the prop.
  // Keep pointer capture, touch scrolling, pinch zoom and keyboard focus.
  document.addEventListener('dragstart', prevent, true)
  document.addEventListener('selectstart', (event) => {
    if (!event.target.closest?.('.copy-selection')) prevent(event)
  })
  document.addEventListener('contextmenu', (event) => {
    if (!event.target.closest?.('.copy-selection')) prevent(event)
  })
  document.addEventListener('mousedown', (event) => {
    if (event.button === 1) prevent(event)
  })

  let down
  document.addEventListener(
    'pointerdown',
    (e) => {
      const control = e.target.closest('button,summary,#zoom')
      down =
        control && e.isPrimary
          ? { control, x: e.clientX, y: e.clientY, pointer: e.pointerId }
          : null
    },
    true,
  )
  document.addEventListener(
    'pointermove',
    (e) => {
      if (
        down &&
        e.pointerId === down.pointer &&
        e.buttons &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10
      )
        down.dragged = true
    },
    true,
  )
  document.addEventListener(
    'pointercancel',
    () => {
      down = null
    },
    true,
  )
  function activate(event) {
    if (event.type === 'auxclick' && event.button !== 1) return
    const start = down
    down = null
    if (
      event.detail &&
      start?.dragged &&
      start.control.contains(event.target)
    ) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    const target = event.target.closest('button[data-to]')?.dataset.to
    if (!target || event.defaultPrevented) return
    const external = target.startsWith('https://')
    const mail = target.startsWith('mailto:')
    if (
      !external &&
      !mail &&
      !/^(?:index\.html|work\.html|boat\/|\.\.\/(?:work\.html\?from=boat|tech\/)?)?(?:#.*)?$/.test(target)
    )
      return
    event.preventDefault()
    if (
      !mail &&
      (external ||
        event.button === 1 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey)
    ) {
      window.open(target, '_blank', 'noopener,noreferrer')
    } else {
      window.location.assign(target)
    }
  }
  document.addEventListener('click', activate, true)
  document.addEventListener('auxclick', activate, true)
}
