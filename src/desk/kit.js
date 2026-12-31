import { createChamferBox } from '../materials.js'
export const T = window.THREE
export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function random(seed = 4531) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function group(parent, x = 0, y = 0, z = 0, r = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = r
  parent.add(g)
  return g
}
export function mat(color, extra = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.72, ...extra })
}
export function mesh(p, geo, m, x, y, z) {
  const item = new T.Mesh(geo, m.isMaterial ? m : mat(m))
  p.add(item)
  item.position.set(x, y, z)
  item.castShadow = item.receiveShadow = true
  return item
}
export const box = (p, x, y, z, w, h, d, m, r = 0.01) =>
  mesh(p, createChamferBox(w, h, d, r, 2), m, x, y, z)
export const cyl = (p, x, y, z, r, h, m, b = r, s = 40) =>
  mesh(p, new T.CylinderGeometry(r, b, h, s), m, x, y, z)
export const orb = (p, x, y, z, r, m) => mesh(p, new T.SphereGeometry(r, 18, 14), m, x, y, z)
export function line(p, points, r, m) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a))),
      points.length * 5,
      r,
      8,
    ),
    m,
    0,
    0,
    0,
  )
}
export function flat(p, x, y, z, w, d, t, unlit = false) {
  const m = unlit ? new T.MeshBasicMaterial({ map: t }) : mat(0xffffff, { map: t })
  const plane = mesh(p, new T.PlaneGeometry(w, d), m, x, y, z)
  plane.rotation.x = -Math.PI / 2
  plane.castShadow = false
  return plane
}
let shadow
export function shade(p, x, z, w, h, opacity = 0.52, level = 0.007) {
  shadow ??= paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#231210')
    g.addColorStop(0.5, '#291811b0')
    g.addColorStop(0.85, '#28131326')
    g.addColorStop(1, '#28131300')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const plane = flat(p, x, level, z, w, h, shadow, true)
  Object.assign(plane.material, { transparent: true, opacity, depthWrite: false })
  return plane
}
export function mark(c, str, x, y, size, color = '#373c3a', font = 'monospace', weight = 'bold') {
  c.font = weight + ' ' + size + 'px ' + font
  c.fillStyle = color
  c.fillText(str, x, y)
}
