import { createTurn, bendRow } from './turn.mjs'
import { paperStyle, paintSpread } from './paper.mjs'

const width = 0.375, height = 0.45
const cols = 36, rows = 10

// Local coordinates: spine at x=0, +Y up, +Z towards the reader.
// The host owns the camera, input, work selection and animation loop.
export function createSketchbook({
  THREE: T, pages, asset = path => path, invalidate = () => {},
  style = {}, paint = paintSpread, duration = 690, resolution = 800,
}) {
  const theme = { ...paperStyle, ...style }
  const motion = createTurn(pages.length, duration)
  const group = new T.Group()
  const cache = new Map()
  const canvasSize = Math.round(resolution * 1.2)
  function face() {
    const node = document.createElement('canvas')
    node.width = resolution
    node.height = canvasSize
    const map = new T.CanvasTexture(node)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return map
  }
  function release(pair) {
    pair.image.onload = pair.image.onerror = null
    pair.left.dispose()
    pair.right.dispose()
  }
  function spread(index) {
    if (cache.has(index)) return cache.get(index)
    const entry = pages[index]
    const pair = { left: face(), right: face(), image: new Image() }
    cache.set(index, pair)
    function draw() {
      if (cache.get(index) !== pair) return
      paint({
        left: pair.left.image.getContext('2d'), right: pair.right.image.getContext('2d'),
        entry, image: pair.loaded ? pair.image : null, failed: pair.failed,
        index, total: pages.length, style: theme,
      })
      pair.left.needsUpdate = pair.right.needsUpdate = true
      if (pair.loaded || pair.failed) invalidate()
    }
    pair.draw = draw
    pair.image.onload = () => { pair.loaded = true; draw() }
    pair.image.onerror = () => { pair.failed = true; draw() }
    pair.image.crossOrigin = 'anonymous'
    pair.image.src = asset(entry.image)
    draw()
    return pair
  }
  // The initial paint can precede local font loading.
  document.fonts?.ready.then(() => {
    for (const pair of cache.values()) pair.draw()
  })

  function surface(parent, reverse = false) {
    const geo = new T.PlaneGeometry(width, height, cols, rows)
    const { position, uv } = geo.attributes
    const color = new T.BufferAttribute(new Float32Array(position.count * 3).fill(1), 3)
    geo.setAttribute('color', color)
    if (reverse) {
      const a = geo.index.array
      for (let i = 0; i < a.length; i += 3) {
        const tmp = a[i]
        a[i] = a[i + 1]
        a[i + 1] = tmp
      }
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
    }
    const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({
      vertexColors: true, toneMapped: false,
    }))
    mesh.frustumCulled = false
    parent.add(mesh)
    return mesh
  }

  // A bound page rolls up from the gutter before it settles at the edge.
  const rise = u => .011 * Math.sin(Math.PI * Math.sqrt(u))
  function stack(side) {
    const holder = new T.Group()
    group.add(holder)
    function slab(color, w, h, d, x, y, z) {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d),
        new T.MeshStandardMaterial({ color, roughness: 0.85 }))
      mesh.position.set(x * side, y, z)
      mesh.castShadow = true
      holder.add(mesh)
    }
    slab(theme.cover, width + .017, height + .033, .014, width / 2 + .008, 0, -.024)
    slab(theme.paper, width + .005, height + .005, .016, width / 2, 0, -.009)
    slab('#cbad85', width + .006, height + .006, .0016, width / 2, 0, -.007)
    if (side === 1) slab(theme.ribbon, .025, .068, .002, .31, -.24, -.012)
    const sheet = surface(holder)
    sheet.position.x = side * width / 2
    sheet.userData.side = side
    const pos = sheet.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const u = (i % (cols + 1)) / cols
      pos.setZ(i, rise(side < 0 ? 1 - u : u))
    }
    return { holder, sheet }
  }
  const left = stack(-1), right = stack(1)
  const front = surface(group), back = surface(group, true)
  const points = Array.from({ length: cols + 1 }, () => ({}))
  function bend(progress) {
    const strength = Math.sin(Math.PI * progress)
    for (let row = 0; row <= rows; row++) {
      bendRow(points, progress, row / rows, width)
      for (let i = 0; i <= cols; i++) {
        const k = row * (cols + 1) + i
        const { x, z, light } = points[i]
        const lift = rise(i / cols) * (1 - strength)
        for (const mesh of [front, back]) {
          const { position, color } = mesh.geometry.attributes
          position.setXYZ(k, x, height * (0.5 - row / rows), z + lift + .00065)
          color.setXYZ(k, light, light, light)
        }
        // A soft band follows the sheet across the paper beneath it.
        for (const mesh of [left.sheet, right.sheet]) {
          const u = (i / cols - 0.5) * mesh.userData.side
          const shade = 1 - 0.07 * Math.cos(2 * Math.PI * Math.sqrt(u + 0.5))
          const shadow = shade - 0.39 * strength *
            Math.exp(-6 * (u - 0.83 * points[cols].x / width) ** 2)
          mesh.geometry.attributes.color.setXYZ(k, shadow, shadow, shadow)
        }
      }
    }
    for (const mesh of [front, back, left.sheet, right.sheet])
      mesh.geometry.attributes.color.needsUpdate = true
    for (const mesh of [front, back]) {
      mesh.geometry.attributes.position.needsUpdate = true
      mesh.geometry.computeBoundingSphere()
    }
  }
  let lastProgress = -1, lastLeft, lastRight
  function sync() {
    const { index, leaf } = motion
    const l = !leaf || leaf.direction > 0 ? index : leaf.to
    const r = !leaf || leaf.direction < 0 ? index : leaf.to
    if (l !== lastLeft || r !== lastRight) {
      const before = spread(l), after = spread(r)
      left.sheet.material.map = before.left
      right.sheet.material.map = after.right
      front.material.map = before.right
      back.material.map = after.left
      lastLeft = l
      lastRight = r
      // Never dispose either visible face during reversal.
      for (const [i, pair] of cache) {
        if (cache.size <= 3) break
        if (i === l || i === r) continue
        release(pair)
        cache.delete(i)
      }
    }
    front.visible = back.visible = !!leaf
    const progress = !leaf ? 0 : leaf.direction > 0 ? leaf.amount : 1 - leaf.amount
    if (lastProgress !== progress) {
      bend(progress)
      lastProgress = progress
    }
  }
  let warmed = -1
  function warmNeighbors() {
    if (motion.leaf || warmed === motion.index) return
    warmed = motion.index
    const neighbor = d => (motion.index + d + pages.length) % pages.length
    for (const [i, pair] of cache) {
      if (i === motion.index || i === neighbor(1) || i === neighbor(-1)) continue
      release(pair)
      cache.delete(i)
    }
    spread(neighbor(1))
    spread(neighbor(-1))
  }
  function show(index, direction) {
    motion.show(index, direction)
    sync()
  }
  function update(ms, { open = 1, reduced = false } = {}) {
    motion.update(ms, reduced)
    left.holder.rotation.y = -Math.PI * (1 - open)
    left.holder.position.z = -0.067 * (1 - open)
    sync()
    if (open > 0.75) warmNeighbors()
  }
  function commandAt(hit) {
    const side = hit.object.userData.side
    if (!side) return
    if (side < 0 && hit.uv.x < 0.21) return 'prev'
    if (side > 0 && hit.uv.x > 0.79) return 'next'
    return 'view'
  }
  return {
    group, show, update, commandAt,
    drag(delta) { if (motion.drag(delta)) invalidate() },
    cancel() { motion.cancel(); invalidate() },
    get moving() { return motion.moving },
    get turning() { return !!motion.leaf },
    dispose() {
      group.removeFromParent()
      group.traverse(node => {
        node.geometry?.dispose()
        node.material?.dispose()
      })
      for (const pair of cache.values()) release(pair)
      cache.clear()
    },
  }
}
