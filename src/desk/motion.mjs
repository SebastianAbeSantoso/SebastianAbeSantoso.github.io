import { ramp } from './journey.mjs'

// Original, periodic poses in model space. The position of each foot along
// its stride determines the angle of both leg bones, independently of frame rate.
export const seconds = { walk: 1.18, run: 0.705, fight: 2.64, wave: 3.3, break: 2.16 }
const { sin, cos, acos, PI } = Math
const tau = 2 * PI
const pulse = (t, start, hit, end) => ramp(start, hit, t) * (1 - ramp(hit, end, t))

function gait(leg, phase, drop, run, mix) {
  const swing = Math.max(0, sin(phase))
  const reach = -(run ? 0.39 : 0.28) * cos(phase)
  const lift = (run ? 0.295 : 0.098) * swing * swing * (1 + (run ? 0.65 : 0.28) * cos(phase))
  const height = 1 - drop - lift
  // Law of cosines on the two links. The knee flexes toward positive Z.
  const { upper, lower } = leg
  const length = upper + lower
  const d = Math.min(length - 0.0001, Math.hypot(height, reach) * length)
  const flex = acos(Math.min(1, (d * d - upper * upper - lower * lower) / (2 * upper * lower)))
  const thigh =
    -Math.atan2(reach, height) - Math.atan2(lower * sin(flex), upper + lower * cos(flex))
  const roll = (run ? 0.58 : 0.3) * swing * (0.6 + 0.6 * cos(phase))
  leg.thigh.rotation.x = thigh * mix
  leg.knee.rotation.x = flex * mix
  leg.ankle.rotation.x = (roll - thigh - flex) * mix
}

export function poseRig(rig, clip, t, mix, tilt) {
  const { mo, root, hips, spine, head, joints, bones } = rig
  const cycle = t / seconds[clip]
  const u = cycle - Math.floor(cycle),
    a = tau * u
  const sign = sin(a),
    stride = cos(a)
  for (const bone of bones) bone.rotation.set(0, 0, 0)
  root.position.copy(root.userData.anchor)
  head.rotation.set(mo ? -0.072 : -0.143, 0, tilt)
  let air = 0
  if (mix === 0) return air
  const m = mix
  if (clip === 'walk' || clip === 'run') {
    const fast = clip === 'run'
    // Twice per stride, compress at contact, then lengthen through toe-off.
    const drop = fast ? 0.119 - 0.023 * cos(2 * a + 0.12) : 0.051 + 0.029 * cos(2 * a - 0.55)
    root.position.x += m * (fast ? 0.01 : 0.017) * sign
    spine.rotation.x = m * (fast ? 0.205 : 0.048)
    spine.rotation.y = -m * stride * (fast ? 0.19 : 0.124)
    spine.rotation.z = -m * sign * (fast ? 0.034 : 0.045)
    head.rotation.x += m * ((fast ? -0.136 : -0.013) + 0.032 * sin(2 * a))
    head.rotation.y = m * 0.082 * stride
    head.rotation.z -= spine.rotation.z * 0.5
    for (const [i, leg] of joints.entries()) {
      const s = i === 0 ? -1 : 1
      gait(leg, a + (i === 0 ? PI : 0), drop, fast, m)
      leg.arm.rotation.set(
        m * ((fast ? 0.197 : 0.124) - s * stride * (fast ? 0.692 : 0.43)),
        0,
        -s * m * (mo ? 0.015 : 0.115),
        'YXZ',
      )
      leg.elbow.rotation.x = -m * ((fast ? 1.28 : 0.34) + s * (fast ? 0.18 : 0.14) * stride)
    }
    if (fast) air = 0.047 * m * Math.pow(Math.max(0, cos(2 * a + 0.12)), 1.4)
  } else if (clip === 'fight') {
    // Guard, jab, cross, slip under a counter, then a rising hook.
    const jab = pulse(u, 0.077, 0.147, 0.229),
      cross = pulse(u, 0.173, 0.27, 0.389)
    const duck = pulse(u, 0.36, 0.485, 0.621),
      hook = pulse(u, 0.544, 0.65, 0.807)
    const strike = jab + cross + hook
    const crouch = 0.26 + 0.22 * duck + 0.049 * cos(4 * a)
    root.position.x = m * (0.037 * duck - 0.024 * strike)
    root.position.z += 0.045 * strike * m
    spine.rotation.set(
      m * (0.11 + 0.13 * duck + 0.076 * strike),
      m * (0.18 + 0.33 * jab - 0.62 * cross + 0.41 * hook),
      m * (0.18 * duck - 0.124 * hook),
    )
    head.rotation.x += m * 0.091
    head.rotation.y = -spine.rotation.y * 0.69
    for (const [i, leg] of joints.entries()) {
      const s = i === 0 ? -1 : 1
      leg.thigh.rotation.set(m * (s * 0.19 - crouch), 0, s * 0.24 * m)
      leg.knee.rotation.x = m * crouch * 2
      leg.ankle.rotation.set(m * (-crouch - s * 0.19), 0, -s * 0.24 * m)
      const punch = i === 0 ? jab : cross,
        upper = i === 0 ? hook : 0
      leg.arm.rotation.set(
        m * (-0.63 - 0.92 * punch - 1.23 * upper),
        s * m * (0.24 * punch + 0.24 * upper),
        s * m * (-0.17 + 0.61 * upper),
        'YXZ',
      )
      leg.elbow.rotation.set(
        m * (-1.9 + 1.78 * punch + 0.85 * upper),
        0,
        -s * m * (0.62 - 0.39 * punch + 0.26 * upper),
      )
    }
  } else if (clip === 'break') {
    // Backspin and a scissor freeze. Turn around the pelvis, with the
    // shoulder girdle supporting the body. Ground contact is solved after skinning.
    const freeze = pulse(u, 0.57, 0.735, 0.973)
    // A slight slowdown into the freeze, then a quick release on beat.
    const sweep = 2 * tau * (u - 0.081 * pulse(u, 0.42, 0.814, 1))
    const spin = sweep
    const centre = m * (mo ? 0.245 : 0.335)
    root.rotation.set(
      m * (-2.09 - 0.13 * sin(2 * a) - 0.414 * freeze),
      spin,
      m * 0.154 * cos(a),
      'YXZ',
    )
    root.position.z += centre * cos(spin)
    root.position.x += centre * sin(spin)
    spine.rotation.x = m * 0.337
    head.rotation.x += 0.711 * m
    head.rotation.y = m * 0.22 * stride
    for (const [i, leg] of joints.entries()) {
      const s = i === 0 ? -1 : 1
      const scissor = sin(2 * a + (s * PI) / 2)
      leg.thigh.rotation.set(
        m * (-0.261 + 0.479 * scissor),
        0,
        s * m * (0.724 + 0.23 * cos(2 * a) - 0.28 * freeze),
      )
      leg.knee.rotation.x = m * (0.38 - 0.29 * scissor + 0.34 * freeze * (1 + s))
      leg.ankle.rotation.x = -0.13 * m
      leg.arm.rotation.set(m * (-0.82 + 0.26 * scissor), 0, s * m * (1.09 + 0.26 * stride))
      leg.elbow.rotation.x = -m * (1.2 + 0.35 * scissor)
    }
  } else {
    const wave = 0.5 - 0.5 * stride
    head.rotation.x += 0.04 * m * sin(2 * a)
    head.rotation.y = 0.27 * m * sign
    head.rotation.z += 0.1 * m * wave
    spine.rotation.z = 0.035 * m * sin(2 * a)
    spine.rotation.y = 0.11 * m * sign
    joints[1].arm.rotation.z = (mo ? 0.61 : 0.74) * m * wave
    joints[1].elbow.rotation.z = m * wave * (0.94 + 0.29 * sin(a * 5))
    joints[0].arm.rotation.z = -0.07 * m * wave
  }
  return air
}
