// Merge only fixed meshes in the coordinate system of one moving parent.
// Leave controls, screens and custom skiff shaders independent.
const T = window.THREE
export function batch(parent, { tint = false, skiff = false, lane } = {}) {
  const batches = new Map()
  parent.updateMatrixWorld(true)
  const inverse = parent.matrixWorld.clone().invert()
  parent.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.map ||
      o.userData.command ||
      (o.material.transparent && !lane)
    )
      return
    const m = o.material
    if (skiff && m.isMeshPhysicalMaterial) {
      const geo = o.geometry
      geo.setAttribute('grainPosition', geo.attributes.position)
      geo.setAttribute('grainNormal', geo.attributes.normal)
    }
    // Only the plain prop and lily paints can be moved into vertex colors.
    const key = tint
      ? [
          m.type,
          m.side,
          m.roughness,
          m.metalness,
          m.transparent,
          m.wireframe,
        ].join(':')
      : m.uuid
    const id = key + ':' + o.castShadow + ':' + o.receiveShadow
    if (!batches.has(id)) batches.set(id, [])
    batches.get(id).push(o)
  })
  const transform = new T.Matrix4(),
    normalMatrix = new T.Matrix3(),
    v = new T.Vector3()
  for (const pieces of batches.values()) {
    if (pieces.length < 2 && !lane) continue
    const first = pieces[0]
    const mat = tint ? first.material.clone() : first.material
    if (tint) {
      mat.vertexColors = true
      mat.color.set(0xffffff)
    }
    // Allocate the final GPU buffers once. Do not clone each input geometry
    // or grow temporary arrays of JS numbers as the boat is being assembled.
    let count = 0,
      indices = 0
    for (const { geometry } of pieces) {
      count += geometry.attributes.position.count
      indices += geometry.index?.count ?? geometry.attributes.position.count
    }
    const combined = new T.BufferGeometry()
    function attribute(name, width = 3) {
      const array = new Float32Array(count * width)
      combined.setAttribute(name, new T.BufferAttribute(array, width))
      return array
    }
    const pos = attribute('position'),
      norm = attribute('normal')
    const color = tint && attribute('color')
    const lanes = lane && attribute('lane', 1)
    const grain = skiff && mat.isMeshPhysicalMaterial
    const localPosition = grain && attribute('grainPosition')
    const localNormal = grain && attribute('grainNormal')
    const index =
      count > 65535 ? new Uint32Array(indices) : new Uint16Array(indices)
    combined.setIndex(new T.BufferAttribute(index, 1))
    let base = 0,
      offset = 0
    for (const p of pieces) {
      const geo = p.geometry
      const { position, normal, color: c } = geo.attributes
      transform.multiplyMatrices(inverse, p.matrixWorld)
      normalMatrix.getNormalMatrix(transform)
      if (grain) {
        localPosition.set(position.array, base * 3)
        localNormal.set(normal.array, base * 3)
      }
      if (lanes) lanes.fill(lane(p), base, base + position.count)
      const n = geo.index?.count ?? position.count
      for (let i = 0; i < n; i++)
        index[offset++] = base + (geo.index ? geo.index.getX(i) : i)
      for (let i = 0; i < position.count; i++) {
        const j = (base + i) * 3
        v.fromBufferAttribute(position, i)
          .applyMatrix4(transform)
          .toArray(pos, j)
        v.fromBufferAttribute(normal, i)
          .applyNormalMatrix(normalMatrix)
          .toArray(norm, j)
        if (color) {
          const rgb = p.material.color
          color[j] = rgb.r * (c ? c.getX(i) : 1)
          color[j + 1] = rgb.g * (c ? c.getY(i) : 1)
          color[j + 2] = rgb.b * (c ? c.getZ(i) : 1)
        }
      }
      base += position.count
      p.removeFromParent()
    }
    const m = new T.Mesh(combined, mat)
    m.castShadow = first.castShadow
    m.receiveShadow = first.receiveShadow
    parent.add(m)
  }
  return parent
}
