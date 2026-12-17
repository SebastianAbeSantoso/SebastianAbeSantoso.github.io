export function unpack(buffer) {
  const index = new DataView(buffer)
  if (index.getUint32(0) !== 0x41423031) throw Error('Unknown model header')
  const slots = index.getUint32(4, true),
    vertices = index.getUint32(8, true),
    count = index.getUint32(12, true)
  const start = 16 + 8 * slots,
    tail = start + 20 * vertices
  if (
    !vertices ||
    vertices > 65536 ||
    !slots ||
    slots > 256 ||
    tail + count * 2 !== buffer.byteLength
  )
    throw Error('Invalid model size')
  let read = tail
  const groups = []
  for (let i = 0; i < slots; i++) {
    const slot = index.getUint32(16 + 8 * i, true),
      n = index.getUint32(20 + 8 * i, true)
    if (n % 3 || read + n * 2 > buffer.byteLength)
      throw Error('Invalid face group')
    const position = new Float32Array(n * 3),
      uv = new Float32Array(n * 2)
    for (let j = 0; j < n; j++, read += 2) {
      const p = start + index.getUint16(read, true) * 20
      if (p >= tail) throw Error('Invalid vertex index')
      for (let c = 0; c < 3; c++)
        position[3 * j + c] = index.getFloat32(p + c * 4, true)
      uv[j * 2] = index.getFloat32(p + 12, true)
      uv[j * 2 + 1] = index.getFloat32(p + 16, true)
    }
    groups.push({ slot, position, uv })
  }
  if (read !== buffer.byteLength) throw Error('Missing faces')
  return groups
}

export async function loadFigure(file, asset) {
  const path = asset(file)
  try {
    const res = await fetch(path)
    if (!res.ok) throw Error('Model response ' + res.status)
    return unpack(await res.arrayBuffer())
  } catch (err) {
    // The original exports can still be served from an older or incomplete site build.
    const res = await fetch(asset(file.replace('.bin', '.json')))
    if (!res.ok) throw err
    const rows = await res.json()
    return Array.from(new Set(rows.map((v) => v[5])), (slot) => {
      const vs = rows.filter((v) => v[5] === slot)
      return {
        slot,
        position: Float32Array.from(vs.flatMap((v) => v.slice(0, 3))),
        uv: Float32Array.from(vs.flatMap((v) => v.slice(3, 5))),
      }
    })
  }
}
