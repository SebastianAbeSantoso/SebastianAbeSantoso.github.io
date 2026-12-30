// The queue holds world-space positions, so a moving camera never retargets a tap.
export const interval = 200
const holdInterval = 400
export const lifetime = 1800
export const capacity = Math.ceil(lifetime / interval)
// One bit per live drop. Outside the central 8 units the outermost bins
// extend to infinity, so even a far tap stays visible during camera motion.
export const bins = 32
export const cellsPerUnit = 4
const cell = (x) =>
  Math.max(0, Math.min(bins - 1, Math.floor(x * cellsPerUnit + bins / 2)))

function cover(axis, center, reach, bit) {
  const end = cell(center + reach)
  for (let b = cell(center - reach); b <= end; ++b) axis[b] |= bit
}

export function makeRipples() {
  const pending = []
  const live = []
  const data = new Float32Array(capacity * 4)
  const columns = new Int32Array(bins)
  const rows = new Int32Array(bins)
  let next = -Infinity, repeatAt = -Infinity, held = null
  let phase = 0

  return {
    data,
    columns,
    rows,
    get busy() {
      return pending.length > 0 || live.length > 0 || !!held
    },
    enqueue(x, z) {
      pending.push({ x, z, born: 0, phase })
      // Rotate glints between strokes, including repeated taps on the same spot.
      phase = (phase + 2.4) % (2 * Math.PI)
    },
    // Queue the first contact just like a tap. Sample any further drops
    // only when they can play immediately, so release never leaves a backlog.
    hold(x, z, sample) {
      this.enqueue(x, z)
      held = sample
    },
    release() {
      held = null
    },
    due(now) {
      return pending.length ? now >= next : !!held && now >= repeatAt
    },
    update(now) {
      while (live.length && now - live[0].born >= lifetime) live.shift()
      // Measure from the actual start. A late frame must never release a burst.
      if (held && !pending.length && now >= repeatAt) {
        const point = held()
        if (point) this.enqueue(point.x, point.z)
        else repeatAt = now + interval
      }
      if (pending.length && now >= next && live.length < capacity) {
        const drop = pending.shift()
        drop.born = now
        live.push(drop)
        next = now + interval
        repeatAt = now + holdInterval
      }
      columns.fill(0)
      rows.fill(0)
      for (let i = 0; i < live.length; i++) {
        const drop = live[i]
        const age = (now - drop.born) / 1000
        // Conservatively enclose the splash and both crests. waterBasis
        // only rotates/reflects and enlarges distance by about 0.1%.
        const reach = Math.max(0.362, 0.186 + (0.69 * age) / (0.83 + 0.5 * age))
        cover(columns, drop.x, reach, 1 << i)
        cover(rows, drop.z, reach, 1 << i)
        data[4 * i] = drop.x
        data[4 * i + 1] = drop.z
        data[4 * i + 2] = age
        data[4 * i + 3] = drop.phase
      }
      return live.length
    },
  }
}
