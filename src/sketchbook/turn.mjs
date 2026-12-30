// At most one leaf turns and one destination waits. Requesting the
// original spread reverses the same leaf, including in mid-drag.
export function createTurn(count, duration = 690) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('Empty sketchbook')
  let index = 0, leaf = null, queued = null
  function begin(to, direction) {
    leaf = { from: index, to, direction: Math.sign(direction), amount: 0,
      target: 1, elapsed: 0, start: 0, ms: duration, held: false }
  }
  function settle(target, ms) {
    Object.assign(leaf, { start: leaf.amount, elapsed: 0, target, ms, held: false })
  }
  function show(to, direction = 0) {
    if (!Number.isInteger(to) || to < 0 || to >= count) throw new RangeError('Unknown page')
    queued = null
    if (!direction || count === 1) {
      index = to
      leaf = null
    } else if (!leaf) {
      if (index !== to) begin(to, direction)
    } else if (to === leaf.from || to === leaf.to) {
      const target = Number(to === leaf.to)
      if (leaf.held || leaf.target !== target)
        settle(target, Math.max(110, duration * Math.abs(leaf.amount - target) * 0.8))
    } else {
      queued = { to, direction }
      if (leaf.ms - leaf.elapsed > 170 || leaf.held) settle(leaf.target, 170)
    }
  }
  function drag(delta) {
    if (count === 1 || (leaf && !leaf.held)) return false
    const d = Math.sign(delta)
    if (!d) leaf = null
    else {
      if (leaf?.direction !== d) begin((index + d + count) % count, d)
      leaf.held = true
      leaf.amount = Math.min(0.995, Math.abs(delta))
    }
    return true
  }
  function cancel() {
    if (leaf?.held) settle(0, Math.max(120, leaf.amount * duration * 0.65))
  }
  function update(ms, reduced = false) {
    if (!leaf || (leaf.held && !reduced)) return
    if (reduced) return show(queued?.to ?? (leaf.target && !leaf.held ? leaf.to : leaf.from))
    leaf.elapsed += Math.max(0, ms)
    const t = Math.min(1, leaf.elapsed / leaf.ms)
    leaf.amount = leaf.start + (leaf.target - leaf.start) * t * t * (3 - 2 * t)
    if (t >= 1) {
      index = leaf.target ? leaf.to : leaf.from
      leaf = null
      if (queued) show(queued.to, queued.direction)
    }
  }
  return {
    show, drag, cancel, update,
    get index() { return index },
    get leaf() { return leaf },
    get moving() { return !!leaf && !leaf.held },
  }
}

// Integrate equal-length segments from a fixed spine. The lower corner
// leads the turn and the outer edge unbends as it touches down.
export function bendRow(points, progress, row, width) {
  const angle = Math.PI * progress, curl = Math.sin(angle)
  let x = 0, z = 0
  const n = points.length - 1
  for (let i = 0; i <= n; i++) {
    const p = points[i]
    const u = Math.max(0, (i - 0.5) / n)
    const tilt = angle + curl * ((u - 0.5) * 1.28 + (row - 0.5) * 0.54)
    const cosine = Math.cos(tilt)
    if (i) {
      x += width / n * cosine
      z += width / n * Math.sin(tilt)
    }
    p.x = x
    p.z = z
    p.light = 1 - curl * (0.13 + 0.18 * Math.sin(tilt) - 0.14 * cosine)
  }
}
