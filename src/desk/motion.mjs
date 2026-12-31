import { ramp } from './journey.mjs'
import capture from './capture.json' with { type: 'json' }

// CMU 08_03, 09_01 and 14_01. See tools/build-motion.py for the bake.
// Play the punches a little slower to keep each hit readable on a small screen.
export const seconds = { walk: 1.09, run: 88 / 120, fight: 2.12, wave: 3.3, break: 2.16 }
const { sin, cos, PI } = Math
const tau = 2 * PI
const pulse = (t, start, hit, end) => ramp(start, hit, t) * (1 - ramp(hit, end, t))

// Periodic cubic sampling preserves velocity through the cut as well as
// between the 30 Hz keys. Values are milliradians or 1/1000 leg length.
function captured(rig, clip, u, m, tilt) {
  const { root, joints, hips, spine, chest, head, mo } = rig
  const frames = capture[clip],
    n = frames.length,
    i = Math.floor(u * n),
    t = u * n - i
  const a = frames[(i + n - 1) % n],
    b = frames[i],
    c = frames[(i + 1) % n],
    d = frames[(i + 2) % n]
  function at(k) {
    const left = c[k] - a[k],
      right = d[k] - b[k]
    return (
      0.001 *
      (b[k] +
        t *
          (0.5 * left +
            t * ((3 - 2 * t) * (c[k] - b[k]) + (0.5 * t - 1) * left + 0.5 * (t - 1) * right)))
    )
  }
  // Apply exponential-map rotations in joint space. Zero strength is
  // exactly the bind pose, including when the user scrubs backward.
  function turn(bone, offset, weight = 1) {
    const x = at(offset),
      y = at(offset + 1),
      z = at(offset + 2)
    const r = Math.hypot(x, y, z)
    const angle = r * m * weight * 0.5
    const s = r ? sin(angle) / r : 0
    bone.quaternion.set(s * x, s * y, s * z, cos(angle))
  }
  const scale = m * (joints[0].upper + joints[0].lower)
  root.position.x += scale * at(0)
  root.position.z += scale * at(1)
  turn(hips, 2)
  turn(spine, 5, 0.72)
  turn(chest, 5, 0.28)
  turn(head, 8)
  head.rotateX(mo ? -0.072 : -0.143)
  head.rotateZ(tilt * (1 - 0.8 * m))
  for (const [index, leg] of joints.entries()) {
    const start = 11 + 15 * index
    turn(leg.arm, start)
    turn(leg.elbow, start + 3, clip === 'run' ? 0.91 : 1)
    if (clip === 'run') {
      // Open up the arm pump to clear each character's silhouette.
      leg.arm.rotateX(m * (0.78 * at(start) - (mo ? 0.41 : 0.59)))
    } else if (clip === 'fight') {
      // Raise the guard without changing the line of a fully extended jab.
      leg.arm.rotateX(-0.29 * m * ramp(0.85, 2, -at(start + 3)))
    }
    // The capture assumes hanging arms. Rotate each model's actual A-pose
    // into that frame, cancelling the parent's correction at the elbow.
    leg.arm.rotateZ(-m * leg.armAngle)
    leg.correction.setFromAxisAngle(leg.axis, m * leg.armAngle)
    leg.elbow.quaternion.premultiply(leg.correction)
    leg.elbow.rotateZ(-m * leg.forearmAngle)
    turn(leg.thigh, start + 6)
    turn(leg.knee, start + 9)
    turn(leg.ankle, start + 12)
  }
  if (clip !== 'run') return 0
  // The soles leave the floor twice, near source frames 30 and 74.
  const footfall = (u * 88) % 44
  return m * (mo ? 0.052 : 0.042) * pulse(footfall, 5, 19, 32)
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
  if (mix === 0) return 0
  const m = mix
  if (capture[clip]) return captured(rig, clip, u, m, tilt)
  if (clip === 'break') {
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
    hips.rotation.z = -0.043 * m * wave
    root.position.x -= 0.021 * m * wave
    spine.rotation.z = 0.035 * m * sin(2 * a) + 0.076 * m * wave
    spine.rotation.x = 0.042 * m * sin(a - 0.3)
    spine.rotation.y = 0.11 * m * sign
    joints[1].arm.rotation.z = (mo ? 0.61 : 0.74) * m * wave
    joints[1].elbow.rotation.z = m * wave * (0.94 + 0.29 * sin(a * 5))
    joints[0].arm.rotation.z = -0.07 * m * wave
  }
  return 0
}
