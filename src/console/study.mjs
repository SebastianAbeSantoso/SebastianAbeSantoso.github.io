// Mount in a dialog or an inline panel. The caller owns focus restoration
// and dismissal. The overlay callback supplies trusted, authored SVG.
export function mountStudy(panel, study, game, { asset = x => x, close, reduced = false }) {
  let step = 0
  const find = s => panel.querySelector(s)
  const last = study.steps.length - 1
  panel.classList.add('gc-study')
  panel.innerHTML = `<div class="gc-heading"><span></span>
      <button type="button" aria-label="Close study"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
    <figure><img draggable="false" alt=""><div></div></figure>
    <div class="gc-caption"><div aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>
      <nav aria-label="Study steps">
        <button type="button" data-step="-1" aria-label="Previous step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg></button>
        <span></span>
        <button type="button" data-step="1"></button>
      </nav>
    </div>`
  find('.gc-heading span').textContent = game.title + '  /  Level design'
  find('.gc-heading button').onclick = close
  const picture = find('img')
  picture.alt = study.alt
  picture.onerror = () => {
    find('figure').textContent = 'Image unavailable. The steps below describe the route.'
  }
  picture.src = asset(game.shots[study.shot])
  const prev = find('[data-step="-1"]')
  const next = find('[data-step="1"]')
  function change(n) {
    step = n
    if (step === 0 && prev === panel.ownerDocument.activeElement) next.focus()
    prev.disabled = step === 0
    next.textContent = step === last ? 'Replay' : 'Next step'
    find('nav span').textContent = (step + 1) + ' / ' + (last + 1)
    const [title, text] = study.steps[step]
    find('h2').textContent = title
    find('p').textContent = text
    const trail = find('figure div')
    if (!trail) return
    trail.innerHTML = study.overlay(step)
    if (!reduced) {
      const line = trail.querySelector('.returnLine')
      line?.animate([{ strokeDashoffset: 54 }, { strokeDashoffset: 0 }], {
        duration: 550, easing: 'ease-out',
      })
    }
  }
  prev.onclick = () => change(Math.max(0, step - 1))
  next.onclick = () => change((step + 1) % study.steps.length)
  panel.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    change(Math.max(0, Math.min(last, step + (e.key === 'ArrowRight' ? 1 : -1))))
  }
  change(0)
}
