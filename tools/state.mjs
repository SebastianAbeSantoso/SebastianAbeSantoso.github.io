// Load the same bundled persistence code as the site, in isolated browser-like contexts.
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'
const { outputFiles } = await build({
  entryPoints: ['src/memory.js'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'Boat',
})
function open(storage) {
  const env = { localStorage: storage }
  runInNewContext(outputFiles[0].text, env)
  return env.Boat
}
const values = new Map()
const storage = {
  getItem: (k) => values.get(k),
  setItem: (k, v) => values.set(k, v),
}
let tab = open(storage)
const selected = {
  art: 'piece5',
  games: 'project02',
  software: 'project06',
}
Object.assign(tab.memory.selection, selected)
tab.memory.poses.piece4 = { yaw: -0.8, mesh: true }
tab.memory.shots.project02 = 2
tab.memory.night = true
tab.memory.motionOff = true
tab.save()
tab = open(storage)
for (const [section, id] of Object.entries(selected))
  assert.equal(tab.chosen(section).id, id)
assert.equal(tab.memory.poses.piece4.yaw, -0.8)
assert.equal(tab.memory.poses.piece4.mesh, true)
assert.equal(tab.memory.shots.project02, 2)
assert.ok(tab.memory.night && tab.memory.motionOff)
tab.memory.selection.art = 'project01'
tab.memory.shots.project02 = 40000
tab.memory.poses.piece4 = { yaw: 'not a number', mesh: 1 }
tab.save()
tab = open(storage)
assert.equal(tab.chosen('art').id, 'piece0')
assert.equal(tab.memory.shots.project02, 0)
assert.equal(tab.memory.poses.piece4.yaw, 0)
assert.equal(tab.memory.poses.piece4.mesh, false)
assert.equal(open({ getItem: () => '{oops' }).chosen('games').id, 'project01')
const deny = () => {
  throw Error('Storage blocked')
}
tab = open({ getItem: deny, setItem: deny })
tab.memory.selection.art = 'piece1'
tab.save()
assert.equal(tab.chosen('art').id, 'piece1')
console.log(
  'Saved selections, per-item settings, invalid data and blocked storage checked.',
)
const legacy = {
  selection: { art: 'piece5', models: 'piece4' },
  poses: { piece4: { mesh: true, yaw: 0.4 } },
}
storage.setItem('abe.drifting.boat.v1', JSON.stringify(legacy))
tab = open(storage)
assert.equal(tab.mounted('print').id, 'piece5')
assert.equal(tab.mounted('figure').id, 'piece4')
tab.remember(tab.mounted('figure'))
tab = open(storage)
assert.equal(tab.chosen('art').id, 'piece4')
assert.equal(tab.mounted('print').id, 'piece5')
assert.equal(tab.memory.poses.piece4.yaw, 0.4)
assert.equal(tab.memory.selection.models, undefined)
tab.remember(tab.mounted('print'))
tab = open(storage)
assert.equal(tab.chosen('art').id, 'piece5')
assert.equal(tab.mounted('figure').id, 'piece4')
assert.equal(tab.memory.poses.piece4.mesh, true)
console.log(
  'Art keeps both deck objects through migration, reload and switching.',
)

const render = tab.asPage({ id: 'piece2', mount: 'figure', section: 'art' })
tab.remember(render)
tab = open(storage)
assert.equal(tab.mounted('print').id, 'piece2')
assert.equal(tab.mounted('print').hasModel, true)
assert.equal(tab.mounted('figure').id, 'piece4')
assert.equal(tab.pageKey(tab.mounted('print')), 'book/piece2')
assert.equal(tab.pageKey(tab.asPage(tab.chosen('art'))), 'book/piece2')
assert.equal(tab.pageKey({ id: 'piece0', mount: 'print' }), 'piece0')
console.log('Model renders in the book preserve the independent figure selection.')
