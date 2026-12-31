import { ramp } from './journey.mjs'

// The long wrap and the legs were exported in the same material slot.
// Cut connectivity at the waist, then flood the hem's island. Weld by
// position across UV seams so a vertex on either side gets the same weight.
export function garment(position) {
  const vertices = new Map(),
    refs = []
  for (let i = 0; i < position.length; i += 3) {
    const key = position[i] + ',' + position[i + 1] + ',' + position[i + 2]
    if (!vertices.has(key)) vertices.set(key, { links: [], hem: false })
    refs.push(vertices.get(key))
  }
  const pending = []
  for (let i = 0; i < refs.length; i += 3) {
    const k = 3 * i
    if (Math.max(position[k + 1], position[k + 4], position[k + 7]) > 0.425) continue
    for (let j = 0; j < 3; j++) {
      const cur = refs[i + j]
      cur.links.push(refs[i + ((j + 1) % 3)])
      if (position[k + 3 * j] < -0.115) pending.push(cur)
    }
  }
  while (pending.length) {
    const v = pending.pop()
    if (v.hem) continue
    v.hem = true
    pending.push(...v.links)
  }
  return Uint8Array.from(refs, (v) => Number(v.hem))
}

// Shape each continuous hem around the excursion of both legs in pelvis
// space. Using independent thigh weights here splits the fabric at the seam.
export function drape(point, rig) {
  const { mo, joints } = rig
  const { x, y, z } = point
  const drop = Math.max(0, (mo ? 0.473 : 0.335) - y)
  if (!drop) return
  let near = 0,
    far = 0,
    width = 0,
    lift = 0,
    side = 0
  for (const { thigh, knee, upper } of joints) {
    const a = thigh.rotation.x,
      b = a + knee.rotation.x
    const top = Math.min(drop, upper),
      bottom = drop - top
    const offset = -top * Math.sin(a) - bottom * Math.sin(b)
    if (x > 0 === thigh.userData.anchor.x > 0) side = offset
    near = Math.max(near, offset)
    far = Math.min(far, offset)
    width = Math.max(width, drop * Math.abs(Math.sin(thigh.rotation.z)))
    lift = Math.max(lift, top * (1 - Math.cos(a)) + bottom * (1 - Math.cos(b)))
  }
  const front = mo ? ramp(-0.066, 0.045, z) : ramp(-0.062, 0.101, z)
  const span = near - far
  const open = ramp(0.0, 0.076, span)
  const length = ramp(0, mo ? 0.18 : 0.14, drop)
  const wrap = mo ? ramp(0.012, 0.11, Math.abs(x)) * 0.79 : ramp(0.065, 0.16, Math.abs(x)) * 0.42
  const swing = near * front + far * (1 - front)
  point.z +=
    swing * (1 - wrap) * (mo ? 1.07 : 1.11) +
    side * wrap +
    (2 * front - 1) * open * length * (mo ? 0.021 : 0.008)
  point.x += Math.max(-1, Math.min(1, x / 0.088)) * (width * 0.81 + length * open * 0.014)
  point.y += lift * (mo ? 0.62 : 0.58)
}
