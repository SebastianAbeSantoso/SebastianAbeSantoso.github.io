import { bindFolio } from './folio.js'
import { installInterface } from './interface.js'
import { previews } from './previews.js'
import { studio } from './scene.js'
import { memory, save, chosen, remember, mounted } from './memory.js'
import { createAudioEngine } from './audio.js'
import {
  groups,
  contact,
  email,
  indexView,
  external,
  arrow,
  esc,
} from './index-view.js'
import works from '../data/works.json'
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
window.__aq?.set(0.6)
const asset = (p) => window.FILES?.[p] || p
const audio = createAudioEngine(),
  viewer = $('#viewer'),
  zoom = $('#zoom'),
  catalog = $('#catalog'),
  guide = $('#guide')
const light = $('#light'),
  sound = $('#sound'),
  motion = $('#motion'),
  body = document.body
installInterface()
const restPreference = matchMedia('(prefers-reduced-motion:reduce)')
let paused = restPreference.matches || memory.motionOff,
  scene,
  work,
  items,
  pos = 0,
  shot = 0,
  fromIndex = false,
  previous,
  turn = 0
const rest = () => paused
const postcard = {
  id: 'contact',
  title: 'Say hello',
  section: 'contact',
  image: 'art/Stairs.jpg',
  ratio: 0.8,
}
const makeSvg = (d) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'
const prev = makeSvg('M21 12H3m8-8-8 8 8 8'),
  next = makeSvg('M3 12h18M13 4l8 8-8 8')
const sections = ['art', 'games', 'software']
const two = (n) => String(n).padStart(2, '0')
function control(el, title, html) {
  el.setAttribute('aria-label', title)
  if (html) el.innerHTML = html
}
function time() {
  $('time').textContent =
    new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Makassar',
    }) + ' WITA'
}
time()
setInterval(time, 15000)
function sync() {
  const night = body.classList.contains('night')
  body.classList.toggle('paused', paused)
  control(
    motion,
    paused ? 'Play motion' : 'Pause motion',
    paused ? makeSvg('M6 4v16l13-8Z') : makeSvg('M8 5v14M16 5v14'),
  )
  control(
    light,
    night ? 'Switch to sunlight' : 'Switch to moonlight',
    night
      ? makeSvg(
          'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
        )
      : makeSvg('M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM18 3v6m-3-3h6'),
  )
  light.setAttribute('aria-pressed', night)
  scene?.refresh()
}
light.onclick = () => {
  body.classList.toggle('night')
  memory.night = body.classList.contains('night')
  save()
  audio.playChime(body.classList.contains('night') ? 392 : 660)
  sync()
}
motion.onclick = () => {
  paused = !paused
  memory.motionOff = paused
  save()
  sync()
}
restPreference.onchange = (e) => {
  paused = e.matches || memory.motionOff
  sync()
}
sound.onclick = () => {
  const enabled = audio.toggle()
  control(sound, enabled ? 'Mute sound' : 'Enable sound')
  sound.setAttribute('aria-pressed', enabled)
  if (enabled && !paused) {
    const drop = document.createElement('b')
    sound.append(drop)
    drop.onanimationend = () => drop.remove()
  }
}
document.addEventListener('visibilitychange', () => audio.visibility?.())
const objects = {
  games: 'Games',
  art: 'Art',
  software: 'Software',
  ayu: mounted('figure').title,
  contact: 'Contact',
  light: 'Day / night',
}
function highlight(id = '') {
  if (id === 'ayu') id = 'art'
  for (const a of $$('[data-item]'))
    a.classList.toggle('active', a.dataset.item === id)
}
function choose(k) {
  if (k === 'light') return light.click()
  location.hash =
    k === 'ayu' ? mounted('figure').id : k === 'art' ? mounted('print').id : k
}
function labels(force) {
  const active = body.classList.toggle('labeled', force)
  guide.setAttribute('aria-pressed', active)
  guide.querySelector('span').textContent = active
    ? 'Hide objects'
    : 'Show objects'
  scene?.refresh()
}
guide.onclick = () => labels()
for (const [key, name] of Object.entries(objects)) {
  const b = document.createElement('button')
  b.dataset.pin = key
  b.textContent = name
  b.onclick = () => choose(key)
  $('#tags').append(b)
}
for (const el of $$('[data-item]')) {
  el.insertAdjacentHTML('beforeend', arrow)
  for (const type of ['mouseenter', 'focus'])
    el.addEventListener(type, () =>
      scene?.hover(
        el.dataset.item === 'art' && chosen('art').mount === 'figure'
          ? 'ayu'
          : el.dataset.item,
      ),
    )
  for (const type of ['mouseleave', 'blur'])
    el.addEventListener(type, () => scene?.hover(''))
}
previews(asset, rest)
body.classList.toggle('night', memory.night)
sync()
function startLake() {
  if (scene || body.classList.contains('static')) return
  try {
    scene = studio({
      asset,
      choose,
      rest,
      score: (i) =>
        audio.playChime([329.63, 659.26, 493.88, 587.33, 783.99, 392][i], 0.09),
      highlight,
    })
  } catch (e) {
    console.warn('Showing the still lake.', e)
    body.classList.add('static')
    window.__aq?.done(true)
  }
}
$('#play').onclick = () => {
  labels(false)
  scene?.play()
}
$('#skip').onclick = () => scene?.stop()
if (window.FILES) $('#index').dataset.to = '#index'
$('.back').insertAdjacentHTML('afterbegin', prev)
$('#sections').innerHTML = sections
  .map(
    (k) =>
      '<button type="button" data-to="#' + k + '">' + groups[k] + '</button>',
  )
  .join('')
const sequence = (k) => works.filter((w) => w.section === k)
function advance(d) {
  if (!items?.length || items.length < 2) return
  const to = items[(pos + d + items.length) % items.length]
  turn = d
  location.hash = to.id
}
function media() {
  return work?.shots?.[shot] || work?.image
}
function full() {
  if (!media()) return
  const img = $('#zoom img')
  img.src = asset(media())
  img.alt = work.title
  img.className = work.medium === 'Pixel art' ? 'pixel' : ''
  zoom.showModal()
}
zoom.onclick = () => zoom.close()
zoom.onclose = () => {
  scene?.refresh()
}
function drawStage(reveal = true, delay = 0) {
  const s = work.section,
    model = work.mount === 'figure',
    shots = work.shots || []
  const still = !scene || body.classList.contains('static')
  $('#stage').classList.toggle('still', still)
  if (still) {
    $('#still').innerHTML = media()
      ? '<button id="stillImage"><img draggable="false" src="' +
        asset(media()) +
        '" alt="' +
        esc(work.title) +
        '"></button>'
      : work.screen
        ? '<pre>' + esc(work.screen.join('\n')) + '</pre>'
        : '<div class="titleCard">' + esc(work.title) + '</div>'
    if ($('#stillImage')) $('#stillImage').onclick = full
  }
  const tools = $('#tools')
  tools.innerHTML =
    (model && !still
      ? '<button id="left" aria-label="Turn left">' +
        prev +
        '</button><span>Drag to turn</span><button id="right" aria-label="Turn right">' +
        next +
        '</button><button id="wire" aria-pressed="false">Mesh</button>'
      : '') +
    (shots.length > 1
      ? '<div class="film">' +
        shots
          .map(
            (path, i) =>
              '<button aria-label="Screenshot ' +
              (i + 1) +
              '" data-shot="' +
              i +
              '" aria-pressed="' +
              (shot === i) +
              '"><img draggable="false" alt="" src="' +
              asset(path) +
              '"></button>',
          )
          .join('') +
        '</div>'
      : '') +
    (media()
      ? '<button id="open">' +
        makeSvg('M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7') +
        (model ? 'Render' : 'Full image') +
        '</button>'
      : '') +
    (s === 'software'
      ? '<span>' +
        (work.id === 'project05'
          ? 'Annotated example · offline order parser'
          : 'Project notes') +
        '</span>'
      : '')
  if (!still) scene.focus(work, turn)
  if ($('#wire')) {
    const pose = memory.poses[work.id]
    $('#wire').setAttribute('aria-pressed', pose.mesh)
    $('#wire').onclick = (e) => {
      pose.mesh = !pose.mesh
      save()
      e.currentTarget.setAttribute('aria-pressed', pose.mesh)
      scene.pose(pose.yaw, pose.mesh)
    }
    $('#left').onclick = () => rotate(-0.4)
    $('#right').onclick = () => rotate(0.4)
  }
  if ($('#open')) $('#open').onclick = full
  for (const el of $$('[data-shot]'))
    el.onclick = () => {
      shot = +el.dataset.shot
      memory.shots[work.id] = shot
      save()
      drawStage(false)
      $('[data-shot="' + shot + '"]').focus({ preventScroll: true })
      audio.playChime(440 + shot * 55)
    }
  if (reveal && !paused) {
    for (const anim of $('#sheet').getAnimations()) anim.cancel()
    $('#sheet').animate(
      [
        { opacity: 0, transform: 'translateY(15px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: 370,
        delay,
        fill: 'backwards',
        easing: 'cubic-bezier(.19,1,.3,1)',
      },
    )
  }
  turn = 0
}
function render(w) {
  const section = w.section
  const first = !viewer.open
  const travelling = work?.section !== section || work?.mount !== w.mount
  const priorButton =
    document.activeElement?.closest?.('[data-advance]')?.dataset.advance
  const priorRail = document.activeElement?.closest?.('.rail [data-to]')
  if (first) {
    previous = document.activeElement
    fromIndex = catalog.open
    if (catalog.open) {
      indexReturn = showFolio.current()
      showFolio.dismiss()
      catalog.close()
    }
    for (const el of $$('#home .intro,#home header,#home footer,#tags')) {
      for (const anim of el.getAnimations()) anim.cancel()
    }
    scene?.hover('')
    $('#hint').textContent = ''
  }
  work = w
  items = sequence(section)
  pos = items.indexOf(w)
  shot = memory.shots[w.id] || 0
  if (sections.includes(section)) {
    remember(w)
    if (w.mount === 'figure') $('[data-pin=ayu]').textContent = w.title
  }
  const isLetter = section === 'contact'
  $('.back').lastChild.textContent = fromIndex
    ? 'Back to index'
    : 'Back to boat'
  const details = isLetter
    ? '<p>I’m Abe, an IT student in Banjarmasin, Indonesia. I’d love to hear about your game, art or software project.</p><div class="email"><button type="button" role="link" data-to="mailto:' +
      email +
      '">' +
      email +
      '</button><button id="copy" aria-label="Copy email address">' +
      makeSvg('M8 8h12v13H8ZM4 16H3V3h13v2') +
      '</button></div><div class="social">' +
      contact.map((p) => external(...p, true)).join('') +
      '</div>'
    : '<p>' +
      esc(w.note) +
      '</p>' +
      (w.link
        ? '<div class="source">' +
          external(
            section === 'games'
              ? w.id === 'project04'
                ? 'Project page'
                : 'Play on itch.io'
              : 'View on GitHub',
            w.link,
            true,
          ) +
          '</div>'
        : '') +
      (w.id === 'project05'
        ? '<details class="example"><summary>Why ask for clarification?</summary>The model found 50 pieces, but “resoles” matches three products. The seller still needs to ask whether they should be raw, fried or frozen.</details>'
        : '')
  $('#sheet').innerHTML =
    '<div class="meta">' +
    (isLetter
      ? 'Contact'
      : esc(w.medium) + (w.year ? ' &nbsp; / &nbsp; ' + w.year : '')) +
    '</div><h2 class="' +
    (w.title.length > 15 ? 'long' : '') +
    '">' +
    esc(w.title) +
    '</h2>' +
    details
  if ($('#copy'))
    $('#copy').onclick = async (e) => {
      const el = e.currentTarget
      try {
        await navigator.clipboard.writeText(email)
        el.textContent = 'Copied'
      } catch {
        const rng = document.createRange()
        const address = $('.email [data-to]')
        address.classList.add('copy-selection')
        rng.selectNodeContents(address)
        getSelection().removeAllRanges()
        getSelection().addRange(rng)
        el.textContent = 'Selected'
      }
    }
  for (const a of $$('#sections [data-to]'))
    a.setAttribute(
      'aria-current',
      a.dataset.to === '#' + section ? 'page' : 'false',
    )
  $('.pager').innerHTML = isLetter
    ? '<small>Stairs &nbsp; / &nbsp; A tribute to Sayuri</small>'
    : '<div class="flip"><button class="round" data-advance="-1" aria-label="Previous work">' +
      prev +
      '</button><span>' +
      two(pos + 1) +
      ' &nbsp; / &nbsp; ' +
      two(items.length) +
      '</span><button class="round" data-advance="1" aria-label="Next work">' +
      next +
      '</button></div><div class="rail">' +
      items
        .map(
          (a, i) =>
            '<button type="button" ' +
            (i === pos ? 'class="selected" aria-current="true" ' : '') +
            'data-to="#' +
            a.id +
            '" aria-label="' +
            esc(a.title) +
            '">' +
            (a.image
              ? '<img draggable="false" alt="' +
                esc(a.title) +
                '" src="' +
                asset(a.image) +
                '">'
              : esc(a.title)) +
            '</button>',
        )
        .join('') +
      '</div>'
  $$('[data-advance]').forEach(
    (b) => (b.onclick = () => advance(Number(b.dataset.advance))),
  )
  $('#sheet').scrollTop = 0
  viewer.dataset.section = section
  viewer.dataset.mount = w.mount || section
  if (first) viewer.showModal()
  viewer.scrollTop = 0
  if ($('.rail .selected')) {
    const container = $('.rail'),
      item = $('.rail .selected')
    container.scrollLeft =
      item.offsetLeft - container.clientWidth / 2 + item.clientWidth / 2
  }
  const flight = !!scene && body.classList.contains('ready') && !paused
  if (flight && first) {
    for (const el of $$('#viewer .top,#viewer .pager')) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 370,
        delay: 180,
        fill: 'backwards',
      })
    }
  }
  if (flight && (first || travelling)) {
    const tools = $('#tools')
    for (const anim of tools.getAnimations()) anim.cancel()
    tools.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 300,
      delay: first ? 535 : 330,
      fill: 'backwards',
    })
  }
  drawStage(true, flight ? (first ? 320 : travelling ? 180 : 25) : 0)
  if (priorButton)
    $('[data-advance="' + priorButton + '"]')?.focus({ preventScroll: true })
  else if (priorRail) $('.rail .selected')?.focus({ preventScroll: true })
  if (first)
    audio.playChime(
      { games: 523, figure: 494, software: 392, print: 659, contact: 587 }[
        w.mount || section
      ],
    )
  else audio.playChime(523, 0.045)
}
function hide() {
  if (zoom.open) zoom.close()
  if (viewer.open) {
    if (hold) {
      save()
      hold = null
    }
    viewer.close()
    if (!paused && scene && !fromIndex) {
      for (const el of $$('#home .intro,#home header,#home footer,#tags')) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 390,
          delay: 520,
          fill: 'backwards',
        })
      }
    }
    scene?.focus(null)
    scene?.refresh()
    if (!fromIndex) previous?.focus?.({ preventScroll: true })
  }
}
let showFolio, indexReturn
function route() {
  scene?.stop(false)
  const id = location.hash.slice(1),
    key = ['ayu', 'models', '3d'].includes(id)
      ? mounted('figure').id
      : ['section-models', 'section-3d'].includes(id)
        ? 'section-art'
        : id
  if (id !== key) history.replaceState(history.state, '', '#' + key)
  if (zoom.open) zoom.close()
  const found =
    key === 'contact'
      ? postcard
      : works.find((w) => w.id === key) || chosen(key)
  if (found && found.section !== 'other') {
    startLake()
    // Keep a visit to a collection in history as the work actually seen.
    // Back and Forward should not re-resolve yesterday's link to today's choice.
    if (sections.includes(key)) history.replaceState(null, '', '#' + found.id)
    render(found)
    return
  }
  hide()
  if (
    key === 'index' ||
    key.startsWith('section-') ||
    key === 'credentials' ||
    key === 'other'
  ) {
    if (!__PORTABLE__) {
      const suffix =
        key === 'index'
          ? ''
          : '#' + (key.startsWith('section-') ? key : 'section-' + key)
      location.replace('work.html' + suffix)
    } else {
      if (!catalog.querySelector('section')) {
        const paper = catalog.querySelector('.paper')
        paper.innerHTML = indexView(asset, true)
        showFolio = bindFolio(paper)
      }
      if (!catalog.open) catalog.showModal()
      window.__aq?.done(true)
      showFolio.go(key)
    }
    return
  }
  if (catalog.open) {
    showFolio.dismiss()
    catalog.close()
  }
  startLake()
  scene?.refresh()
}
function close() {
  const to = viewer.open && fromIndex ? '#' + (indexReturn || 'index') : ''
  history.replaceState(null, '', location.href.split('#')[0] + to)
  route()
}
for (const d of [viewer, catalog])
  d.oncancel = (e) => {
    e.preventDefault()
    close()
  }
$$('#viewer [data-close]').forEach((el) => (el.onclick = close))
document.addEventListener('keydown', (e) => {
  if (body.classList.contains('film')) {
    if (e.key === 'Escape') scene.stop()
    return
  }
  if (e.ctrlKey || e.altKey || e.metaKey || zoom.open || catalog.open) return
  if (viewer.open && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    advance(e.key === 'ArrowLeft' ? -1 : 1)
  } else if (!viewer.open && e.key === 'h' && scene) labels()
})
function rotate(delta, commit = true) {
  const pose = memory.poses[work.id]
  if (!pose || !scene) return
  pose.yaw = (pose.yaw + delta) % (Math.PI * 2)
  scene.pose(pose.yaw, pose.mesh)
  if (commit) save()
}
const prop = $('#prop')
let hold
prop.onpointerdown = (e) => {
  if (
    !scene ||
    !e.isPrimary ||
    e.button !== 0 ||
    body.classList.contains('static')
  )
    return
  prop.setPointerCapture(e.pointerId)
  hold = { x: e.clientX, y: e.clientY, last: e.clientX, id: work.id }
}
prop.onpointermove = (e) => {
  if (!hold || hold.id !== work.id || work.mount !== 'figure') return
  rotate((e.clientX - hold.last) * 0.012, false)
  hold.last = e.clientX
}
prop.onpointerup = (e) => {
  if (!hold || hold.id !== work.id) return
  const dx = e.clientX - hold.x,
    dy = e.clientY - hold.y
  hold = null
  if (work.mount === 'figure') {
    save()
    return
  }
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
    return advance(dx > 0 ? -1 : 1)
  if (Math.hypot(dx, dy) > 9) return
  const cmd = scene.pick(e.clientX, e.clientY)
  if (cmd === 'prev' || cmd === 'next') advance(cmd === 'next' ? 1 : -1)
  else if (cmd === 'view') full()
}
prop.onpointercancel = () => {
  hold = null
  save()
}
window.addEventListener('pagehide', () => {
  if (hold) save()
})
for (const event of ['webglcontextlost', 'webglcontextrestored']) {
  $('#lake').addEventListener(event, () => {
    if (viewer.open) drawStage(false)
  })
}
window.onhashchange = route
route()
