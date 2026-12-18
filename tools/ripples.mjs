import assert from 'node:assert/strict'
import {
  bins,
  cellsPerUnit,
  makeRipples,
  capacity,
  lifetime,
  interval,
} from '../src/ripples.mjs'

const drops = makeRipples()
assert.equal(drops.busy, false)
assert.equal(drops.update(0), 0)
assert.equal(interval, 200)
const center = (i) => Array.from(drops.data.subarray(i * 4, i * 4 + 2))
const age = (i) => drops.data[4 * i + 2]

// A burst longer than the live pool must keep every position in click order.
const points = Array.from({ length: 24 }, (_, i) => [i + 0.5, -i - 0.25])
for (const p of points) drops.enqueue(...p)
for (let i = 0; i < points.length; i++) {
  const now = i * interval
  assert.ok(drops.busy && drops.due(now))
  const live = drops.update(now)
  assert.equal(live, Math.min(i + 1, capacity))
  assert.ok(!drops.due(now + 199.99))
  assert.equal(drops.update(now), live)
  for (let j = 0; j < live; j++) {
    const behind = live - 1 - j
    assert.deepEqual(center(j), points[i - behind])
    assert.equal(age(j), Math.fround((behind * interval) / 1000))
  }
  drops.update(now + 199)
}
const end = (points.length - 1) * interval + lifetime
assert.equal(drops.update(end - 1), 1)
assert.equal(drops.update(end), 0)
assert.ok(!drops.busy)

// A frame arriving late can release only the oldest waiting tap. Repeated
// taps on an identical point produce separate crest ages and glint directions.
for (let i = 0; i < 3; i++) drops.enqueue(1, 1)
assert.equal(drops.update(end + 2000), 1)
assert.equal(drops.update(end + 2600), 2)
assert.equal(drops.update(end + 2799), 2)
assert.equal(drops.update(end + 2800), 3)
assert.deepEqual(center(0), center(1))
assert.ok(age(0) > age(1) && age(1) > age(2))
assert.notEqual(drops.data[3], drops.data[7])
assert.equal(drops.update(end + 5000), 0)
assert.ok(!drops.busy)
console.log(
  'Lake ripples: FIFO, 200 ms spacing, overlap, frame stalls and expiry passed',
)

// The mask must never exclude a pixel inside a valid crest or droplet.
// Sample all four edges of the grid, far taps and a queue rollover.
const field = makeRipples()
for (let i = 0; i < 12; ++i) field.enqueue(i - 5.99, 5.75 - i)
const maskAt = (x, z) => {
  const at = (v) =>
    Math.min(bins - 1, Math.max(0, Math.floor(v * cellsPerUnit + bins / 2)))
  return field.columns[at(x)] & field.rows[at(z)]
}
for (let t = 0; t <= 4000; t += 50) {
  const count = field.update(t)
  assert.equal(maskAt(20, 20), 0)
  for (let i = 0; i < count; i++) {
    const [x, z, age] = field.data.subarray(i * 4, i * 4 + 3)
    const reach = Math.max(0.36, 0.184 + (0.69 * age) / (0.83 + 0.5 * age))
    for (let k = 0; k < 32; k++) {
      const angle = (k * Math.PI) / 16
      assert.ok(
        maskAt(x + reach * Math.sin(angle), z + reach * Math.cos(angle)) &
          (1 << i),
      )
    }
  }
}
assert.ok(field.columns.every((x) => !x) && field.rows.every((x) => !x))
