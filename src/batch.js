// Batch fixed meshes in the coordinate system of a single moving parent.
// Keep pickable controls separate. For the skiff, preserve local coordinates
// for the procedural timber and brass, even after baking transforms.
const T = window.THREE
export function batch(parent, tint = false, skiff = false) {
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
    if (skiff && m.isMeshPhysicalMaterial) {
      const geo = o.geometry
      geo.setAttribute('grainPosition', geo.attributes.position)
      geo.setAttribute('grainNormal', geo.attributes.normal)
    }
    const key = tint ? m.type + ':' + m.transparent : m.uuid
    const id = key + ':' + o.castShadow + ':' + o.receiveShadow
    if (!batches.has(id)) batches.set(id, [])
    batches.get(id).push(o)
  })
  for (const pieces of batches.values()) {
    if (pieces.length < 2) continue
    const pos = [],
      norm = [],
      color = [],
      index = []
    const mat = tint ? pieces[0].material.clone() : pieces[0].material
    const localPosition = [],
      localNormal = []
    if (tint) {
      mat.vertexColors = true
      mat.color.set(0xffffff)
    }
    for (const p of pieces) {
      const geo = p.geometry
        .clone()
        .applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, p.matrixWorld))
      const { position, normal, color: c } = geo.attributes
      if (skiff && mat.isMeshPhysicalMaterial) {
        const local = p.geometry.attributes
        for (const x of local.position.array) localPosition.push(x)
        for (const x of local.normal.array) localNormal.push(x)
      }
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
    if (localPosition.length) {
      combined.setAttribute(
        'grainPosition',
        new T.Float32BufferAttribute(localPosition, 3),
      )
      combined.setAttribute(
        'grainNormal',
        new T.Float32BufferAttribute(localNormal, 3),
      )
    }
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
