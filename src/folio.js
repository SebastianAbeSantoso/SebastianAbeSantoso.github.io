import { upgradeIndex } from './interface.js'

export function bindFolio(root) {
  upgradeIndex(root)
  const el = (s) => root.querySelector(s)
  const all = (s) => [...root.querySelectorAll(s)]
  const entries = new Map(all('.entry').map((e) => [e.dataset.work, e]))
  const tabs = all('.folioTabs button')
  const views = all('[data-layout]')
  const inline = root.closest('#catalog')
  const pop = el('.folioZoom')
  const page = el('.projectView')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const num = (n) => String(n).padStart(2, '0')
  const layoutKey = 'abe.drifting.index.view'
  const selected = el('#section-selected')
  const featured = el('.featured')
  const extra = el('#selected-more')
  const more = el('.moreWork')
  let expanded = false
  let group, rows, active

  // The compact list always shows every pick. Keep the gallery's state
  // independent when visiting another category or changing layouts.
  function syncSelection() {
    if (group !== selected) return
    const gallery = root.dataset.view === 'gallery'
    const count = extra.childElementCount
    extra.hidden = gallery && !expanded
    more.hidden = !gallery || !count
    more.setAttribute('aria-expanded', String(!extra.hidden))
    more.querySelector('span').textContent = expanded
      ? 'Show fewer projects'
      : `Show ${count} more project${count === 1 ? '' : 's'}`
  }
  more.onclick = () => {
    expanded = !expanded
    syncSelection()
    if (expanded) {
      reveal(extra)
      // Keep the disclosure anchored. Tab proceeds into the added projects.
      extra.querySelector('summary').scrollIntoView({ block: 'nearest' })
    }
  }
  function reveal(target) {
    if (reduced.matches || document.body.classList.contains('paused')) return
    target.animate(
      [
        { opacity: 0.35, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: 'ease-out' },
    )
  }
  function layout(mode) {
    root.dataset.view = mode === 'list' ? 'list' : 'gallery'
    syncSelection()
    for (const btn of views)
      btn.setAttribute('aria-pressed', btn.dataset.layout === root.dataset.view)
  }
  layout('gallery')
  try {
    layout(localStorage.getItem(layoutKey))
  } catch {}
  for (const btn of views)
    btn.onclick = () => {
      if (root.dataset.view === btn.dataset.layout) return
      layout(btn.dataset.layout)
      try {
        localStorage.setItem(layoutKey, root.dataset.view)
      } catch {}
      reveal(group)
    }
  function choose(id) {
    const target = all('.workGroup').find((s) => s.id === id)
    if (!target || target === group) return
    const animate = !!group
    group = target
    all('.workGroup').forEach((s) => (s.hidden = s !== group))
    for (const tab of tabs) {
      if (tab.dataset.folio === id) tab.setAttribute('aria-current', 'page')
      else tab.removeAttribute('aria-current')
    }
    // Move the unique entries into the active category, including Selected.
    rows = group.dataset.ids.split(' ').map((id) => entries.get(id))
    if (group === selected) {
      featured.append(...rows.slice(0, 3))
      extra.append(...rows.slice(3))
      syncSelection()
    } else group.append(...rows)
    if (animate) reveal(group)
  }
  function replace(hash) {
    try {
      history.replaceState(history.state, '', '#' + hash)
    } catch {}
  }
  function dismiss() {
    if (pop.open) pop.close()
    if (!page.open) return
    page.close()
    el('.projectNote').replaceChildren()
    el('.spreadMedia').replaceChildren()
    if (active && group.contains(active)) {
      const summary = active.querySelector('summary')
      summary.focus({ preventScroll: true })
      const bounds = summary.getBoundingClientRect()
      if (bounds.top < 0 || bounds.bottom > innerHeight)
        summary.scrollIntoView({ block: 'nearest' })
    }
    active = null
  }
  function closePage() {
    if (history.state?.folio) {
      history.back()
      return
    }
    dismiss()
    replace(group.id)
  }
  function zoom(image) {
    const content = image.cloneNode(true)
    content.removeAttribute('loading')
    pop.setAttribute('aria-label', image.alt)
    pop.querySelector('div').replaceChildren(content)
    pop.showModal()
  }
  function enlargements(scope) {
    for (const image of scope.querySelectorAll(
      '.samples img,.record img,.evidence img',
    )) {
      const action = document.createElement('button')
      action.type = 'button'
      action.className = 'inspect'
      action.setAttribute('aria-label', 'Enlarge ' + image.alt)
      if (image.closest('.record')) action.title = 'Enlarge certificate'
      image.replaceWith(action)
      action.append(image)
      action.onclick = () => zoom(image)
    }
  }
  // Example path over the tutorial screenshot. The underlying image remains
  // accessible at full size. Each dot sits at a tile centre in the 1280x714 still.
  function routeStudy(media) {
    const frame = media.querySelector('.inspect')
    const study = document.createElement('div')
    study.className = 'routeStudy'
    const trail = document.createElement('span')
    trail.className = 'trail'
    trail.innerHTML = `<svg viewBox="0 0 1280 714" aria-hidden="true">
      <path d="M462 158 497 212 532 264 568 318" stroke="#0b283a" stroke-width="13"/>
      <path d="M462 158 497 212 532 264 568 318" stroke="#ffe7a6" stroke-width="5"/>
      <circle cx="462" cy="158" r="10"/><circle cx="497" cy="212" r="10"/>
      <circle cx="568" cy="318" r="10"/><circle cx="532" cy="264" r="18" fill="#cd4b27"/>
      <path d="M525 257l14 14m0-14-14 14" stroke="#fffce9" stroke-width="5"/>
      <path class="returnLine" d="M579 319C688 336 657 229 563 256" stroke="#142e3e" stroke-width="8" stroke-dasharray="16 11"/>
      <path d="M577 240 560 257 585 264" stroke="#142e3e" stroke-width="8"/>
      <path d="M510 255 364 211H71" stroke="#fffce9" stroke-width="3"/>
      <text x="71" y="191">If you miss here</text>
      <path d="M645 310 773 385H1072" stroke="#fffce9" stroke-width="3"/>
      <text x="780" y="364">Jump back</text>
    </svg>`
    const toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.className = 'routeToggle'
    function trace(on) {
      toggle.textContent = on ? 'Hide example route' : 'Show example route'
      toggle.setAttribute('aria-pressed', on)
      trail.hidden = !on
    }
    toggle.onclick = () => trace(trail.hidden)
    trace(true)
    frame.replaceWith(study)
    frame.append(trail)
    study.append(frame, toggle)
  }
  function project(entry) {
    if (!rows.includes(entry)) return
    // Deep links and the next/previous keys can reach a folded project.
    // Its summary must be available for focus when the dialog closes.
    if (extra.hidden && extra.contains(entry)) {
      expanded = true
      syncSelection()
    }
    const title = entry.querySelector('.entryTitle').textContent
    const note = entry.querySelector('.folioBody').cloneNode(true)
    const media = note.querySelector('.samples')
    const role = entry.querySelector('.credit').textContent
    const context = note.querySelector('.context')
    // Keep the work's role visible exactly once.
    const credit = [
      role,
      ...context.textContent.split(' · ').filter((x) => x !== role),
    ]
    context.remove()
    const result = entry.querySelector('.placement')
    if (result) note.querySelector('.folioLinks').before(result.cloneNode(true))
    if (!note.querySelector('p')) {
      const line = document.createElement('p')
      line.textContent = entry.querySelector('.what').textContent
      note.prepend(line)
    }
    el('.byline').textContent = credit.join(' · ')
    el('#projectTitle').textContent = title
    el('.folioNumber').textContent =
      num(rows.indexOf(entry) + 1) + ' / ' + num(rows.length)
    el('.projectNote').replaceChildren(note)
    el('.spreadMedia').replaceChildren(media)
    page.dataset.id = entry.dataset.work
    active = entry
    enlargements(page)
    if (entry.dataset.work === 'project02') routeStudy(media)
    if (!page.open) page.showModal()
    page.scrollTop = 0
    reveal(el('.projectContents'))
  }
  function open(entry) {
    const fresh = !page.open
    project(entry)
    const address = group.id + '/' + entry.dataset.work
    if (fresh) {
      try {
        history.pushState({ folio: true }, '', '#' + address)
        return
      } catch {}
    }
    replace(address)
  }
  function step(delta) {
    open(rows[(rows.indexOf(active) + delta + rows.length) % rows.length])
  }
  page.oncancel = (event) => {
    event.preventDefault()
    closePage()
  }
  el('.dismiss').onclick = closePage
  page.onkeydown = (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
  }
  for (const b of all('[data-step]'))
    b.onclick = () => step(Number(b.dataset.step))
  for (const tab of tabs) {
    const id = tab.dataset.to.slice(1)
    tab.dataset.folio = id
    tab.removeAttribute('data-to')
    tab.removeAttribute('role')
    tab.onclick = () => {
      choose(id)
      replace(id)
    }
  }
  for (const entry of entries.values()) {
    const summary = entry.querySelector('summary')
    summary.setAttribute('aria-haspopup', 'dialog')
    summary.setAttribute('role', 'button')
    summary.onclick = (event) => {
      event.preventDefault()
      open(entry)
    }
  }
  // Reuse the native archive disclosures on small screens. On a wide
  // page the left index selects one list, without copying any records.
  const wide = matchMedia('(min-width: 761px)')
  const topics = all('.archiveGroup')
  const topicButtons = all('.topicIndex button')
  let currentTopic = 0
  function syncTopics() {
    topics.forEach((group, i) => {
      const active = i === currentTopic
      group.hidden = wide.matches && !active
      group.open = active
      topicButtons[i].setAttribute('aria-pressed', String(active))
    })
  }
  topics.forEach((section, i) => {
    section.addEventListener('toggle', () => {
      if (!wide.matches && section.open) currentTopic = i
    })
    topicButtons[i].onclick = () => {
      if (currentTopic === i) return
      currentTopic = i
      syncTopics()
      const list = el('.topicRecords')
      if (list.getBoundingClientRect().top < 0)
        el('#section-credentials').scrollIntoView({ block: 'start' })
      reveal(list)
    }
  })
  wide.addEventListener('change', syncTopics)
  syncTopics()
  const recordLinks = all('.recordSwitch button')
  function showRecords(archive) {
    el('.picks').hidden = archive
    el('#section-archive').hidden = !archive
    recordLinks.forEach((link, i) =>
      link.setAttribute('aria-pressed', String(!!i === archive)),
    )
  }
  recordLinks.forEach((link, i) => {
    const hash = link.dataset.to.slice(1)
    link.removeAttribute('data-to')
    link.removeAttribute('role')
    link.setAttribute('aria-controls', i ? 'section-archive' : 'highlights')
    link.onclick = () => {
      if (link.getAttribute('aria-pressed') === 'true') return
      showRecords(!!i)
      replace(hash)
      el('#section-credentials').scrollIntoView({ block: 'start' })
      reveal(el(i ? '.topicRecords' : '.recordList'))
    }
  })
  showRecords(false)
  enlargements(el('.otherWork'))
  pop.onclick = () => pop.close()
  pop.onclose = () => pop.querySelector('div').replaceChildren()
  function go(hash) {
    let [id, projectId] = hash.split('/')
    if (['credentials', 'other'].includes(id)) id = 'section-' + id
    if (id === 'section-models' || id === 'section-3d') {
      id = 'section-art'
      replace(id + (projectId ? '/' + projectId : ''))
    }
    if (!id || id === 'index') id = 'section-selected'
    if (!projectId || !entries.has(projectId)) dismiss()
    choose(id)
    if (!group) choose('section-selected')
    if (projectId && rows.includes(entries.get(projectId)))
      project(entries.get(projectId))
    else if (projectId) dismiss()
    else if (id === 'section-credentials' || id === 'section-archive') {
      showRecords(id === 'section-archive')
      el('#backgroundTitle').focus({ preventScroll: true })
      el('#section-credentials').scrollIntoView({ block: 'start' })
    } else if (['section-contact', 'section-other'].includes(id)) {
      const end = el('#' + id)
      if (end.matches('details')) end.open = true
      const focus = end.querySelector('summary') || end
      focus.focus({ preventScroll: true })
      end.scrollIntoView({ block: 'start' })
    }
  }
  root.classList.add('bound')
  if (!inline) {
    const route = () => go(location.hash.slice(1))
    window.addEventListener('hashchange', route)
    route()
  }
  return {
    go,
    dismiss,
    current: () => group.id + (active ? '/' + active.dataset.work : ''),
  }
}
