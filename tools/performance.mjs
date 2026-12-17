import assert from 'node:assert/strict'
import { cadence, scaleFor, softwareGL } from '../src/performance.mjs'

for (const [name, expected] of [
  [
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)',
    true,
  ],
  ['llvmpipe (LLVM)', true],
  ['Microsoft Basic Render Driver', true],
  ['ANGLE (Intel, Intel(R) Graphics, D3D11)', false],
]) {
  assert.equal(
    softwareGL({ getExtension: () => ({}), getParameter: () => name }),
    expected,
  )
}
assert.equal(softwareGL({ getExtension: () => null }), false)
assert.equal(
  softwareGL({
    getExtension() {
      throw Error('unavailable')
    },
  }),
  false,
)

for (const soft of [true, false]) {
  for (const [w, h, dpr] of [
    [3840, 2160, 2],
    [1440, 900, 1],
    [390, 844, 3],
    [1280, 720, 1],
  ]) {
    const scale = scaleFor(w, h, dpr, soft, 1)
    assert(scale > 0 && scale <= dpr)
    assert(w * h * scale * scale <= (soft ? 560000 : 1480000) + 1)
    assert.equal(scaleFor(w, h, dpr, soft, 0.8), 0.8 * scale)
  }
  for (const [fast, viewer, moving, rate] of [
    [true, false, false, soft ? 20 : 60],
    [false, true, false, soft ? 10 : 15],
    [false, false, false, soft ? 12 : 20],
    [false, false, true, soft ? 15 : 30],
  ]) {
    for (const hz of [60, 120, 144]) {
      const pace = cadence(soft)
      let draws = 0
      for (let i = 0; i < 10 * hz; i++) {
        const t = (1000 * i) / hz
        if (pace.accept(t, false, fast, viewer, moving)) {
          draws++
          assert.equal(pace.adjust(t), false)
        }
      }
      assert(
        Math.abs(draws - 10 * rate) <= 1,
        'rate at ' + hz + ' Hz was ' + draws / 10 + ' vs ' + rate,
      )
    }
  }
  const p = cadence(soft)
  assert.equal(p.lens, !soft)
  assert.equal(p.asleep(100, false), false)
  assert.equal(p.asleep(2699, false), false)
  assert.equal(p.asleep(2700, false), soft)
  assert.equal(p.asleep(2710, true), false)
  assert.equal(p.asleep(5010, false), false)
  p.reset()
  assert.equal(p.asleep(30000, false), false)
  assert(p.accept(30000, false, false, false, false))
  assert(!p.accept(30001, false, false, false, false))
  assert(p.accept(30002, true, false, false, false))
}
const p = cadence(false)
let changes = []
for (let t = 80; t < 10000; t += 80) {
  if (p.accept(t, false, true, false, false) && p.adjust(t)) changes.push(t)
}
assert.equal(changes.length, 3)
assert(
  changes[0] >= 880 &&
    changes[1] - changes[0] >= 2400 &&
    changes[2] - changes[1] >= 2400,
)
assert.equal(p.quality, 0.64)
assert.equal(p.lens, false)
console.log('Frame caps, scaling, software idle and recovery on input checked.')
