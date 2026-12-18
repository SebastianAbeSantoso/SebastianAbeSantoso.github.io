// Rebuild the two orthographic topology studies from the same exported triangles
// used by the boat. Offline only, so the index requires neither Three.js nor WebGL.
// Run with Node 22 or later from the root.
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync, crc32 } from 'node:zlib'

function uint(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(id, data) {
  const bytes = Buffer.concat([Buffer.from(id), data])
  return Buffer.concat([uint(data.length), bytes, uint(crc32(bytes))])
}
function render(file, angle) {
  const vertices = JSON.parse(readFileSync('art/' + file + '.json', 'utf8'))
  const width = 440,
    height = 896,
    S = 3,
    W = width * S,
    H = height * S
  const co = Math.cos(angle),
    si = Math.sin(angle)
  const points = vertices.map(([x, y, z]) => [
    W / 2 + (co * x + si * z) * H * 0.94,
    H * (0.97 - y * 0.94),
    co * z - si * x,
  ])
  const zbuffer = new Float32Array(W * H).fill(-Infinity),
    grey = new Uint8Array(W * H)
  for (let i = 0; i < points.length; i += 3) {
    const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = points.slice(i, i + 3)
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if (Math.abs(d) < 1e-6) continue
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
      x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)))
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))),
      y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)))
    const ha = Math.abs(d) / Math.hypot(by - cy, bx - cx),
      hb = Math.abs(d) / Math.hypot(ay - cy, ax - cx),
      hc = Math.abs(d) / Math.hypot(ay - by, ax - bx)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const a = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d
        const b = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d,
          c = 1 - a - b
        if (Math.min(a, b, c) < 0) continue
        const j = y * W + x,
          z = a * az + b * bz + c * cz
        if (z <= zbuffer[j]) continue
        zbuffer[j] = z
        grey[j] = Math.min(a * ha, b * hb, c * hc) < 1.95 ? 220 : 12
      }
  }
  const pixels = Buffer.alloc((width * 2 + 1) * height)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let sum = 0
      for (let u = 0; u < S; u++)
        for (let v = 0; v < S; v++) sum += grey[(y * S + v) * W + x * S + u]
      pixels[(width * 2 + 1) * y + 2 + x * 2] = Math.round(sum / (S * S))
    }
  writeFileSync(
    'art/' + file + '-mesh.png',
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk(
        'IHDR',
        Buffer.concat([
          uint(width),
          uint(height),
          Buffer.from([8, 4, 0, 0, 0]),
        ]),
      ),
      chunk('IDAT', deflateSync(pixels, { level: 9 })),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  )
}
render('figurine', -0.6)
render('mochi', Math.PI / 2 - 0.52)
