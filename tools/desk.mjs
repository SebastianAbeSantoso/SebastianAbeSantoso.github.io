import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'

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
for (const stage of ['concept', 'mesh', 'texture', 'rig', 'animate'])
  assert.ok(home.includes('data-mode="' + stage + '"'))
for (const pin of ['software', 'art', 'games', 'credentials'])
  assert.ok(home.includes('data-pin="' + pin + '"'))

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
      load() {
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
  const model = await env.study.character(mo, noop)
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
  console.log(model.name, model.count, 'triangles, pose, animation and reset checked.')
}
