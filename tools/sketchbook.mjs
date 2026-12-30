import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bendRow, createTurn } from '../src/sketchbook/turn.mjs'

const art = JSON.parse(readFileSync(new URL('../data/works.json', import.meta.url)))
  .filter(w => w.section === 'art')
const n = art.length
assert.ok(art.every(w => w.title && w.image))
assert.throws(() => createTurn(0), RangeError)
const one = createTurn(1)
assert.equal(one.drag(0.6), false)
one.show(0, 1)
assert.equal(one.moving, false)
const turn = createTurn(n, 600)
assert.throws(() => turn.show(n), RangeError)
for (const dir of [1, -1]) {
  for (let i = 0; i < n; i++) {
    const target = (turn.index + dir + n) % n
    turn.show(target, dir)
    turn.update(300)
    assert.equal(turn.leaf.direction, dir)
    assert.equal(turn.leaf.amount, 0.5)
    turn.update(300)
    assert.equal(turn.index, target)
    assert.equal(turn.leaf, null)
  }
  assert.equal(turn.index, 0)
}

// Hold, reverse across the gutter, release without committing.
turn.drag(-0.6)
assert.equal(turn.leaf.to, n - 1)
turn.update(1000)
assert.equal(turn.leaf.amount, 0.6)
assert.equal(turn.moving, false)
turn.drag(0.22)
assert.equal(turn.leaf.to, 1)
turn.cancel()
assert.equal(turn.moving, true)
turn.update(600)
assert.equal(turn.index, 0)
assert.equal(turn.leaf, null)

// No teleport when letting go of the page or reversing a running turn.
turn.drag(0.34)
turn.show(1, 1)
assert.equal(turn.leaf.amount, 0.34)
turn.update(140)
const leaf = turn.leaf, progress = leaf.amount
assert.ok(progress > 0.34 && progress < 1)
turn.show(0, -1)
assert.equal(turn.leaf, leaf)
assert.equal(turn.leaf.amount, progress)
turn.update(80)
assert.ok(turn.leaf.amount < progress)
turn.update(700)
assert.equal(turn.index, 0)

// Rapid navigation resolves to the latest destination, even on motion pause.
turn.show(1, 1)
turn.show(3, 1)
turn.show(5, 1)
turn.update(180)
assert.equal(turn.index, 1)
assert.equal(turn.leaf.to, 5)
turn.update(600)
assert.equal(turn.index, 5)
turn.show(4, -1)
turn.show(0, -1)
turn.update(1, true)
assert.equal(turn.index, 0)
assert.equal(turn.leaf, null)

// Test the actual curves used by both faces of the Three.js sheet.
const width = 0.375
const points = Array.from({ length: 37 }, () => ({}))
for (const row of [0, 0.5, 1]) {
  for (const t of [0, 0.12, 0.5, 0.87, 1]) {
    bendRow(points, t, row, width)
    assert.equal(points[0].x, 0)
    assert.equal(points[0].z, 0)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i]
      const length = Math.hypot(b.x - a.x, b.z - a.z)
      assert.ok(Math.abs(length - width / 36) < 1e-12)
      assert.ok(b.z >= -1e-12 && Number.isFinite(b.light))
    }
    const tip = points.at(-1)
    if (t === 0 || t === 1) assert.ok(Math.abs(tip.x - width * (1 - 2 * t)) < 1e-12)
    if (t === 0.5) assert.ok(tip.z > 0.85 * width)
  }
}
console.log(`Checked ${n} spreads, reversals, wrapping, reduced motion and sheet curvature.`)
