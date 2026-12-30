const bindings = new Map([
  ['b', 'prev'], ['a', 'next'], ['arrowleft', 'prev'], ['arrowright', 'next'],
  ['arrowup', 'backward'], ['arrowdown', 'forward'],
])

// The host owns selection, persistence and presentation. No renderer, global
// events or location required. Every input resolves against the current item.
export function createGameControls({ games, current, select, showShot, enlarge, feedback }) {
  function send(action) {
    const { id, shot = 0 } = current()
    const i = games.findIndex(game => game.id === id)
    if (i < 0) return false
    const game = games[i]
    const count = game.shots?.length || 0
    const move = action === 'next' ? 1 : action === 'prev' ? -1 : 0
    const frame = action === 'forward' ? 1 : action === 'backward' ? -1 : 0
    if (move && games.length > 1) {
      feedback?.(action)
      select(games[(i + move + games.length) % games.length], move)
    } else if (frame && count > 1) {
      feedback?.(action)
      showShot((shot + frame + count) % count)
    } else if (action === 'view' && game.shots?.[shot]) {
      enlarge(game.shots[shot])
    } else return false
    return true
  }

  function key(event) {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey ||
        event.target?.isContentEditable ||
        event.target?.closest?.('input, textarea, select, [role="textbox"]')) return false
    const action = bindings.get(event.key.toLowerCase())
    if (!action || !send(action)) return false
    event.preventDefault()
    return true
  }
  return { send, key }
}

// Optional DOM face. The host can also bind custom controls directly to send().
export function mountGamePager(root, controls, position, total) {
  const digits = n => String(n).padStart(2, '0')
  root.innerHTML = `<button type="button" data-game-action="prev" aria-label="Previous game" aria-keyshortcuts="B ArrowLeft">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg><span>B</span>
    </button>
    <span class="gc-count">${digits(position + 1)} / ${digits(total)}</span>
    <button type="button" data-game-action="next" aria-label="Next game" aria-keyshortcuts="A ArrowRight">
      <span>A</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>
    </button>`
  root.classList.add('gc-pager')
  for (const el of root.querySelectorAll('[data-game-action]')) {
    el.disabled = total < 2
    el.onclick = () => controls.send(el.dataset.gameAction)
  }
}
