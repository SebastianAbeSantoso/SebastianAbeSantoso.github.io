// Preserve the exact Float32 vertices the old loader submitted to Three.js.
// Share repeated position/UV pairs on disk only. The player expands the faces
// again so their normals and wireframe edges stay the same.
import fs from 'node:fs'
import { unpack } from '../src/model.mjs'
import assert from 'node:assert/strict'

export function pack(rows) {
  const groups = new Map(),
    vertices = new Map()
  assert.equal(rows.length % 3, 0)
  for (let i = 0; i < rows.length; i++) {
    const v = rows[i]
    assert(
      v.length === 6 &&
        v.every(Number.isFinite) &&
        v[5] === rows[i - (i % 3)][5],
    )
    const key = v.slice(0, 5).join(',')
    if (!vertices.has(key)) vertices.set(key, vertices.size)
    if (!groups.has(v[5])) groups.set(v[5], [])
    groups.get(v[5]).push(vertices.get(key))
  }
  assert(vertices.size <= 65536)
  const bytes = Buffer.alloc(
    16 + 8 * groups.size + 20 * vertices.size + 2 * rows.length,
  )
  bytes.write('AB01', 0)
  bytes.writeUInt32LE(groups.size, 4)
  bytes.writeUInt32LE(vertices.size, 8)
  bytes.writeUInt32LE(rows.length, 12)
  let offset = 16
  for (const [id, indices] of groups) {
    bytes.writeUInt32LE(id, offset)
    bytes.writeUInt32LE(indices.length, offset + 4)
    offset += 8
  }
  for (const v of vertices.keys())
    for (const f of v.split(',')) {
      bytes.writeFloatLE(+f, offset)
      offset += 4
    }
  for (const indices of groups.values())
    for (const i of indices) {
      bytes.writeUInt16LE(i, offset)
      offset += 2
    }
  return bytes
}
for (const file of ['figurine', 'mochi']) {
  const src = JSON.parse(fs.readFileSync('art/' + file + '.json', 'utf8'))
  const out = pack(src)
  const mesh = unpack(
    out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength),
  )
  let total = 0
  for (const { slot, position, uv } of mesh) {
    const group = src.filter((v) => v[5] === slot)
    assert.deepEqual(
      position,
      Float32Array.from(group.flatMap((v) => v.slice(0, 3))),
    )
    assert.deepEqual(uv, Float32Array.from(group.flatMap((v) => v.slice(3, 5))))
    total += position.length / 3
  }
  assert.equal(total, src.length)
  const path = 'art/' + file + '.bin'
  if (process.argv.includes('--check'))
    assert.deepEqual(fs.readFileSync(path), out)
  else fs.writeFileSync(path, out)
  console.log(file, total / 3, 'triangles verified,', out.length, 'bytes')
}
