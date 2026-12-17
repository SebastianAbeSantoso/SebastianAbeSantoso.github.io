// Batch fixed meshes in the coordinate system of a single moving parent.
// Each pickable prop keeps its own group. Avoid vertex-space materials such
// as directional wood and the handheld buttons.
const T = window.THREE
export function batch(parent, tint = false) {
  const batches = new Map()
  parent.updateMatrixWorld(true)
  const inverse = parent.matrixWorld.clone().invert()
  parent.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.map ||
      o.userData.command ||
      (o.material.transparent && !tint)
    )
      return
    const m = o.material
    const id = tint ? m.type + ':' + m.transparent : m.uuid
    if (!batches.has(id)) batches.set(id, [])
    batches.get(id).push(o)
  })
  for (const pieces of batches.values()) {
    if (pieces.length < 2) continue
    const pos = [],
      norm = [],
      color = [],
      index = []
    const mat = pieces[0].material.clone()
    if (tint) {
      mat.vertexColors = true
      mat.color.set(0xffffff)
    }
    for (const p of pieces) {
      const geo = p.geometry
        .clone()
        .applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, p.matrixWorld))
      const { position, normal, color: c } = geo.attributes
      const base = pos.length / 3
      for (let i = 0; i < (geo.index ? geo.index.count : position.count); i++)
        index.push(base + (geo.index ? geo.index.getX(i) : i))
      for (let i = 0; i < position.count; i++) {
        pos.push(position.getX(i), position.getY(i), position.getZ(i))
        norm.push(normal.getX(i), normal.getY(i), normal.getZ(i))
        if (tint) {
          const rgb = p.material.color
          color.push(
            rgb.r * (c ? c.getX(i) : 1),
            rgb.g * (c ? c.getY(i) : 1),
            rgb.b * (c ? c.getZ(i) : 1),
          )
        }
      }
      geo.dispose()
      p.removeFromParent()
    }
    const combined = new T.BufferGeometry()
    combined.setIndex(index)
    combined.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    combined.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
    if (tint)
      combined.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    const m = new T.Mesh(combined, mat)
    m.castShadow = pieces[0].castShadow
    m.receiveShadow = pieces[0].receiveShadow
    parent.add(m)
  }
  return parent
}
