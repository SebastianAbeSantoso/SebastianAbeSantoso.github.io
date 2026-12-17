// One deck, five shots. The sixth cue resolves the last move into the live camera.
// The matched discs are 70 mm and 29.5 mm across in deck space.
export const shots = [
  [0, 'seal'],
  [1.8, 'button'],
  [4.08, 'folio'],
  [6.54, 'paper'],
  [7.64, 'figure'],
  [10.1, 'lake'],
]
export const duration = 13
const [, [buttonIn], [folioIn], [detailIn], [figureIn]] = shots
const T = window.THREE
const clamp = (x) => Math.max(0, Math.min(1, x))
const mix = (a, b, x) => a + (b - a) * x
const ramp = (x, a, b) => clamp((x - a) / (b - a))
function ease(x) {
  return x * x * (3 - 2 * x)
}
function smooth(x) {
  return x * x * x * (x * (x * 6 - 15) + 10)
}
function glide(x, a, b) {
  return ease(ramp(x, a, b))
}
const seal = [-0.0266, 0.4479, -1.25992],
  red = [-0.2989, 0.43814, -0.34751]
const game = [-0.241, 0.409, -0.576],
  print = [0.28548, 0.693, 0.33215]
export function framing() {
  const cam = new T.PerspectiveCamera(36, 1, 0.01, 240)
  const aim = new T.Vector3(),
    direction = new T.Vector3(),
    q = new T.Quaternion(),
    tmp = new T.Vector3()
  const travel = (a, b, t) => aim.fromArray(a).lerp(tmp.fromArray(b), t)
  return (s, boat, base, target, scale) => {
    let yaw,
      tilt,
      h,
      d,
      roll = 0,
      focus = 0,
      blur = 1,
      band = 0.044,
      fill = 0.18
    let press = 0,
      turn = 0,
      out = 0,
      fit = 0.86
    cam.aspect = base.right / base.top
    // The cut is authored against these two surfaces, regardless of what's on deck.
    const paper = print
    const eye = [0.294, 0.642, 0.354]
    if (s < buttonIn) {
      // Track along the fold. The red seal arrives on centre before the cut.
      const u = s / buttonIn,
        v = 0.15 * u + 0.85 * ease(u)
      travel([0.008, 0.417, -1.169], seal, v)
      yaw = mix(-1.76, -2.18, v)
      tilt = mix(0.72, 1.28, v)
      h = mix(0.415, 0.216, v)
      roll = mix(-0.06, 0.015, v)
      d = mix(0.78, 0.49, v)
      band = 0.013
      blur = 1.25
      fit = mix(0.91, 0.72, v)
    } else if (s < folioIn) {
      // Carry the circle across the edit, then let the spring release the camera.
      const u = ramp(s, buttonIn, folioIn)
      press = glide(s, 1.84, 1.982) * (1 - glide(s, 1.982, 2.16))
      const v = glide(s, 1.99, 3.74) * 0.87 + 0.13 * u
      travel(red, game, v)
      aim.z -= 0.042 * u ** 3
      yaw = mix(-1.91, -2.28, v)
      tilt = mix(0.93, 1.09, v)
      h = mix(0.091, 0.53, v) + u ** 3 * 0.05
      d = mix(0.3, 0.996, v)
      roll = mix(0.015, -0.064, v)
      band = mix(0.01, 0.14, v)
      fit = mix(0.72, 1.12, v)
      blur = 1.16
    } else if (s < detailIn) {
      // Slide past the laptop hinge. Pull focus through to the print behind it.
      const u = ramp(s, folioIn, detailIn),
        v = 0.37 * u + 0.63 * ease(u)
      travel([-0.155, 0.54, 0.328], paper, v)
      aim.y -= 0.015 * v
      yaw = mix(-1.29, -2.13, v)
      tilt = mix(0.26, 0.394, v)
      d = mix(1.35, 1.13, v)
      h = mix(0.679, 0.532, v)
      roll = mix(0.035, -0.015, v)
      focus = -0.24 * (1 - glide(u, 0.09, 0.7))
      band = 0.07
      blur = 1.24
      fit = 0.89
    } else if (s < figureIn) {
      // Drawn gaze. A short insert, keeping the eyes at the incoming eyeline.
      const v = ramp(s, detailIn, figureIn)
      aim.fromArray(eye)
      aim.z += 0.028 * (1 - v)
      yaw = mix(-2.035, -2.193, v)
      tilt = 0.336
      d = 0.56
      h = mix(0.204, 0.184, v)
      roll = mix(-0.025, 0.01, v)
      band = 0.048
      fit = 0.85
    } else {
      // Camera and figure turn in opposite directions, then meet head on.
      const v = ramp(s, figureIn, 10.42),
        arc = 1 - (1 - v) ** 2.4
      const lift = glide(s, 8.01, 10.64)
      out = smooth(ramp(s, 9.58, 12.67))
      turn = mix(-0.156, 0.15, arc) * (1 - glide(s, 9.3, 11.2))
      travel([0.291, 0.837, -0.558], [0.35, 0.671, -0.52], lift)
      yaw = mix(-1.895, -2.32, arc)
      tilt = mix(0.245, 0.386, arc)
      d = mix(0.586, 1.72, 0.22 * arc + 0.78 * lift)
      h = mix(0.208, 0.899, 0.22 * arc + 0.78 * lift)
      roll = mix(0.01, -0.027, arc)
      band = mix(0.053, 0.194, lift)
      blur = 1.23 * (1 - glide(s, 9.9, 11.8))
      fill = 0.88 * (1 - out)
      fit = 0.92
    }
    boat.localToWorld(aim)
    boat.getWorldQuaternion(q)
    direction
      .set(
        Math.sin(yaw) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(yaw) * Math.cos(tilt),
      )
      .applyQuaternion(q)
    aim.lerp(target, out)
    direction
      .lerp(tmp.copy(base.position).sub(target).normalize(), out)
      .normalize()
    const height = mix(h * Math.max(1, fit / cam.aspect), scale, out)
    const safe =
      height / (2 * Math.tan(Math.max(0.09, Math.asin(direction.y) - 0.072)))
    const dist = Math.max(safe, d / (1 - 0.994 * out))
    cam.position.copy(aim).addScaledVector(direction, dist)
    cam.lookAt(aim)
    cam.rotateZ(roll * (1 - out))
    cam.fov = (360 * Math.atan(height / (2 * dist))) / Math.PI
    cam.near = Math.max(0.008, dist - 6)
    cam.far = dist + 56
    cam.focus = dist + focus
    cam.updateProjectionMatrix()
    // The casts have the same horizon and shared movement during this blend.
    const homeMix = smooth(ramp(s, 10.98, 11.74))
    Object.assign(cam.userData, { blur, band, fill, press, turn, homeMix })
    return cam
  }
}
