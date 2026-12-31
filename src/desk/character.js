import { T, paint, mark, random, mat, mesh } from './kit.js'
import { loadFigure } from '../model.mjs'

// Orthographic line studies of the actual model. Rasterize the nearest triangle
// at each point, then draw discontinuities in depth, material and face normal.
function sketch(groups, yaw) {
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
    for (const j of [i + 2, i - 2, i + w * 2, i - w * 2]) {
      if (
        Math.abs(depth[i] - depth[j]) > 0.018 ||
        slot[i] !== slot[j] ||
        Math.abs(face[i] - face[j]) > 0.95
      ) {
        edge = true
        break
      }
    }
    if (edge) {
      c.globalAlpha = 0.32 + rnd() * 0.48
      c.fillRect(x + rnd() - 1, y + rnd(), 2, 2)
    } else {
      c.globalAlpha =
        (1.8 - face[i]) * 0.068 + (slot[i] === 0 ? 0.1 : 0) + ((x + y) % 9 < 2 ? 0.095 : 0)
      c.fillRect(x, y, 1, 1)
    }
  }
  return image
}
export function studySheet(data) {
  const front = sketch(data.groups, 0),
    side = sketch(data.groups, 1.27)
  return paint(1400, 980, (c) => {
    c.fillStyle = '#fff4d8'
    c.fillRect(0, 0, 1400, 980)
    c.fillStyle = '#997a5414'
    for (let i = 0; i < 1400; i += 24) c.fillRect(i, 0, 1, 980)
    for (let i = 0; i < 980; i += 24) c.fillRect(0, i, 1400, 1)
    for (let i = 0; i < 6; i++) c.fillRect(40, 151 + i * 146, 1310, 2)
    mark(c, 'MODEL SHEET    /    ' + data.name.toUpperCase(), 52, 81, 42, '#38393c')
    mark(c, 'S. ABE   +   ' + data.count + ' TRIANGLES', 916, 75, 25, '#8b7259')
    c.fillStyle = '#413b39'
    c.fillRect(48, 108, 1305, 3)
    c.drawImage(front, 3, 121, 460, 775)
    c.drawImage(side, 391, 121, 460, 775)
    c.drawImage(front, 15, 0, 470, 423, 835, 145, 500, 450)
    c.globalAlpha = 0.15
    c.drawImage(front, 6, 118, 461, 775)
    c.drawImage(side, 394, 124, 461, 775)
    c.globalAlpha = 1
    mark(c, 'FRONT', 187, 936, 26)
    mark(c, 'PROFILE', 560, 936, 26)
    mark(c, '// study', 937, 655, 56, '#bc5733', 'serif', 'italic')
    c.strokeStyle = '#bb6146'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(1203, 637)
    c.quadraticCurveTo(1294, 606, 1270, 489)
    c.lineTo(1253, 531)
    c.moveTo(1270, 489)
    c.lineTo(1295, 522)
    c.stroke()
    mark(c, 'COLOR KEYS', 895, 779, 22)
    data.palette.forEach((v, i) => {
      c.fillStyle = '#' + v.toString(16).padStart(6, '0')
      c.fillRect(893 + i * 74, 800, 68, 70)
    })
  })
}

// Weights are assigned in the bind pose. The small browser rig is independent
// of the source mesh. Its joints are also the anchors for the rig view.
export async function character(mo, wake) {
  const groups = await loadFigure(mo ? 'art/mochi.bin' : 'art/figurine.bin', (s) => s)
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
  const root = bone(body, 0, 0.02, 0),
    hips = bone(root, 0, 0.34, 0)
  const chest = bone(hips, 0, mo ? 0.715 : 0.53, 0),
    head = bone(chest, 0, mo ? 0.833 : 0.6, mo ? -0.018 : 0)
  bone(head, 0, 0.945, 0)
  for (const s of [-1, 1]) {
    const arm = bone(chest, s * (mo ? 0.09 : 0.1), mo ? 0.78 : 0.536, mo ? -0.031 : 0.017)
    const elbow = bone(arm, s * (mo ? 0.115 : 0.155), mo ? 0.633 : 0.42, mo ? -0.03 : 0.017)
    bone(elbow, s * (mo ? 0.153 : 0.211), mo ? 0.468 : 0.348, mo ? -0.03 : 0.01)
    const knee = bone(hips, s * 0.052, mo ? 0.23 : 0.157, 0.021)
    bone(knee, s * 0.052, 0.032, 0.029)
    joints.push({ arm, elbow, knee })
  }
  body.updateMatrixWorld(true)
  const pose = bones.map(() => new T.Matrix4())
  const tex = new T.TextureLoader().load(mo ? 'art/weave.png' : 'art/eyes.webp', wake)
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
      const { arm, elbow, knee } = joints[+(x > 0)]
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
        (y > 0.45 ? u > 0.088 : slot === 4 && u > 0.12 && y > 0.31)
      ) {
        if (y > 0.461) bind(chest, arm, Math.min((u - 0.082) / 0.034, (0.554 - y) / 0.057))
        else bind(arm, elbow, (0.461 - y) / 0.091)
      } else if (y < 0.34) bind(knee, hips, (y - 0.14) / 0.2)
      else bind(hips, chest, (y - 0.34) / 0.17)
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
    const wire = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xadf4e5, wireframe: true }))
    wire.frustumCulled = false
    skin.add(wire)
    const clay = mat(0x19383c, {
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
    skins.push({
      skin,
      idx,
      weight,
      position,
      material,
      wire,
      clay,
      ghost: mat(0xbbded8, { transparent: true, opacity: 0.56 }),
    })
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
  const sticks = bones.slice(1).map((b) => {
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
  function update(mode, t, tilt) {
    if (state !== mode) {
      state = mode
      guide.visible = mode === 'rig'
      for (const e of skins) {
        e.wire.visible = mode === 'mesh'
        e.skin.material = e.wire.visible ? e.clay : guide.visible ? e.ghost : e.material
      }
    }
    const moving = mode === 'animate'
    const bob = moving ? Math.sin(t * 3) : 0
    const wave = moving ? 0.5 - 0.5 * Math.cos(t * 1.95) : 0
    head.rotation.set(
      (mo ? -0.089 : -0.205) + 0.04 * bob,
      moving ? 0.27 * Math.sin(t * 1.95) : 0,
      mode === 'rig' ? tilt : 0.055 + 0.1 * wave,
    )
    chest.rotation.z = 0.035 * bob
    chest.rotation.y = moving ? 0.11 * Math.sin(t * 1.95) : 0
    joints[1].arm.rotation.z = (mo ? 0.61 : 0.74) * wave
    joints[1].elbow.rotation.z = wave * (0.94 + 0.29 * Math.sin(t * 9))
    joints[0].arm.rotation.z = -0.07 * wave
    // The portfolio's small Three.js build omits skinning. Apply the same
    // inverse bind matrices on the CPU only when a pose actually changes.
    const key = mode === 'animate' ? t : mode === 'rig' ? 'rig' + tilt : 'base'
    if (previous === key) return
    previous = key
    body.updateWorldMatrix(true, true)
    inv.copy(body.matrixWorld).invert()
    for (let i = 0; i < bones.length; i++)
      pose[i].multiplyMatrices(inv, bones[i].matrixWorld).multiply(bindInverse[i])
    for (const { skin, position, idx, weight } of skins) {
      const geo = skin.geometry,
        attr = geo.attributes.position
      for (let i = 0, j = 0; i < attr.count; i++, j += 4) {
        p0.fromArray(position, 3 * i)
        p1.copy(p0)
        p0.applyMatrix4(pose[idx[j]])
        if (weight[j + 1]) p0.lerp(p1.applyMatrix4(pose[idx[j + 1]]), weight[j + 1])
        attr.setXYZ(i, p0.x, p0.y, p0.z)
      }
      attr.needsUpdate = true
      geo.computeVertexNormals()
    }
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
  data.sheet = studySheet(data)
  return data
}
