import { clamp, stages } from './journey.mjs'
import works from '../../data/works.json'
import { studies } from '../../data/folio.json'
import { contact, email } from '../index-view.js'
import { mountProjectBrowser } from '../laptop/browser.mjs'
import { projectIcon } from '../laptop/icons.mjs'
import { createGameControls } from '../console/controls.mjs'
import { createStudio } from './scene.js'

const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)]
const paths = {
  desk: 'M2 11h20M4 11v9m16-9v9M7 11V4h10v7M4 15h16',
  down: 'M12 3v17M5 13l7 7 7-7',
  pause: 'M8 5v14M16 5v14',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  boat: 'M2 12l4 7h12l4-7H2l10-8 6 8M12 4v12M3 22h18',
  moon: 'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  out: 'M5 19 19 5M6 5h13v13',
  back: 'M21 12H3m8-8-8 8 8 8',
  close: 'M5 5l14 14M5 19 19 5',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  pad: 'M7 6h10q3 0 4 5l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-5 4-5ZM6 11h4M8 9v4m7-1h.2m2.8-2h.2',
  medal: 'M16 14l2 8-6-3-6 3 2-8M18.5 9a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM10 9l1.5 1.5L14 8',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  pencil: 'M3 21l1-5L17 3q4-1 4 4L8 20zM14 6l4 4M4 16l4 4',
  cube: 'M3 7l9-5 9 5v10l-9 5-9-5V7l9 5 9-5m-9 5v10',
  color:
    'M12 3a9 9 0 1 0 0 18c3 0 0-5 3-5h2C24 16 22 3 12 3ZM7 10h.5M10 7h.5M15 8h.5m1 4h.5M7 14h.5',
  rig: 'M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-2-2V6m-2 7-4 4m8-4 4 4M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  play: 'M6 3l15 9L6 21z',
  rotate: 'M15 6c9 1 10 9-2 11-13 1-15-8-5-10m-3-3 4 3-3 4m9 3-3 3 4 3',
}
const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[k] + '"/></svg>'
all('[data-i]').forEach((el) => (el.outerHTML = icon(el.dataset.i)))
const canvas = $('#desk'),
  pins = all('[data-pin]'),
  body = document.body,
  popup = $('#popup'),
  content = $('#content')
const reduced = matchMedia('(prefers-reduced-motion:reduce)'),
  rest = () => reduced.matches
const screen = $('#screen'),
  back = $('#back'),
  studio = $('#studio'),
  detail = $('#detail')
const items = Object.fromEntries(
  ['software', 'art', 'games'].map((k) => [k, works.filter((p) => p.section === k)]),
)
const model = items.art.filter((p) => p.mount === 'figure')
const selected = { art: 0, software: 0, games: 0 }
let mode = 'texture',
  kind = '',
  mo = false,
  shot = 0,
  engine,
  expanded = false,
  drag
const current = () => items[kind]?.[selected[kind]]
function say(text) {
  $('#announce').textContent = text
}
function fail(err) {
  if (err) console.warn(err)
  if (!loading.inert) reveal()
  $('header').inert = true
  $('main').inert = true
  body.classList.add('error')
  $('#fallback').hidden = false
  detail.hidden = true
  screen.inert = true
  screen.style.opacity = 0
  engine?.pause(true)
}
function jump(id) {
  location.hash = id
}
function exit() {
  history.replaceState(null, '', location.pathname + location.search + '#overview')
  route()
  overviewButton.focus({ preventScroll: true })
}
back.onclick = exit
function openPopup(label, child) {
  popup.setAttribute('aria-label', label)
  content.replaceChildren(child)
  popup.showModal()
  engine?.pause(true)
}
function closePopup() {
  if (!popup.open) return
  popup.close()
  if (expanded) {
    expanded = false
    browser.expanded(false)
    $('main').append(screen)
    browser.focus()
  }
  content.replaceChildren()
  engine?.pause(false)
  if (location.hash === '#contact')
    history.replaceState(null, '', location.pathname + location.search)
}
popup.oncancel = (e) => {
  e.preventDefault()
  closePopup()
}
$('.close').onclick = closePopup
popup.onclick = (e) => {
  if (e.target === popup || e.target.tagName === 'IMG') closePopup()
}
function contactCard() {
  const el = document.createElement('section')
  el.className = 'postcard'
  el.innerHTML =
    '<small>BANJARMASIN, INDONESIA</small><h2>Say hello</h2><p>I’m Abe. I draw characters, design games and write software.</p>'
  for (const [name, href] of [[email, 'mailto:' + email], ...contact]) {
    const a = document.createElement('a')
    a.href = href
    a.textContent = name
    if (href.startsWith('https')) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    a.insertAdjacentHTML('beforeend', icon('out'))
    el.append(a)
  }
  openPopup('Contact Sebastian Abe Santoso', el)
}
$('#contact').onclick = (e) => {
  e.preventDefault()
  contactCard()
}
function enlarge() {
  const work = current(),
    source = work?.image || work?.shots?.[shot]
  if (!source) return
  const img = new Image()
  img.src = source
  img.alt = work.title
  if (work.medium === 'Pixel art') img.className = 'pixel'
  openPopup(work.title, img)
}
function expand() {
  if (expanded) return closePopup()
  expanded = true
  screen.inert = false
  browser.expanded(true)
  openPopup('Software projects', screen)
  browser.focus()
}
const browser = mountProjectBrowser(screen, {
  projects: items.software.map((p, i) => {
    const [heading, subtitle, rows] = studies[p.id] || []
    return {
      ...p,
      heading,
      subtitle,
      rows,
      linkLabel: 'GitHub',
      tint: ['#bce4ce', '#f9ceb3', '#ded4fb', '#c4ddf0', '#bde4e8'][i],
    }
  }),
  icon: projectIcon,
  onExpand: expand,
  reduced: rest,
  onSelect: (p) => jump(p.id),
})
const games = createGameControls({
  games: items.games,
  current: () => ({ id: current()?.id, shot }),
  select: (p) => jump(p.id),
  showShot(i) {
    shot = i
    display()
  },
  enlarge,
  feedback(action) {
    engine.desk.pad.press(action)
    engine.wake(340)
  },
})
function display(direction) {
  const w = current()
  if (!w) return
  const { desk } = engine
  const i = selected[kind],
    n = items[kind].length
  $('#medium').textContent = [w.medium || w.role || kind, w.year].filter(Boolean).join('  /  ')
  $('h2').textContent = w.title
  $('#detail p').textContent = w.note
  $('.browse span').textContent = [i + 1, n].map((v) => String(v).padStart(2, '0')).join(' / ')
  $('#details').scrollTop = 0
  const links = $('#links')
  links.replaceChildren()
  function action(label, fn, url) {
    const el = document.createElement(url ? 'a' : 'button')
    el.textContent = label
    if (url) {
      el.href = url
      el.target = '_blank'
      el.rel = 'noopener noreferrer'
      el.insertAdjacentHTML('beforeend', icon('out'))
    } else el.onclick = fn
    links.append(el)
  }
  if (kind === 'art') {
    desk.album.show(i, direction)
    action('Full image', enlarge)
    if (w.mount === 'figure') action('Inspect model', () => jump(w.id))
  } else if (kind === 'games') {
    desk.pad.display(w.shots?.[shot], w.title)
    if (w.shots?.length) {
      action('Still ' + (shot + 1) + ' / ' + w.shots.length + ' →', () => games.send('forward'))
      action('Enlarge', enlarge)
    }
  } else {
    browser.show(w.id)
    desk.pc.display(w.id)
    action('Expand screen', expand)
  }
  if (w.link)
    action(
      kind === 'software' ? 'GitHub' : w.link.includes('itch.io') ? 'Play on itch.io' : 'Project',
      null,
      w.link,
    )
  if (kind === 'games' && w.id === 'project02')
    action('Example route', null, 'work.html#section-games/project02')
  say(w.title)
  engine.wake(480)
}
const modes = all('[data-mode]'),
  clips = all('[data-clip]')
const overviewButton = $('#showDesk')
const player = $('#player')
let overview = false,
  lastMode,
  unlocked = false,
  taps = 0,
  lastTap = 0
const range = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
const amount = () => 4 * clamp(scrollY / range())
function playback() {
  const { clip, paused } = engine.state
  $('#motion').innerHTML = icon(paused ? 'play' : 'pause')
  $('#motion').setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion')
  $('#motion').title = paused ? 'Play motion' : 'Pause motion'
  for (const b of clips) {
    b.hidden = b.dataset.clip === 'break' && !unlocked
    b.setAttribute('aria-pressed', String(clip === b.dataset.clip))
  }
}
function chooseClip(name) {
  if (name === 'break') unlocked = true
  engine.play(name)
  playback()
  say(name === 'break' ? 'Breakdance unlocked' : name)
}
function progress(position, next) {
  $('#track').style.setProperty('--travel', position / 4)
  if (next === lastMode) return
  taps = 0
  mode = lastMode = next
  const end = mode === 'animate'
  body.classList.toggle('editing', mode === 'rig' || end)
  body.classList.toggle('drawing', mode === 'concept')
  $('#pose').hidden = mode !== 'rig'
  player.hidden = !end
  const intro = mode === 'concept'
  $('#hint').innerHTML = intro
    ? icon('down') + '<span>Scroll to build</span>'
    : icon('rotate') + '<span>Drag to rotate</span>'
  for (const b of modes) b.setAttribute('aria-pressed', String(b.dataset.mode === mode))
  $('#hero small').textContent = overview
    ? 'Character study'
    : '0' + (stages.indexOf(mode) + 1) + ' / 05  ·  ' + (end ? 'Motion' : mode)
}
function refresh() {
  const tour = !kind && !overview
  body.classList.toggle('inspect', !!kind)
  body.classList.toggle('overview', overview)
  $('.signature').hidden = !!kind
  back.hidden = !kind
  overviewButton.hidden = !!kind
  overviewButton.innerHTML = overview ? icon('pencil') + 'Workflow' : icon('desk') + 'Explore desk'
  overviewButton.setAttribute('aria-label', overview ? 'Return to workflow' : 'Explore desk')
  $('#pins').inert = !overview
  detail.hidden = !kind
  studio.hidden = !!kind
  $('h1').textContent = mo ? 'Mo Chi' : 'Ayu'
  playback()
  lastMode = null
  if (!tour) progress(2, 'texture')
  if (tour) engine.seek(amount(), true)
  engine.focus(kind, tour)
}
function resume() {
  if (!overview) return
  overview = false
  history.replaceState(null, '', location.pathname + location.search)
  refresh()
}
function setMode(next) {
  resume()
  const top = Math.round((range() * stages.indexOf(next)) / 4)
  window.scrollTo({ top, behavior: rest() ? 'instant' : 'smooth' })
  say($('h1').innerText + ' · ' + next)
}
function readScroll() {
  if (kind || popup.open || body.classList.contains('error')) return
  if (overview) {
    if (Math.abs(amount() - engine.state.target) < 0.003) return
    resume()
  }
  engine.seek(amount())
}
function setCharacter(next) {
  if (mo === next) return
  mo = next
  engine.choose(mo)
  $('h1').textContent = mo ? 'Mo Chi' : 'Ayu'
  say($('h1').textContent)
}
const destinations = { index: '', credentials: '#section-credentials', other: '#section-other' }
let direction
function route() {
  const id = location.hash.slice(1)
  if (popup.open && !(expanded && items.software.some((p) => p.id === id))) closePopup()
  if (id === 'contact') {
    if (body.classList.contains('ready')) contactCard()
    else refresh()
    return
  }
  if (id.startsWith('section-') || Object.hasOwn(destinations, id)) {
    location.replace('work.html' + (id.startsWith('section-') ? '#' + id : destinations[id]))
    return
  }
  const book = id.startsWith('book/')
  const w = works.find((p) => p.id === (book ? id.slice(5) : id))
  if (w?.section === 'other') {
    location.replace('work.html#section-other')
    return
  }
  const viewModel = w?.mount === 'figure' && !book
  const prev = kind
  kind = viewModel ? '' : w?.section || (Object.hasOwn(items, id) ? id : '')
  overview = !kind && id === 'overview'
  if (!kind) {
    if (viewModel) setCharacter(w.id === 'piece4')
    if (viewModel || ['ayu', '3d', 'models'].includes(id)) {
      body.classList.remove('inspect')
      window.scrollTo({ top: Math.round(range() / 2), behavior: 'instant' })
    }
  } else {
    if (w) selected[kind] = items[kind].indexOf(w)
    mode = 'texture'
    shot = 0
    if (prev !== kind) back.hidden = false
    display(direction)
  }
  direction = undefined
  refresh()
  if (prev !== kind && kind) back.focus({ preventScroll: true })
}
function change(d) {
  if (!kind) {
    setCharacter(!mo)
    if (!overview && location.hash) history.replaceState(null, '', '#' + model[+mo].id)
    return
  }
  if (kind === 'games') return games.send(d > 0 ? 'next' : 'prev')
  const a = items[kind],
    i = (selected[kind] + d + a.length) % a.length
  direction = d
  jump((kind === 'art' ? 'book/' : '') + a[i].id)
}
function lighting() {
  const state = engine.state
  state.night = !state.night
  $('#light').setAttribute('aria-pressed', String(state.night))
  $('#light').innerHTML = icon(state.night ? 'sun' : 'moon')
  engine.wake(950)
}
function tap(hit) {
  if (kind === 'games') return games.send(hit)
  if (kind === 'art') {
    if (hit === 'view') return enlarge()
    if (hit === 'next' || hit === 'prev') change(hit === 'next' ? 1 : -1)
    return
  }
  if (kind === 'software') {
    if (hit?.startsWith('key:')) browser.select(Number(hit.slice(4)))
    else if (hit === 'next' || hit === 'prev') browser.step(hit === 'next' ? 1 : -1)
    return
  }
  if (hit === 'light') return lighting()
  if (hit === 'turn') {
    if (!overview && mode === 'animate') {
      const now = performance.now()
      taps = now - lastTap < 600 ? taps + 1 : 1
      lastTap = now
      if (taps === 3) {
        chooseClip('break')
        taps = 0
      }
      return
    }
    if (overview) jump(model[+mo].id)
    else if (mode === 'texture') exit()
    else setMode('texture')
    return
  }
  if (hit && pins.some((p) => p.dataset.pin === hit))
    pins.find((p) => p.dataset.pin === hit).click()
}
function bind() {
  all('[data-change]').forEach((b) => (b.onclick = () => change(+b.dataset.change)))
  all('[data-mode]').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)))
  $('#light').onclick = lighting
  overviewButton.onclick = () => (overview ? resume() : exit())
  for (const b of clips) b.onclick = () => chooseClip(b.dataset.clip)
  $('#motion').onclick = () => {
    engine.state.paused = !engine.state.paused
    playback()
    engine.wake()
  }
  window.addEventListener('scroll', readScroll, { passive: true })
  window.addEventListener('resize', () => {
    if (kind || overview) return
    window.scrollTo({ top: (engine.state.target * range()) / 4, behavior: 'instant' })
    engine.seek(amount(), true)
  })
  $('#angle').oninput = (e) => {
    engine.state.tilt = (Number(e.target.value) * Math.PI) / 180
    engine.wake()
  }
  $('#reset').onclick = () => {
    $('#angle').value = 0
    engine.state.tilt = 0
    engine.state.yaw = 0.22
    engine.wake()
  }
  reduced.onchange = () => {
    if (reduced.matches) {
      engine.state.paused = true
      refresh()
    }
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = {
      x: e.clientX,
      y: e.clientY,
      spin: engine.state.yaw,
      hit: engine.pick(e.clientX, e.clientY),
    }
  }
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return
    if (drag) {
      const dx = e.clientX - drag.x
      if (
        !kind &&
        mode !== 'concept' &&
        (e.pointerType !== 'touch' || Math.abs(dx) > Math.abs(e.clientY - drag.y))
      )
        engine.state.yaw = drag.spin + dx * 0.012
      if (kind === 'art' && Math.abs(dx) > 7 && !rest())
        engine.desk.album.drag(-dx / Math.min(500, innerWidth * 0.6))
      engine.wake()
    } else if (e.pointerType !== 'touch') {
      engine.hover(e.clientX, e.clientY)
      const hit = engine.pick(e.clientX, e.clientY)
      canvas.style.cursor = hit ? 'pointer' : kind ? 'default' : 'grab'
      pins.forEach((pin) => pin.classList.toggle('hover', hit === pin.dataset.pin))
    }
  }
  canvas.onpointerleave = () => pins.forEach((p) => p.classList.remove('hover'))
  canvas.onpointerup = (e) => {
    if (!drag || !e.isPrimary) return
    const { x, y, hit } = drag
    drag = null
    const dx = e.clientX - x,
      dy = e.clientY - y
    if (Math.hypot(dx, dy) < 8) return tap(hit)
    if (kind && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) change(dx > 0 ? -1 : 1)
    else if (kind === 'art') engine.desk.album.cancel()
  }
  canvas.onpointercancel = () => {
    drag = null
    engine.desk.album.cancel()
    engine.wake()
  }
  window.onhashchange = route
  document.addEventListener('keydown', (e) => {
    if (!loading.inert) return
    if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      if (popup.open) closePopup()
      else if (overview) resume()
      else exit()
      return
    }
    if (popup.open || e.target.matches('input')) return
    if (!kind && !overview && mode === 'animate' && e.key.toLowerCase() === 'b' && !e.repeat) {
      chooseClip('break')
      return
    }
    if (kind === 'software' && browser.key(e)) return
    if (kind === 'games') return games.key(e)
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      const d = e.key === 'ArrowRight' ? 1 : -1
      if (kind) change(d)
      else {
        engine.state.yaw += d * 0.39
        engine.wake()
      }
    }
  })
}
const loading = $('#loading')
const label = loading.querySelector('[role=status]')
const meter = loading.querySelector('[role=progressbar]')
// Five completed steps, from the JS bundle through the first fully drawn frame.
// No timer-driven progress or minimum wait for visitors with a warm cache.
function loaded(step) {
  if (loading.inert) return
  const percent = step * 20
  const messages = [
    'Opening the studio',
    'Setting up the desk',
    'Loading the model',
    'Preparing the sketches',
    'Rendering the desk',
    'Ready',
  ]
  label.textContent = messages[step]
  label.nextElementSibling.textContent = percent + '%'
  meter.setAttribute('aria-valuenow', percent)
  meter.firstElementChild.style.transform = 'scaleX(' + step / 5 + ')'
}
function reveal() {
  loading.inert = true
  $('header').inert = false
  $('main').inert = false
  if (!rest()) {
    loading.addEventListener('transitioncancel', () => {
      if (rest()) loading.remove()
    })
    loading.addEventListener('transitionend', (e) => {
      if (e.target === loading && e.propertyName === 'opacity') loading.remove()
    })
  } else loading.remove()
}
async function start() {
  history.scrollRestoration = 'manual'
  loaded(1)
  // Give the loader a paint before building procedural meshes and textures.
  await new Promise(requestAnimationFrame)
  engine = createStudio(canvas, screen, pins, items, {
    rest,
    fail,
    progress,
    playback,
    loaded,
    expanded: () => expanded,
    ready() {
      loaded(5)
      requestAnimationFrame(() => {
        if (body.classList.contains('error')) return
        body.classList.add('ready')
        reveal()
        if (location.hash === '#contact') contactCard()
      })
    },
  })
  loaded(2)
  mo = location.hash === '#piece4'
  engine.choose(mo)
  bind()
  route()
}
start().catch(fail)
