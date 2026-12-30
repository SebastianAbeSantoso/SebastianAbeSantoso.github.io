// Exercise the actual camera math without rendering. Measure where the same
// points on deck project immediately before and after a handoff to the lake.
import fs from 'node:fs'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'
import assert from 'node:assert/strict'

let now = 0
const env = {
  window: {}, performance: { now: () => now },
  ResizeObserver: class { observe() {} },
  document: { querySelector: () => ({ getBoundingClientRect: () => rect }) },
}
runInNewContext(fs.readFileSync('vendor/three/three.r170.min.js', 'utf8'), env)
const T = env.window.THREE = env.THREE
const code = await build({
  entryPoints: ['src/onboard.js'], write: false, bundle: true,
  format: 'iife', globalName: 'Onboard',
})
runInNewContext(code.outputFiles[0].text, env)
let rect, peak = 0, cases = 0, stalls = 0
const works = JSON.parse(fs.readFileSync('data/works.json', 'utf8'))
const items = ['piece0', 'piece2', 'project01', 'project05'].map(id => works.find(w => w.id === id))
items.push({ id: 'contact', section: 'contact' })
for (const [width, height] of [[1440, 860], [390, 844]]) {
  Object.assign(env, { innerWidth: width, innerHeight: height })
  const aspect = width / height
  const scale = Math.max(3.43, (aspect < 1 ? 4.43 : 6.03) / aspect)
  rect = aspect > 1 ? { left: 590, top: 100, width: 780, height: 520 }
    : { left: 20, top: 66, width: 350, height: 355 }
  const deck = new T.Group()
  deck.rotation.set(0.04, 0.36, 0.025)
  deck.position.set(0.12, -0.08, 0.1)
  const home = new T.OrthographicCamera(-scale*aspect/2, scale*aspect/2, scale/2, -scale/2, .05, 50)
  const target = new T.Vector3(-0.65, 0.48, 0.85)
  home.position.copy(target).add(new T.Vector3(-4, 4.3, -2.5))
  home.lookAt(target)
  home.zoom = 1.14
  home.updateProjectionMatrix()
  home.updateMatrixWorld()
  const marks = [[0, 0, 0], [0.4, .5, 1.1], [-.4, .6, -1.2]]
  for (const w of items) for (const interrupt of [330, 790, 1600]) {
    const trip = env.Onboard.travel(deck, () => false, () => {})
    function sample(dt) {
      now += dt
      const cam = trip.camera(now, home, target, scale)
      return marks.map(p => {
        const v = deck.localToWorld(new T.Vector3(...p)).project(cam)
        return [v.x * width / 2, v.y * height / 2]
      })
    }
    function compare(a, b) {
      cases++
      for (let j = 0; j < a.length; j++)
        peak = Math.max(peak, Math.hypot(a[j][0] - b[j][0], a[j][1] - b[j][1]))
    }
    const initial = sample(0)
    trip.goto(w)
    compare(initial, sample(0))
    const before = sample(interrupt)
    trip.goto(null)
    compare(before, sample(0))
    // Find the last perspective frame, including shortened returns.
    let last = sample(0)
    for (let i = 0; i < 1600 && trip.moving; i++) {
      const next = sample(1)
      if (trip.moving) last = next
    }
    assert.equal(trip.moving, false)
    const back = sample(2000)
    compare(last, back)
    compare(back, initial)
    trip.goto(w)
    compare(back, sample(0))
    if (interrupt === 1600) {
      // Simulate a late first paint and a second stall mid-return. Compare
      // those renders with the same path at the slowest supported cadence.
      function returnPath(delay) {
        sample(1600)
        trip.goto(null)
        const frames = []
        for (let i = 0; i < 10; i++) frames.push(sample(i === 0 || i === 9 ? delay : 50))
        assert.ok(trip.moving && trip.weight > 0 && trip.weight < 1)
        for (let i = 0; i < 21 && trip.moving; i++) sample(50)
        assert.equal(trip.moving, false)
        assert.equal(trip.camera(now, home, target, scale), home)
        return frames
      }
      const reference = returnPath(50)
      trip.goto(w)
      const stalled = returnPath(2200)
      assert.deepEqual(stalled, reference, 'Dropped frames must not skip the return')
      stalls += 2
    }
    now += 2000
  }
}
console.log(cases, 'camera handoffs, worst landmark shift:', peak.toFixed(3), 'CSS px')
console.log(stalls, 'delayed return frames matched the 20 Hz path')
assert.ok(peak < 1, 'The perspective and overview positions should agree within one pixel')
