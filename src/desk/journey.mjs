// Camera keys in desk coordinates. Elevation and azimuth are in radians.
// Use the same path in either direction, including when a stage link interrupts a drag.
export const stages = ['concept', 'mesh', 'texture', 'rig', 'animate']
// The turntable starts a new study. Older links from the artwork index
// should still show the finished textured model, not the first drawing.
export function studyRoute(id, figures) {
  const workflow = id === 'workflow' || id.startsWith('workflow/')
  const piece = workflow ? id.slice(9) : id
  const figure = figures.find((p) => p.id === piece)
  if (workflow && (!piece || figure)) return { figure: figure || figures[0], stage: 0 }
  if (figure || ['ayu', '3d', 'models'].includes(id))
    return { figure: figure || figures[0], stage: 2 }
  return null
}

export const clamp = (n) => Math.min(1, Math.max(0, n))
export function ramp(a, b, p) {
  const x = clamp((p - a) / (b - a))
  return x * x * (3 - 2 * x)
}
// Analytic critically damped follower. Reversing a wheel gesture preserves
// velocity and carries no time debt into the next gesture after a pause.
export function follow(state, dt, reduce = false) {
  const { position, velocity, target } = state
  if (reduce || (Math.abs(position - target) < 0.00014 && Math.abs(velocity) < 0.002)) {
    state.position = reduce ? Math.round(target) : target
    state.velocity = 0
    return false
  }
  const omega = 16.8,
    h = dt / 1000,
    decay = Math.exp(-omega * h)
  const offset = position - target
  const slope = velocity + omega * offset
  state.velocity = (velocity - omega * slope * h) * decay
  state.position = target + (offset + h * slope) * decay
  return true
}
// Shape-preserving Hermite interpolation. At a reversal the tangent is zero.
// At a pass-through key it is shared by both spans, including nonuniform keys.
function curve(keys, i, j, u) {
  const a = keys[i],
    b = keys[i + 1]
  const slope = (k) => (keys[k + 1][j] - keys[k][j]) / (keys[k + 1][0] - keys[k][0])
  const tangent = (k) => {
    if (k === 0 || k === keys.length - 1) return 0
    const l = slope(k - 1),
      r = slope(k)
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r)
  }
  const d = b[0] - a[0]
  return (
    a[j] +
    (b[j] - a[j]) * u * u * (3 - 2 * u) +
    d * u * (1 - u) * ((1 - u) * tangent(i) - u * tangent(i + 1))
  )
}
export function flight(aspect, tall, book) {
  const { x, z, y } = book.position
  const a = book.rotation.y,
    s = book.scale.x
  const size = Math.max(s * 0.65, (s * 0.855) / aspect)
  const modelSize = Math.max(2.76, 1.68 / aspect)
  // Rise from the spread, pass the mat at an oblique angle, orbit into the
  // paint reveal, then come around to the side so footfalls are legible.
  const keys = [
    // scroll, aim xyz, azimuth, elevation, vertical field at aim, lens shift
    [0, x, y + 0.022, z, a - 0.078, 1.304, size, tall ? -0.065 : -0.017],
    [0.25, x * 0.935, 0.138, z * 0.965, a + 0.057, 1.17, size * 1.14, tall ? -0.065 : -0.022],
    [0.54, x * 0.5, 0.628, z * 0.69, 0.396, 0.938, Math.max(3.35, 2.9 / aspect), 0.022],
    [0.78, x * 0.087, 0.883, z * 0.21, 0.176, 0.565, Math.max(3.09, 1.87 / aspect), -0.041],
    [1, 0, 1.026, 0.175, -0.29, 0.3, modelSize * 1.02, -0.03],
    [1.4, 0, 1.042, 0.175, -0.515, 0.153, modelSize * 0.967, -0.03],
    [2, 0, 1.076, 0.175, 0.064, 0.205, modelSize * 0.96, -0.044],
    [2.46, 0, 1.038, 0.175, 0.765, 0.333, modelSize * 0.985, -0.055],
    [3, 0, 1.01, 0.175, 0.319, 0.196, modelSize * 1.075, -0.105],
    [3.48, 0, 1.009, 0.175, -0.169, 0.155, modelSize * 1.1, -0.118],
    [4, 0, 1.009, 0.175, -0.413, 0.191, modelSize * 1.1, -0.119],
  ]
  return (progress) => {
    const p = 4 * clamp(progress / 4)
    let i = 0
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++
    const u = (p - keys[i][0]) / (keys[i + 1][0] - keys[i][0])
    const at = (j) => curve(keys, i, j, u)
    return { x: at(1), y: at(2), z: at(3), az: at(4), el: at(5), height: at(6), sy: at(7) }
  }
}
