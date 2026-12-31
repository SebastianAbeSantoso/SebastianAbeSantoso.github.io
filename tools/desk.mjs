import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'
import { flight, follow, stages, studyRoute } from '../src/desk/journey.mjs'
import { seconds } from '../src/desk/motion.mjs'

const read = (file) => readFileSync(file, 'utf8')
const home = read('index.html')
assert.match(home, /href="boat\/"/)
assert.match(home, /href="work.html#section-credentials"/)
assert.match(read('boat/index.html'), /data-to="\.\.\/work.html\?from=boat"/)
assert.match(read('boat/index.html'), /data-to="\.\.\/"/)
for (const file of ['index.html', 'boat/index.html', 'work.html']) {
  for (const [, path] of read(file).matchAll(/(?:href|src|data-to)="([^"?#:]+)(?:[?#][^"]*)?"/g)) {
    assert.ok(existsSync(join(dirname(file), path)), file + ' → ' + path)
  }
}
assert.deepEqual(stages, ['concept', 'mesh', 'texture', 'rig', 'animate'])
for (const stage of stages) assert.ok(home.includes('data-mode="' + stage + '"'))
const figures = JSON.parse(read('data/works.json')).filter((item) => item.mount === 'figure')
for (const id of ['', 'overview', 'contact', 'art', 'book/piece4', 'workflow/missing', 'unknown']) {
  assert.equal(studyRoute(id, figures), null)
}
for (const figure of figures) {
  assert.deepEqual(studyRoute('workflow/' + figure.id, figures), { figure, stage: 0 })
  assert.deepEqual(studyRoute(figure.id, figures), { figure, stage: 2 })
}
assert.equal(studyRoute('workflow', figures).stage, 0)
assert.match(home, /href="#workflow\/piece2" data-pin="turn"/)
for (const pin of ['turn', 'software', 'art', 'games', 'credentials'])
  assert.ok(home.includes('data-pin="' + pin + '"'))

for (const [aspect, tall, scale] of [
  [1.6, false, 2.16],
  [0.46, true, 1.83],
  [2.1, false, 2.16],
]) {
  const sample = flight(aspect, tall, {
    scale: { x: scale },
    position: { x: tall ? -0.86 : -1.63, y: 0.103, z: tall ? 1.52 : 0.94 },
    rotation: { y: 0.22 },
  })
  const frames = Array.from({ length: 801 }, (_, i) => sample(i / 200))
  assert.equal(frames[0].x, tall ? -0.86 : -1.63)
  assert.equal(frames.at(-1).x, 0)
  for (let i = 800; i > 0; i--) {
    const frame = frames[i],
      prev = frames[i - 1]
    assert.deepEqual(frame, sample(i / 200))
    assert.ok(frame.height > 0)
    for (const key in frame)
      assert.ok(Math.abs(prev[key] - frame[key]) < 0.08, key + ' jump at ' + i)
  }
}
for (const hz of [24, 60, 120]) {
  const s = { target: 4, position: 0, velocity: 0 }
  for (let i = 0; i < Math.floor(hz / 6); i++) follow(s, 1000 / hz)
  assert.ok(s.position > 0 && s.position < 4)
  const p = s.position
  s.target = 0.42
  follow(s, 1000 / hz)
  assert.ok(Math.abs(s.position - p) < 0.5)
  for (let i = 0; i < hz * 2; i++) follow(s, 1000 / hz)
  assert.equal(s.position, 0.42)
  s.target = 3.77
  follow(s, 1000 / hz, true)
  assert.equal(s.position, 4)
}
console.log('Reversible camera, interruptions, frame rates and reduced motion checked.')

// Run the shipping geometry and rig against both real models. Only the
// browser's raster drawing and image downloads are stubbed here.
const noop = () => {}
const env = {
  console,
  document: {
    createElement: () => ({
      getContext: () => new Proxy({}, { get: () => noop }),
    }),
  },
  fetch: async (path) => ({
    ok: true,
    arrayBuffer: async () => Uint8Array.from(readFileSync(path)).buffer,
  }),
}
runInNewContext(read('vendor/three/three.r170.min.js'), env)
env.window = {
  THREE: {
    ...env.THREE,
    TextureLoader: class {
      async loadAsync() {
        return {}
      }
    },
  },
}
const bundle = await build({
  entryPoints: ['src/desk/character.js'],
  bundle: true,
  globalName: 'study',
  write: false,
})
runInNewContext(bundle.outputFiles[0].text, env)
for (const mo of [false, true]) {
  let meshesLoaded = 0
  const model = await env.study.character(mo, noop, () => meshesLoaded++)
  assert.equal(meshesLoaded, 1, 'a study must report its decoded mesh once')
  const { body, update, sheet } = model
  assert.equal(model.name, mo ? 'Mo Chi' : 'Ayu')
  assert.ok(sheet.image.width > 0 && sheet.image.height > 0)
  const meshes = body.children.filter((o) => o.isMesh)
  const vertices = () => meshes.flatMap((o) => Array.from(o.geometry.attributes.position.array))
  update('texture', 0, 0)
  const base = vertices()
  assert.equal(base.length, model.count * 9)
  const changed = () => {
    const pose = vertices()
    assert.ok(pose.every((n) => Number.isFinite(n) && Math.abs(n) < 1.25))
    assert.ok(pose.some((n, i) => Math.abs(base[i] - n) > 0.04))
    // Detect even a single vertex on the wrong limb. Triangle edges may
    // stretch a little around a bend but must not spike out of the surface.
    let maxStretch = 0
    for (let i = 0; i < pose.length; i += 3) {
      const j = i % 9 === 6 ? i - 6 : i + 3
      const length = (v) => Math.hypot(v[i] - v[j], v[i + 1] - v[j + 1], v[i + 2] - v[j + 2])
      const stretch = length(pose) - length(base)
      maxStretch = Math.max(stretch, maxStretch)
    }
    // Normalized model height is 1. The old wrist/cloth mixup exceeded 0.15.
    assert.ok(maxStretch < 0.05, model.name + ' stretched an edge by ' + maxStretch)
  }
  update('mesh', 0, 0)
  assert.ok(meshes.every((o) => o.children.some((w) => w.visible && w.material.wireframe)))
  update('rig', 0, 0.37)
  changed()
  for (const time of [0.82, 1.58, 1.9, 2.6]) {
    update('animate', time, 0)
    changed()
  }
  update('texture', 0, 0)
  assert.deepEqual(vertices(), base)

  // Sample the actual mesh more densely through the short strikes. A
  // periodic pose alone does not guarantee a smooth velocity at the cut.
  for (const [clip, duration] of Object.entries(seconds)) {
    let maxStretch = 0,
      first,
      previousPose,
      step = 0,
      minAir = 2,
      maxAir = 0
    const length = (a, i, j) => Math.hypot(a[i] - a[j], a[i + 1] - a[j + 1], a[i + 2] - a[j + 2])
    const samples = clip === 'fight' ? 96 : clip === 'break' ? 24 : 48
    let flights = 0,
      flying = false
    for (let k = 0; k <= samples; k++) {
      update('animate', (duration * k) / samples, 0, clip)
      const v = vertices()
      if (!first) first = v
      let floor = 2
      for (let i = 0; i < v.length; i += 3) {
        const j = i % 9 === 6 ? i - 6 : i + 3
        const stretch = length(v, i, j) - length(base, i, j)
        if (stretch > maxStretch) {
          maxStretch = stretch
        }
        if (previousPose)
          step = Math.max(
            step,
            Math.abs(previousPose[i] - v[i]),
            Math.abs(previousPose[i + 1] - v[i + 1]),
            Math.abs(previousPose[i + 2] - v[i + 2]),
          )
        floor = Math.min(floor, v[i + 1] + body.position.y)
      }
      if (!flying && floor > 0.001) flights++
      flying = floor > 0.001
      minAir = Math.min(minAir, floor)
      maxAir = Math.max(maxAir, floor)
      assert.ok(v.every(Number.isFinite))
      previousPose = v
    }
    assert.ok(
      first.every((n, i) => Math.abs(n - previousPose[i]) < 0.00001),
      'seam in ' + clip,
    )
    // The sweeping hem spans both legs. Keep even the longest new edge
    // deformation below 14% of model height through the widest scissor pose.
    assert.ok(
      maxStretch < (clip === 'break' ? 0.14 : 0.11),
      model.name + ' ' + clip + ' fabric spike',
    )
    assert.ok(
      step > 0.01 && step < (clip === 'break' ? 0.72 : 0.27),
      model.name + ' ' + clip + ' movement',
    )
    assert.ok(minAir >= -0.00001 && minAir < 0.001)
    if (clip === 'run') {
      assert.equal(flights, 2, 'one flight interval per stride side')
      assert.ok(maxAir > 0.025 && maxAir < 0.06)
    } else assert.ok(maxAir < 0.001)
    if (['walk', 'run', 'fight'].includes(clip)) {
      const dt = duration / 1500
      update('animate', duration - dt, 0, clip)
      const before = vertices()
      update('animate', dt, 0, clip)
      const after = vertices()
      // The ground solve translates the entire body and is independent of
      // these local vertices. Test the actual joint curves across the seam.
      assert.ok(
        first.every((x, i) => Math.abs(after[i] + before[i] - 2 * x) < 0.0006),
        clip + ' velocity seam',
      )
    }
    update('texture', 0, 0)
    assert.deepEqual(vertices(), base)
    console.log(model.name, clip, 'loop, ground contact, joint movement and rest pose checked.')
  }
}
