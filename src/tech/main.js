import { stages, cases, ticket, rowAt, parseRoute, pathFor } from './case.mjs'
import { printer } from './printer.js'
import { lcd } from './display.js'

const $ = (s) => document.querySelector(s)
const player = $('#player'),
  display = $('#display'),
  switcher = $('#switch'),
  preview = $('dialog')
const articles = [...document.querySelectorAll('.study')]
const picks = [...document.querySelectorAll('.pick')]
const buttons = [...document.querySelectorAll('[data-input]')]
const mobile = matchMedia('(max-width:800px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const defaultTitle = document.title
let device,
  active = null,
  study,
  chapters = [],
  stage = 0,
  variant = 0,
  cover = null,
  requested,
  scrollFrame,
  scrollEnd

function showCover(c) {
  if (active) return
  cover = c
  for (const pick of picks) pick.classList.toggle('highlight', cases[pick.dataset.project] === c)
  const launch = $('.launch')
  launch.textContent = c ? 'Open ' + c.short : 'Preview projects'
  launch.href = pathFor(c || cases[0])
  if (!device || player.classList.contains('flat')) lcd(display, 0, 0, 0, c)
  device?.show(0, 0, 0, c)
}
for (const pick of picks) {
  const show = () => showCover(cases[pick.dataset.project])
  pick.onpointerenter = (e) => {
    if (e.pointerType !== 'touch') show()
  }
  pick.onfocus = show
}

function paint(n, progress, force = false) {
  if (stage !== n || force) {
    $('#index').textContent =
      String(n + 1).padStart(2, '0') + ' / ' + String(stages.length).padStart(2, '0')
    $('#title').textContent = stages[n][1]
    $('#chapter').value = String(n)
    buttons[0].disabled = n === 0
    buttons[1].setAttribute('aria-label', n === stages.length - 1 ? 'All projects' : 'Next chapter')
    stage = n
    if (!device || player.classList.contains('flat')) lcd(display, n, variant, 0, active)
  }
  device?.show(n, variant, progress, active)
}
function watch() {
  scrollFrame = 0
  if (!active || preview.open) return
  const point = (innerHeight + (mobile.matches ? player.offsetHeight : 0)) * 0.49
  const top = chapters[0].getBoundingClientRect().top
  let i = 0
  for (let j = 1; j < chapters.length; j++)
    if (chapters[j].getBoundingClientRect().top <= point) i = j
  if (i !== stage && requested === undefined && parseRoute(location.hash))
    history.replaceState(null, '', pathFor(active, i))
  paint(i, Math.min(1, Math.max(0, -top / Math.max(1, chapters[0].offsetHeight * 0.8))))
}
function schedule() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(watch)
  clearTimeout(scrollEnd)
  scrollEnd = setTimeout(() => {
    requested = undefined
  }, 220)
}

function choose() {
  variant = Number(study.querySelector('input:checked').value)
  const [message, result] = active.samples[variant]
  study.querySelector('.message').textContent = message
  study.querySelector('.result').textContent = result
  if (!device || player.classList.contains('flat')) lcd(display, stage, variant, 0, active)
  device?.show(stage, variant, stage ? 1 : 0, active)
}
function selectRow(n) {
  if (!active || stage !== 3) return
  study.querySelectorAll('input')[n === variant ? 0 : n].checked = true
  choose()
}
for (const el of document.querySelectorAll('.options input')) el.onchange = choose

function setProject(project) {
  const previous = active
  active = project
  document.body.classList.toggle('browsing', !active)
  $('#projects').hidden = !!active
  for (const article of articles) article.hidden = article.dataset.case !== active?.slug
  switcher.value = active?.slug || ''
  buttons[0].setAttribute('aria-label', active ? 'Previous chapter' : 'Previous project')
  buttons[1].setAttribute('aria-label', active ? 'Next chapter' : 'Next project')
  buttons[0].disabled = false
  document.title = defaultTitle
  stage = 0
  if (active) {
    study = articles.find((a) => !a.hidden)
    chapters = [...study.querySelectorAll('.intro,.chapter')]
    $('#selected').textContent = active.short
    document.title = study.querySelector('.case-title').textContent + ' — ' + defaultTitle
    choose()
  } else {
    chapters = []
    showCover(previous)
  }
}

// Project changes keep the current chapter. Only moves within one story animate.
function navigate(hash, { historyMode = 'push', focus = false } = {}) {
  const route = parseRoute(hash)
  const footer = ['#credentials', '#contact'].includes(hash)
  const project = route?.project || null
  const changed = active !== project
  const instant = changed || historyMode === 'restore' || reduced.matches
  const behavior = instant ? 'instant' : 'smooth'
  requested = undefined
  if (preview.open) {
    preview.onclose = null
    preview.close()
  }
  if (historyMode !== 'restore' && hash !== location.hash)
    history[historyMode + 'State'](null, '', hash)
  if (changed || !document.body.classList.contains('ready')) setProject(project)
  document.body.classList.add('ready')
  const n = route?.stage || 0
  const target = footer ? $(hash) : active ? chapters[n] : $('#projects')
  if (active) {
    requested = n
    if (instant) paint(n, n ? 1 : 0, true)
  }
  if (focus) {
    target.tabIndex = -1
    target.focus({ preventScroll: true })
  }
  if (footer || n) target.scrollIntoView({ block: 'start', behavior })
  else window.scrollTo({ top: 0, behavior })
  schedule()
}
$('#chapter').onchange = (e) =>
  navigate(pathFor(active, Number(e.target.value)), { historyMode: 'replace' })
switcher.onchange = () => {
  const next = cases.find((c) => c.slug === switcher.value)
  navigate(next ? pathFor(next, stage) : '#projects', { focus: !next })
}
// The print stylesheet temporarily collapses the document to one ticket.
function openTicket() {
  const top = window.scrollY
  const hash = location.hash
  preview.onclose = () => {
    if (location.hash === hash) window.scrollTo({ top, behavior: 'instant' })
  }
  const c = active || cover
  const fields = $('#fields')
  fields.replaceChildren()
  function field(name, value, id) {
    const dt = document.createElement('dt'),
      dd = document.createElement('dd')
    dt.textContent = name
    dd.textContent = value
    if (id) dd.id = id
    fields.append(dt, dd)
  }
  $('#ticketTitle').textContent = c?.short || 'Portfolio'
  $('#slipLabel').textContent = 'Sebastian Abe Santoso'
  if (!c) {
    $('#slipText').textContent = 'Selected projects'
    for (const p of cases) field(p.short, p.tag)
    $('#verdict').textContent = location.origin + location.pathname
  } else {
    const choice = active ? variant : 0
    const sample = c.samples[choice]
    $('#slipText').textContent = sample[0]
    if (c.slug === 'nyatet') {
      const order = ticket(choice)
      field('Preparation', order.english, 'prep')
      field('SKU', order.sku || 'Pending', 'sku')
      $('#verdict').textContent = order.sku
        ? 'Matched. Ready for seller review.'
        : 'Ask the buyer which preparation they want.'
    } else {
      field('Example', sample[2])
      field('Result', sample[3])
      $('#verdict').textContent = sample[1]
    }
  }
  preview.showModal()
}
for (const button of document.querySelectorAll('.preview')) button.onclick = openTicket
preview.onclick = (e) => {
  if (e.target !== preview) return
  const r = preview.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    preview.close()
}
$('#print').onclick = () => window.print()

function move(delta) {
  if (!delta) return openTicket()
  if (!active) {
    const i = cover ? cases.indexOf(cover) : delta > 0 ? -1 : 0
    return showCover(cases[(i + delta + cases.length) % cases.length])
  }
  const n = (requested ?? stage) + delta
  if (n < 0 || n > stages.length) return
  if (n === stages.length) return navigate('#projects', { focus: true })
  navigate(pathFor(active, n), { historyMode: 'replace' })
}
function input(action) {
  device?.press(action)
  move(action)
}
for (const b of buttons) b.onclick = () => input(Number(b.dataset.input))
display.onclick = (e) => {
  if (!active || stage !== 3) return input(1)
  const row = rowAt((e.offsetY * display.height) / display.clientHeight)
  if (row) selectRow(row)
  else openTicket()
}
player.onkeydown = (e) => {
  if (
    e.target.tagName === 'SELECT' ||
    !['ArrowLeft', 'ArrowRight'].includes(e.key) ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return
  e.preventDefault()
  input(e.key === 'ArrowLeft' ? -1 : 1)
}
const menu = $('.editions')
document.addEventListener('click', (e) => {
  const a = e.target.closest('a')
  if (!menu.contains(e.target) || a) menu.open = false
  if (
    !a ||
    e.defaultPrevented ||
    e.button !== 0 ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey ||
    !a.getAttribute('href')?.startsWith('#')
  )
    return
  e.preventDefault()
  if (a.matches('.launch') && !cover) return move(1)
  navigate(a.hash, { focus: true })
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
document.body.classList.remove('static')
if (window.THREE) {
  try {
    device = printer($('#hardware'), display, move, selectRow)
  } catch (error) {
    console.warn('Using the flat project display.', error)
  }
}
if (!device) player.classList.add('flat')
history.scrollRestoration = 'manual'
const restore = () => navigate(location.hash, { historyMode: 'restore' })
window.addEventListener('popstate', restore)
window.addEventListener('pageshow', () => {
  if (active) choose()
})
window.addEventListener('scroll', schedule, { passive: true })
window.addEventListener('resize', schedule)
new ResizeObserver(schedule).observe($('.layout'))
restore()
