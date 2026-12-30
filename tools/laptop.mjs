import assert from 'node:assert/strict'
import fs from 'node:fs'
import { runInNewContext } from 'node:vm'
import { projectIndex } from '../src/laptop/browser.mjs'
import { projectPanel } from '../src/laptop/projection.mjs'

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const projects = read('data/works.json').filter(p => p.section === 'software')
const { studies } = read('data/folio.json')
assert.ok(projects.length > 0)
assert.equal(new Set(projects.map(p => p.id)).size, projects.length)
for (const [i, p] of projects.entries()) {
  assert.ok(p.id && p.title && (studies[p.id]?.[2]?.length || p.note))
  if (i < 9) assert.equal(projectIndex(projects, 0, String(i + 1)), i)
}
const last = projects.length - 1
for (const key of ['ArrowRight', 'ArrowDown', 'Home'])
  assert.equal(projectIndex(projects, last, key), 0)
for (const key of ['ArrowLeft', 'ArrowUp', 'End'])
  assert.equal(projectIndex(projects, 0, key), last)
for (const key of ['0', '2', 'Tab', 'Escape', 'Enter', 'F5'])
  assert.equal(projectIndex([projects[0]], 0, key), -1)
assert.equal(projectIndex([], 0, 'ArrowRight'), -1)

// Compare CSS coordinates to independent Three.js projections. Include a
// shifted lens and a parent transform so a simple bounding box cannot pass.
const env = {}
runInNewContext(fs.readFileSync('vendor/three/three.r170.min.js', 'utf8'), env)
const T = env.THREE
const plane = new T.Mesh(new T.PlaneGeometry(.493, .274))
const parent = new T.Group()
parent.add(plane)
parent.position.set(-.06, .1, 0)
parent.scale.setScalar(.79)
plane.rotation.x = -.28
const face = { style: {} }
const align = projectPanel(T, plane, face)
let error = 0
const sizes = new Set()
for (const [w,h] of [[1440,900], [390,844], [844,390]]) {
  const camera = new T.PerspectiveCamera(32, w/h, .02, 50)
  camera.position.set(.14, .35, w < 500 ? 1.65 : .94)
  camera.lookAt(parent.position)
  camera.projectionMatrix.elements[8] = w > h ? -.32 : 0
  camera.updateMatrixWorld()
  align(camera, w, h, 0)
  assert.ok(face.inert && face.style.opacity === '0')
  for (const angle of [-.38, 0, .32]) {
    parent.rotation.set(.03, angle, -.07)
    parent.updateMatrixWorld()
    align(camera, w, h, 1)
    assert.ok(!face.inert && face.style.opacity === '1')
    sizes.add(face.style.width)
    const css = new T.Matrix4().fromArray(face.style.transform.slice(9,-1).split(',').map(Number))
    for (const u of [0, .5, 1]) for (const v of [0, .5, 1]) {
      const projected = new T.Vector3((u-.5)*.493, (.5-v)*.274, 0)
        .applyMatrix4(plane.matrixWorld).project(camera)
      const dom = new T.Vector3(u*parseFloat(face.style.width), v*parseFloat(face.style.height), 0)
        .applyMatrix4(css)
      error = Math.max(error, Math.hypot(dom.x - (1+projected.x)*w/2, dom.y - (1-projected.y)*h/2))
    }
  }
}
assert.equal(sizes.size, 2)
const camera = new T.PerspectiveCamera(30, 1.6, .02, 50)
for (const distance of [3, 1.5, .85]) {
  camera.position.z = distance
  camera.updateMatrixWorld()
  align(camera, 1440, 900, .97, .55)
  assert.equal(face.style.width, '560px', 'Keep the final layout through the approach')
}
assert.ok(error < .03, 'Projected screen was off by ' + error + 'px')
console.log('Laptop navigation and screen alignment passed. Max error ' + error.toFixed(4) + 'px')
