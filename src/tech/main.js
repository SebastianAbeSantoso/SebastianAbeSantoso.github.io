import { stages, ticket, rowAt } from './case.mjs'
import { printer } from './printer.js'
import { lcd } from './display.js'
const $ = (s) => document.querySelector(s)
const player = $('#player'),
  display = $('#display')
const chapters = stages.map(([id]) => document.getElementById(id))
const buttons = [...document.querySelectorAll('[data-input]')]
const mobile = matchMedia('(max-width:800px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let device,
  stage = -1,
  variant = 0,
  requested,
  scrollFrame,
  scrollEnd
function paint(n, progress) {
  if (stage !== n) {
    $('#index').textContent =
      String(n + 1).padStart(2, '0') + ' / ' + String(stages.length).padStart(2, '0')
    $('#title').textContent = stages[n][1]
    buttons[0].disabled = n === 0
    buttons[1].setAttribute(
      'aria-label',
      n === stages.length - 1 ? 'Go to more projects' : 'Next chapter',
    )
    stage = n
    lcd(display, n, variant)
  }
  device?.show(n, variant, progress)
}
function watch() {
  scrollFrame = 0
  const point = (innerHeight + (mobile.matches ? player.offsetHeight : 0)) * 0.49
  const top = chapters[0].getBoundingClientRect().top
  let i = 0
  for (let j = 1; j < chapters.length; j++)
    if (chapters[j].getBoundingClientRect().top <= point) i = j
  paint(i, Math.min(1, Math.max(0, -top / Math.max(1, chapters[0].offsetHeight * 0.8))))
}
function schedule() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(watch)
  clearTimeout(scrollEnd)
  scrollEnd = setTimeout(() => (requested = undefined), 200)
}
const preview = $('dialog')
function openTicket() {
  const order = ticket(variant)
  $('#slipText').textContent = order.message
  $('#prep').textContent = order.english
  $('#sku').textContent = order.sku || 'Pending'
  $('#verdict').textContent = order.sku
    ? 'Matched. Ready for seller review.'
    : 'Ask the buyer which preparation they want.'
  preview.showModal()
}
$('.preview').onclick = openTicket
preview.onclick = (e) => {
  if (e.target !== preview) return
  const r = preview.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    preview.close()
}
$('#print').onclick = () => window.print()
function move(delta) {
  if (!delta) return openTicket()
  const n = (requested ?? stage) + delta
  if (n < 0 || n > stages.length) return
  requested = n
  const target = chapters[n] || $('#projects')
  history.replaceState(null, '', '#' + target.id)
  if (!n) window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' })
  else target.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' })
  schedule()
}
function input(action) {
  device?.press(action)
  move(action)
}
for (const b of buttons) b.onclick = () => input(Number(b.dataset.input))
function selectRow(n) {
  const next = n === variant ? 0 : n
  document.querySelectorAll('[name=variant]')[next].checked = true
  choose()
}
display.onclick = (e) => {
  if (stage !== 3) return input(1)
  const row = rowAt((e.offsetY * display.height) / display.clientHeight)
  if (row) selectRow(row)
  else openTicket()
}
player.onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return
  e.preventDefault()
  input(e.key === 'ArrowLeft' ? -1 : 1)
}
const menu = $('.editions')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
function choose() {
  variant = Number($('[name=variant]:checked').value)
  const order = ticket(variant)
  $('#message').textContent = order.message
  $('#result').textContent = order.result
  watch()
  lcd(display, stage, variant)
}
for (const el of document.querySelectorAll('[name=variant]')) el.onchange = choose
document.body.classList.remove('static')
if (window.THREE) {
  try {
    device = printer($('#hardware'), display, move, selectRow)
  } catch (error) {
    console.warn('Using the flat order display.', error)
  }
}
if (!device) player.classList.add('flat')
document.body.classList.add('ready')
window.addEventListener('scroll', schedule, { passive: true })
window.addEventListener('resize', schedule)
window.addEventListener('pageshow', choose)
new ResizeObserver(schedule).observe($('.layout'))
choose()
