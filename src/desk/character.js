import { T, paint, mark, random, mat, mesh } from './kit.js'
import { stages, ramp, clamp } from './journey.mjs'
import { garment, drape } from './cloth.mjs'
import { poseRig } from './motion.mjs'
import { loadFigure } from '../model.mjs'

// Orthographic line studies of the actual model. Rasterize the nearest triangle
// at each point, then draw discontinuities in depth, material and face normal.
function sketch(groups, yaw, atlas) {
  const w = 510,
    h = 860,
    n = w * h,
    depth = new Float32Array(n).fill(-9)
  const face = new Float32Array(n),
    slot = new Uint8Array(n)
  const co = Math.cos(yaw),
    si = Math.sin(yaw)
  for (const g of groups) {
    const pos = g.position
    const vertex = (i) => [
      255 + (pos[i] * co + pos[i + 2] * si) * 810,
      835 - pos[i + 1] * 810,
      pos[i + 2] * co - pos[i] * si,
    ]
    for (let i = 0; i < pos.length; i += 9) {
      const [ax, ay, az] = vertex(i),
        [bx, by, bz] = vertex(i + 3),
        [cx, cy, cz] = vertex(i + 6)
      const den = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
      if (Math.abs(den) < 0.02) continue
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
        x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)))
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))),
        y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)))
      const slope = (((bz - az) * (cy - ay) - (cz - az) * (by - ay)) * 810) / den
      const lift = (((cz - az) * (bx - ax) - (bz - az) * (cx - ax)) * 810) / den
      const light = (slope + lift + 1) / Math.hypot(slope, lift, 1)
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / den
          const v = ((y - ay) * (bx - ax) - (x - ax) * (by - ay)) / den
          if (u < 0 || v < 0 || u + v > 1) continue
          const z = az + (bz - az) * u + (cz - az) * v,
            k = y * w + x
          if (z < depth[k]) continue
          depth[k] = z
          slot[k] = g.slot
          face[k] = light
          // Mo Chi uses a single material. Preserve the painted eyes, hair
          // and clothing trim in the study using UV-space value changes.
          if (atlas) {
            const j = (i / 3) * 2,
              uv = g.uv
            const U = (1 - u - v) * uv[j] + u * uv[j + 2] + v * uv[j + 4]
            const V = (1 - u - v) * uv[j + 1] + u * uv[j + 3] + v * uv[j + 5]
            const pixel =
              (Math.min(atlas.height - 1, Math.floor((1 - clamp(V)) * atlas.height)) * atlas.width +
                Math.min(atlas.width - 1, Math.floor(clamp(U) * atlas.width))) *
              4
            const rgb = atlas.data
            slot[k] = (rgb[pixel] * 2 + rgb[pixel + 1] * 5 + rgb[pixel + 2]) / 8
          }
        }
    }
  }
  const image = document.createElement('canvas')
  image.width = w
  image.height = h
  const c = image.getContext('2d'),
    rnd = random()
  c.fillStyle = '#343842'
  for (let i = 0; i < n; i++) {
    if (depth[i] === -9) continue
    const x = i % w,
      y = Math.floor(i / w)
    let edge = false
    const r = atlas ? 1 : 2
    for (const j of [i + r, i - r, i + w * r, i - w * r]) {
      if (
        Math.abs(depth[i] - depth[j]) > 0.018 ||
        (atlas ? Math.abs(slot[i] - slot[j]) > 74 : slot[i] !== slot[j]) ||
        Math.abs(face[i] - face[j]) > 0.95
      ) {
        edge = true
        break
      }
    }
    if (edge) {
      c.globalAlpha = 0.32 + rnd() * 0.48
      c.fillRect(x + rnd() - 1, y + rnd(), atlas ? 1.55 : 2, atlas ? 1.55 : 2)
    } else {
      c.globalAlpha =
        (1.8 - face[i]) * 0.068 +
        (atlas ? (255 - slot[i]) * 0.00155 : slot[i] === 0 ? 0.1 : 0) +
        ((x + y) % 9 < 2 ? 0.095 : 0)
      c.fillRect(x, y, 1, 1)
    }
  }
  return image
}
export function studySheet(data, texture) {
  let atlas
  const mo = data.name === 'Mo Chi'
  if (mo && texture.image) {
    const { width, height } = texture.image
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(texture.image, 0, 0)
    atlas = ctx.getImageData(0, 0, width, height)
  }
  const front = sketch(data.groups, 0, atlas),
    side = sketch(data.groups, 1.5, atlas)
  const portrait = sketch(data.groups, -0.48, atlas)
  return paint(1920, 1136, (c) => {
    c.fillStyle = '#fff3db'
    c.fillRect(0, 0, 1920, 1136)
    const rnd = random(75)
    for (let i = 0; i < 70000; i++) {
      c.fillStyle = i % 2 ? '#7d604017' : '#fff8eb80'
      c.fillRect(rnd() * 1920, rnd() * 1136, 1 + rnd() * 3, 1)
    }
    c.fillStyle = '#9c826220'
    for (let j = 0; j < 1136; j += 27) for (let i = 0; i < 1920; i += 27) c.fillRect(i, j, 2, 2)
    c.fillStyle = '#b66e514a'
    for (const y of [202, 403, 606, 809, 1007]) c.fillRect(54, y, 793, 1.65)
    mark(c, 'CHARACTER DESIGN     /     ' + (mo ? '02' : '01'), 62, 83, 31, '#a04e37')
    mark(c, data.name, 58, 180, 94, '#3d3430', 'serif', 'italic')
    mark(c, 'S. ABE', 694, 170, 29, '#876f5f')
    function print(image, x, y, w, h) {
      c.drawImage(image, x, y, w, h)
      c.globalAlpha = 0.24
      c.drawImage(image, x + 2, y - 2, w - 3, h + 5)
      c.globalAlpha = 1
    }
    print(front, -6, 190, 492, 830)
    print(side, 390, 190, 492, 830)
    mark(c, 'FRONT', 177, 1070, 26)
    mark(c, 'PROFILE', 587, 1070, 26)
    c.fillStyle = '#e771475c'
    c.beginPath()
    c.arc(1484, 449, 343, 0, Math.PI * 2)
    c.fill()
    c.save()
    c.translate(1416, 459)
    c.rotate(-0.087)
    const size = mo ? 274 : 468
    c.drawImage(portrait, (510 - size) / 2, 0, size, size, -397, -396, 794, 794)
    c.restore()
    c.strokeStyle = '#af5934'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(1699, 811)
    c.quadraticCurveTo(1819, 802, 1812, 618)
    c.lineTo(1788, 651)
    c.moveTo(1812, 618)
    c.lineTo(1829, 660)
    c.stroke()
    mark(c, 'Color study', 1100, 932, 54, '#9f482e', 'serif', 'italic')
    c.fillStyle = '#7749313d'
    c.fillRect(1096, 951, 729, 2)
    data.palette.forEach((v, i) => {
      c.save()
      c.translate(1150 + i * 123, 1026)
      c.rotate((rnd() - 0.5) * 0.083)
      c.fillStyle = '#' + v.toString(16).padStart(6, '0')
      c.fillRect(-54, -45, 108, 90)
      for (let j = 0; j < 15; j++) c.fillRect(-55 + rnd() * 5, -47 + 6 * j, 105 + rnd() * 6, 6)
      c.restore()
    })
    for (let i = 0; i < 64; i++) {
      c.globalAlpha = (1 - i / 64) ** 2 * 0.18
      c.fillStyle = '#533820'
      c.fillRect(959 - i, 0, 1, 1136)
      c.fillRect(960 + i, 0, 1, 1136)
    }
    c.globalAlpha = 1
  })
}

// Ayu has eight long triangles on each sleeve that cross the whole
// elbow. Add two rings for skinning, leaving the source export alone.
function sleeveLoops(group) {
  let faces = []
  const { position: p, uv } = group
  for (let i = 0; i < p.length / 3; i += 3) {
    faces.push(
      [i, i + 1, i + 2].map((j) => [
        p[j * 3],
        p[j * 3 + 1],
        p[j * 3 + 2],
        uv[j * 2],
        uv[j * 2 + 1],
      ]),
    )
  }
  for (const height of [0.44, 0.413]) {
    const next = []
    for (const face of faces) {
      const high = face.filter((v) => v[1] > height).length
      if (!high || high === 3 || !face.every((v) => Math.abs(v[0]) > 0.093)) {
        next.push(face)
        continue
      }
      const i = face.findIndex((v) => v[1] > height === (high === 1))
      const a = face[i],
        b = face[(i + 1) % 3],
        c = face[(i + 2) % 3]
      const split = (v) => a.map((x, j) => x + ((v[j] - x) * (height - a[1])) / (v[1] - a[1]))
      const ab = split(b),
        ac = split(c)
      next.push([a, ab, ac], [ab, b, c], [ab, c, ac])
    }
    faces = next
  }
  const vertices = faces.flat()
  group.position = Float32Array.from(vertices.flatMap((v) => v.slice(0, 3)))
  group.uv = Float32Array.from(vertices.flatMap((v) => v.slice(3)))
}

// Weights are assigned in the bind pose. The small browser rig is independent
// of the source mesh. Its joints are also the anchors for the rig view.
export async function character(mo, wake, onMesh) {
  const groups = await loadFigure(mo ? 'art/mochi.bin' : 'art/figurine.bin', (s) => s)
  onMesh?.()
  if (!mo) sleeveLoops(groups.find((g) => g.slot === 4))
  if (mo)
    for (const { position: v } of groups)
      for (let i = 0; i < v.length; i += 3) {
        const x = v[i]
        v[i] = v[i + 2]
        v[i + 2] = -x
      }
  const palette = mo
    ? [0x3b2826, 0xeec457, 0xfceacb, 0xfef7e7, 0x916454, 0x537041]
    : [0x392e40, 0xffdcc6, 0xcdddf3, 0x923c35, 0x6e5367, 0xfad671]
  const body = new T.Group(),
    bones = [],
    joints = []
  function bone(p, x, y, z) {
    const b = new T.Group()
    b.position.set(x, y, z)
    if (p.userData.anchor) b.position.sub(p.userData.anchor)
    b.userData.anchor = new T.Vector3(x, y, z)
    p.add(b)
    bones.push(b)
    return b
  }
  const hipY = mo ? 0.473 : 0.335,
    legZ = mo ? -0.03 : 0.026
  const root = bone(body, 0, hipY, legZ)
  const hips = bone(root, 0, hipY, legZ)
  const spine = bone(hips, 0, mo ? 0.56 : 0.403, 0)
  const chest = bone(spine, 0, mo ? 0.715 : 0.53, 0)
  const head = bone(chest, 0, mo ? 0.833 : 0.6, mo ? -0.018 : 0)
  bone(head, 0, 0.945, 0)
  for (const s of [-1, 1]) {
    const arm = bone(chest, s * (mo ? 0.09 : 0.1), mo ? 0.78 : 0.536, mo ? -0.031 : 0.017)
    const elbow = bone(arm, s * (mo ? 0.115 : 0.144), mo ? 0.633 : 0.425, mo ? -0.03 : 0.019)
    const hand = bone(elbow, s * (mo ? 0.153 : 0.211), mo ? 0.468 : 0.348, mo ? -0.03 : 0.01)
    const kneeY = mo ? 0.264 : 0.172,
      shoeY = mo ? 0.061 : 0.036
    const thigh = bone(hips, s * (mo ? 0.055 : 0.052), hipY, legZ)
    const knee = bone(thigh, s * (mo ? 0.061 : 0.052), kneeY, legZ)
    const ankle = bone(knee, s * (mo ? 0.066 : 0.052), shoeY, legZ)
    bone(ankle, ankle.position.x + s * (mo ? 0.073 : 0.052), 0.014, 0.071)
    joints.push({
      arm,
      elbow,
      thigh,
      knee,
      ankle,
      upper: hipY - kneeY,
      lower: kneeY - shoeY,
      axis: new T.Vector3(0, 0, 1),
      correction: arm.quaternion.clone(),
      armAngle: Math.atan2(elbow.position.x, -elbow.position.y),
      forearmAngle: Math.atan2(hand.position.x, -hand.position.y),
    })
  }
  const rig = { mo, root, hips, spine, chest, head, joints, bones }
  const surface = { paint: { value: 1 }, overlay: { value: 0 } }
  body.updateMatrixWorld(true)
  const pose = bones.map(() => new T.Matrix4())
  const loader = new T.TextureLoader()
  const path = mo ? 'art/weave.png' : 'art/eyes.webp'
  const tex = loader.loadAsync ? await loader.loadAsync(path) : loader.load(path, wake)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.NearestFilter
  const skins = []
  for (const { slot, position, uv } of groups) {
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.BufferAttribute(position.slice(), 3).setUsage(T.DynamicDrawUsage),
    )
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    const fabric = mo
      ? garment(position)
      : new Uint8Array(position.length / 3).fill(Number(slot === 3))
    const idx = [],
      weight = []
    function bind(a, b = a, t = 0) {
      const v = T.MathUtils.clamp(t, 0, 1)
      idx.push(bones.indexOf(a), bones.indexOf(b), 0, 0)
      weight.push(1 - v, v, 0, 0)
    }
    for (let i = 0; i < position.length; i += 3) {
      const x = position[i],
        u = Math.abs(x),
        y = position[i + 1]
      const { arm, elbow, thigh, knee, ankle } = joints[+(x > 0)]
      // The skirt shares a material with Mo Chi's hands. Only the outer
      // silhouette belongs to the arm, and it narrows above the wrist.
      if (mo && y > 0.44 && y < 0.826 && u > (y < 0.55 ? 0.117 : y < 0.61 ? 0.106 : 0.064)) {
        if (y > 0.68) bind(chest, arm, Math.min((u - 0.061) / 0.022, (0.815 - y) / 0.07))
        else bind(arm, elbow, (0.665 - y) / 0.076)
      } else if (!mo && slot === 0) bind(chest, head, (y - 0.43) / 0.21)
      else if (y > (mo ? 0.808 : 0.56))
        bind(chest, head, (y - (mo ? 0.808 : 0.56)) / (mo ? 0.056 : 0.065))
      else if (
        !mo &&
        (slot === 2 || slot === 4) &&
        (y > 0.45 ? u > 0.088 : slot === 4 && u > 0.097 && y > 0.31 && position[i + 2] < 0.069)
      ) {
        if (y > 0.461) bind(chest, arm, Math.min((u - 0.082) / 0.034, (0.554 - y) / 0.057))
        else bind(arm, elbow, ramp(0.449, 0.398, y))
      } else if (fabric[i / 3]) {
        bind(hips)
      } else if (y < hipY) {
        const joint = mo ? 0.264 : 0.172
        if (y < (mo ? 0.115 : 0.083))
          bind(knee, ankle, ramp(mo ? 0.111 : 0.074, mo ? 0.055 : 0.042, y))
        else if (y < joint + 0.043) bind(thigh, knee, ramp(joint + 0.043, joint - 0.041, y))
        else bind(hips, thigh, ramp(hipY, hipY - 0.077, y))
      } else bind(hips, chest, ramp(hipY, mo ? 0.654 : 0.512, y))
    }
    const color = mo ? 0xffffff : slot === 7 ? 0xffd163 : slot === 5 ? 0xffffff : palette[slot]
    const material = mat(color, {
      map: mo || slot === 5 ? tex : null,
      side: T.DoubleSide,
      roughness: 0.84,
    })
    const skin = new T.Mesh(geo, material)
    skin.castShadow = true
    skin.frustumCulled = false
    body.add(skin)
    material.userData.surface = surface
    material.polygonOffset = true
    material.polygonOffsetFactor = 1
    material.polygonOffsetUnits = 1
    const lines = new T.MeshBasicMaterial({
      color: 0xadf4e5,
      wireframe: true,
      transparent: true,
      depthWrite: false,
    })
    lines.onBeforeCompile = (shader) => {
      shader.uniforms.ink = surface.paint
      shader.vertexShader =
        'varying float atY;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n atY=position.y;',
        )
      shader.fragmentShader =
        'uniform float ink; varying float atY;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          'diffuseColor.a*=1.-smoothstep(.0,.12,ink*1.13-atY);\n #include <opaque_fragment>',
        )
    }
    const wire = new T.Mesh(geo, lines)
    wire.frustumCulled = false
    skin.add(wire)
    skins.push({ skin, idx, weight, position, wire, fabric })
  }
  const guide = new T.Group()
  body.add(guide)
  const cyan = new T.MeshBasicMaterial({
    color: 0x79fcff,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  })
  const orange = new T.MeshBasicMaterial({
    color: 0xff8d36,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  })
  const axis = new T.Vector3(0, 1, 0)
  const sticks = bones.slice(2).map((b) => {
    const joint = mesh(guide, new T.SphereGeometry(0.014, 12, 9), orange, 0, 0, 0)
    joint.renderOrder = 42
    joint.castShadow = false
    const stick = mesh(guide, new T.CylinderGeometry(0.12, 1, 2, 4), cyan, 0, 0, 0)
    stick.renderOrder = 41
    stick.castShadow = false
    return { b, stick, joint }
  })
  const inv = new T.Matrix4(),
    point = new T.Vector3()
  let state, previous
  const p0 = new T.Vector3(),
    p1 = new T.Vector3(),
    bindInverse = bones.map((b) => new T.Matrix4().copy(b.matrixWorld).invert())
  const poses = bones.map((b) => b.quaternion.clone()),
    origin = new T.Vector3()
  let lastClip,
    previousAir = 0,
    startAir = 0,
    grip = 0,
    startGrip = 0
  function update(mode, t, tilt, clip = 'wave', phase = stages.indexOf(mode), blend = 1) {
    const color = ramp(1.12, 1.92, phase)
    const overlay = ramp(2.38, 2.9, phase) * (1 - ramp(3.14, 3.64, phase))
    const strength = clip === 'break' ? 1 : ramp(3.39, 3.93, phase)
    if (state !== phase) {
      state = phase
      guide.visible = overlay > 0.001
      cyan.opacity = orange.opacity = overlay
      surface.paint.value = color
      surface.overlay.value = overlay
      for (const { wire } of skins) wire.visible = color < 0.999
    }
    const key = [clip, strength ? t : 0, overlay, tilt, strength, blend].join(',')
    if (previous === key) return
    previous = key
    if (clip !== lastClip) {
      bones.forEach((b, i) => poses[i].copy(b.quaternion))
      origin.copy(root.position)
      startAir = previousAir
      startGrip = grip
      lastClip = clip
    }
    const angle = 0.055 * (1 - overlay) + tilt * overlay
    let air = poseRig(rig, clip, t, strength, angle)
    if (blend < 1) {
      bones.forEach((b, i) => b.quaternion.slerp(poses[i], 1 - blend))
      root.position.lerp(origin, 1 - blend)
      air = air * blend + startAir * (1 - blend)
    }
    previousAir = air
    const targetGrip = clip === 'fight' ? 1 : clip === 'run' ? 0.55 : 0
    grip = startGrip * (1 - blend) + strength * targetGrip * blend
    // This Three.js build omits skinning. Apply the inverse bind matrices
    // on the CPU, then use the lowest deformed point for ground contact.
    let floor = Infinity
    // Remove the previous frame's ground correction before computing the
    // inverse bind matrices. Even a paused pose must be independent of history.
    body.position.y = 0
    body.updateWorldMatrix(true, true)
    inv.copy(body.matrixWorld).invert()
    for (let i = 0; i < bones.length; i++)
      pose[i].multiplyMatrices(inv, bones[i].matrixWorld).multiply(bindInverse[i])
    for (const { skin, position, idx, weight, fabric } of skins) {
      const geo = skin.geometry,
        attr = geo.attributes.position
      for (let i = 0, j = 0; i < attr.count; i++, j += 4) {
        p0.fromArray(position, 3 * i)
        if (fabric[i]) drape(p0, rig)
        // Mo Chi has open fingers in the export. Curl the tips back into
        // the palm around the knuckles, before moving the forearm.
        if (mo && grip && p0.y < 0.497 && p0.y > 0.44 && Math.abs(p0.x) > 0.117) {
          const curl = grip * ramp(0.497, 0.449, p0.y)
          p0.x -= Math.sign(p0.x) * 0.016 * curl
          p0.y += 0.043 * curl
        }
        p1.copy(p0)
        p0.applyMatrix4(pose[idx[j]])
        if (weight[j + 1]) p0.lerp(p1.applyMatrix4(pose[idx[j + 1]]), weight[j + 1])
        floor = Math.min(floor, p0.y)
        attr.setXYZ(i, p0.x, p0.y, p0.z)
      }
      attr.needsUpdate = true
      geo.computeVertexNormals()
      // Keep ray tests aligned with posed limbs and the spinning silhouette.
      geo.boundingSphere = null
    }
    body.position.y = (air - floor) * body.scale.y
    if (guide.visible) {
      inv.copy(body.matrixWorld).invert()
      for (const { b, stick, joint } of sticks) {
        joint.position.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv)
        point.setFromMatrixPosition(b.parent.matrixWorld).applyMatrix4(inv)
        stick.position.lerpVectors(point, joint.position, 0.5)
        point.sub(joint.position)
        stick.scale.set(0.012, point.length() / 2, 0.012)
        stick.quaternion.setFromUnitVectors(axis, point.normalize())
      }
    }
  }
  const data = {
    body,
    groups,
    update,
    palette,
    name: mo ? 'Mo Chi' : 'Ayu',
    count: groups.reduce((n, g) => n + g.position.length / 9, 0),
  }
  data.sheet = studySheet(data, tex)
  return data
}
