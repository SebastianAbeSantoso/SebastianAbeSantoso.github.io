import {
  T,
  mat,
  mesh,
  cyl,
  line,
  group,
  box,
  orb,
  flat,
  paint,
  mark,
  shade,
  random,
} from './kit.js'
import { batch } from '../batch.js'
import { timber, grid, turntable, desktop } from './maps.js'
import { workshop } from '../objects.js'
import { createSketchbook } from '../sketchbook/book.mjs'
import { character } from './character.js'

const brass = mat(0xd69544, { metalness: 0.32, roughness: 0.33 })
const coal = mat(0x303237),
  coral = mat(0xd84920, { roughness: 0.29 }),
  wax = mat(0xffe3b3)
const nib = mat(0x2b2527),
  jade = mat(0x2b5b50)

function pencil(g, x, y, z, len, color, angle) {
  const p = group(g, x, y, z)
  p.rotation.z = angle
  cyl(p, 0, len * 0.45, 0, 0.024, len * 0.9, color, 0.024, 6)
  cyl(p, 0, len * 0.9, 0, 0.026, 0.009, brass)
  cyl(p, 0, len * 0.95, 0, 0.018, 0.1 * len, 0xf2ba74, 0.024, 6)
  cyl(p, 0, len + 0.014, 0, 0.001, 0.036, nib, 0.014, 7)
  cyl(p, 0, 0.045, 0, 0.025, 0.054, brass)
  cyl(p, 0, 0.009, 0, 0.025, 0.026, 0xe76f55)
}
function deskLamp(parent) {
  const g = group(parent)
  cyl(g, 0, 0.038, 0, 0.29, 0.076, nib, 0.32)
  cyl(g, 0, 0.083, 0, 0.263, 0.078, coral, 0.306)
  cyl(g, 0, 0.134, 0, 0.08, 0.037, brass)
  for (const x of [-0.044, 0.044]) {
    line(
      g,
      [
        [x, 0.14, 0],
        [0.21 + x, 0.59, -0.18],
        [0.36 + x, 0.95, -0.28],
      ],
      0.026,
      coal,
    )
    line(
      g,
      [
        [0.36, 0.95, -0.28],
        [0.04, 0.98 + x, -0.05],
        [-0.38, 1.04 + x, 0.18],
      ],
      0.023,
      coal,
    )
  }
  for (const [x, y, z] of [
    [0, 0.179, 0],
    [0.36, 0.95, -0.28],
    [-0.38, 1.04, 0.18],
  ]) {
    cyl(g, x, y, z, 0.077, 0.115, brass).rotation.x = 1.57
    cyl(g, x, y, z + 0.069, 0.055, 0.021, nib).rotation.x = 1.57
  }
  line(
    g,
    [
      [0, 0.1, 0],
      [0.28, 0.48, -0.1],
      [0.43, 0.99, -0.3],
      [-0.33, 1.06, 0.17],
    ],
    0.011,
    nib,
  )
  const dome = group(g, -0.38, 1.04, 0.18)
  dome.rotation.z = -0.75
  dome.rotation.x = -0.29
  cyl(dome, 0, -0.055, 0, 0.091, 0.18, coral)
  cyl(dome, 0, -0.1, 0, 0.107, 0.034, brass)
  const path = [
    [0.003, -0.13],
    [0.144, -0.13],
    [0.19, -0.16],
    [0.248, -0.24],
    [0.344, -0.433],
    [0.345, -0.45],
  ]
  const cover = mesh(
    dome,
    new T.LatheGeometry(
      path.map(([a, b]) => new T.Vector2(a, b)),
      64,
    ),
    mat(0xf25720, { roughness: 0.32, side: T.DoubleSide }),
    0,
    0,
    0,
  )
  cover.receiveShadow = false
  cyl(dome, 0, -0.443, 0, 0.351, 0.03, coral)
  const bulb = new T.MeshBasicMaterial({ color: 0xffefbe })
  cyl(dome, 0, -0.462, 0, 0.332, 0.01, bulb)
  orb(dome, 0, -0.471, 0, 0.077, bulb).castShadow = false
  const light = new T.PointLight(0xffaa5c, 0, 3.9, 2)
  light.position.set(-0.84, 0.72, 0.62)
  g.add(light)
  return light
}
function plant(g, x, z, scale) {
  const pot = group(g, x, 0, z)
  pot.scale.setScalar(scale)
  cyl(pot, 0, 0.179, 0, 0.235, 0.35, wax, 0.18)
  cyl(pot, 0, 0.34, 0, 0.247, 0.053, 0xedd8ac)
  cyl(pot, 0, 0.37, 0, 0.214, 0.012, 0x493223)
  shade(g, x, z, 0.78 * scale, 0.66 * scale)
  const rnd = random(119)
  const colors = [0x478052, 0x779346, 0x368469, 0x87a953, 0x356e4b]
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39,
      r = 0.09 + rnd() * 0.35
    const leaf = group(pot, 0, 0.36, 0, a)
    leaf.rotation.x = r * 2.5
    const h = 0.31 + rnd() * 0.22
    const b = new T.SphereGeometry(1, 10, 14)
    const pos = b.attributes.position
    for (let k = 0; k < pos.count; k++) {
      const y = pos.getY(k),
        u = pos.getX(k)
      pos.setXYZ(
        k,
        u * 0.092 * (1 - y * 0.23),
        h * (1 + y) * 0.5,
        pos.getZ(k) * 0.023 + u * u * 0.044 + y * y * 0.064,
      )
    }
    b.computeVertexNormals()
    mesh(leaf, b, colors[i % colors.length], 0, 0, 0)
    line(
      leaf,
      [
        [0, 0, 0.063],
        [0, h * 0.48, 0.027],
        [0, h * 0.97, 0.067],
      ],
      0.003,
      0xc0bb69,
    )
  }
}
function studioProps(g) {
  const rnd = random(287)
  const pot = group(g, 1.04, 0, -1.4)
  cyl(pot, 0, 0.179, 0, 0.154, 0.354, 0x214745, 0.135)
  cyl(pot, 0, 0.353, 0, 0.164, 0.039, brass)
  cyl(pot, 0, 0.374, 0, 0.144, 0.01, nib)
  const colors = [0xc74021, 0xfdb739, 0x266c79, 0xed9469, 0xc49657, 0x392e47]
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    pencil(
      group(pot, 0, 0.098, 0, a),
      0.01,
      0,
      0,
      0.52 + 0.24 * rnd(),
      colors[i % 6],
      0.18 + rnd() * 0.23,
    )
  }
  shade(g, 1.04, -1.4, 0.55, 0.53)
  plant(g, -2.66, -1.42, 1.45)
  plant(g, 2.88, -0.47, 1.02)
  const mug = group(g, 2.64, 0.015, 0.45)
  const cream = mat(0xffdfab, { roughness: 0.32 })
  cyl(mug, 0, 0.158, 0, 0.193, 0.316, cream, 0.167)
  cyl(mug, 0, 0.304, 0, 0.201, 0.032, coral)
  cyl(mug, 0, 0.327, 0, 0.18, 0.015, cream)
  cyl(mug, 0, 0.335, 0, 0.166, 0.007, 0x36190f)
  line(
    mug,
    [
      [0.175, 0.26, 0],
      [0.3, 0.24, 0],
      [0.3, 0.124, 0],
      [0.169, 0.075, 0],
    ],
    0.026,
    cream,
  )
  shade(g, 2.64, 0.45, 0.6, 0.52, 0.78)
  for (let i = 0; i < 3; i++) {
    const stack = group(g, -0.22, 0.02 + i * 0.079, -1.83, i * 0.09 - 0.12)
    const color = [coral, 0x233341, 0xd59843][i]
    box(stack, 0, 0, 0, 1.33, 0.081, 0.78, color)
    box(stack, 0.022, 0, 0.006, 1.293, 0.058, 0.77, wax)
    for (const v of [-1, 1]) box(stack, 0.57 * v, 0, 0.394, 0.036, 0.064, 0.007, brass)
  }
  const tools = group(g, -0.83, 0.046, 1.19, 0.32)
  tools.rotation.order = 'YXZ'
  tools.rotation.x = -Math.PI / 2
  pencil(tools, 0, 0, 0, 0.92, 0xf5aa24, -0.1)
  pencil(tools, 0.095, -0.17, 0, 0.96, 0x304552, -0.035)
  const rubber = group(g, 0.97, 0.058, 1.47, 0.32)
  box(rubber, 0, 0, 0, 0.29, 0.083, 0.15, 0xffe6ca)
  box(rubber, -0.01, 0, 0, 0.155, 0.086, 0.152, 0xc95c37)
  const tape = group(g, -2.8, 0.009, 0.07, 0.31)
  cyl(tape, 0, 0.075, 0, 0.161, 0.15, 0xf09e53)
  cyl(tape, 0, 0.149, 0, 0.12, 0.005, wax)
  cyl(tape, 0, 0.152, 0, 0.098, 0.003, 0x85502b)
  const ruler = group(g, 0.25, 0.013, 1.67, -0.095)
  box(ruler, 0, 0, 0, 1.8, 0.023, 0.168, 0xd99948)
  for (let i = 0; i < 91; i++)
    box(ruler, -0.855 + 0.019 * i, 0.013, -0.053, 0.004, 0.002, i % 5 ? 0.038 : 0.065, 0x66452d, 0)
  // Brass clips and curled studio leads at the edges of the work area.
  line(
    g,
    [
      [-2.2, 0.023, -0.87],
      [-2.81, 0.025, -0.98],
      [-2.8, 0.024, -0.33],
      [-3.18, 0.025, 0.37],
      [-3.87, 0.025, -0.08],
    ],
    0.024,
    nib,
  )
  line(
    g,
    [
      [2.24, 0.034, -1.16],
      [2.69, 0.052, -1.3],
      [2.72, 0.013, -1.87],
      [3.94, 0.013, -1.98],
    ],
    0.019,
    nib,
  )
  for (const [x, z, yaw] of [
    [-2.89, 1.27, 0.11],
    [2.65, 1.55, -0.22],
    [-1.45, 1.95, 0.22],
  ]) {
    const p = group(g, x, 0.002, z, yaw)
    box(p, 0, 0, 0, 1.14, 0.007, 0.87, 0xffeace)
    for (let i = 0; i < 6; i++)
      box(p, -0.38 + i * 0.13, 0.004, 0.315, 0.105, 0.003, 0.11, colors[i], 0)
  }
  batch(g, { tint: true })
}
function pass(p) {
  box(p, 0, 0, 0, 0.81, 0.035, 0.489, wax, 0.015)
  flat(
    p,
    0,
    0.027,
    0,
    0.804,
    0.485,
    paint(800, 480, (c) => {
      c.fillStyle = '#fff2d5'
      c.fillRect(0, 0, 800, 480)
      c.fillStyle = '#ea602b'
      c.fillRect(0, 0, 800, 93)
      mark(c, '✳     STUDIO   /   PASS', 35, 64, 46, '#fff9db')
      mark(c, 'Sebastian Abe', 49, 196, 64, '#242228', 'Sans')
      mark(c, 'SANTOSO', 52, 259, 54, '#242228', 'Sans')
      mark(c, 'CREDENTIALS    01', 52, 333, 31)
      for (let i = 0; i < 59; i++) {
        c.fillStyle = '#313936'
        c.fillRect(51 + i * 8, 377, i % 3 ? 2 : 5, 62)
      }
      c.strokeStyle = '#e45b32'
      c.lineWidth = 10
      c.beginPath()
      c.arc(650, 309, 87, 0, Math.PI * 2)
      c.stroke()
      mark(c, '✳', 600, 352, 126, '#e45b32')
    }),
  )
  box(p, 0, 0.031, -0.233, 0.145, 0.042, 0.087, coal)
  line(
    p,
    [
      [-0.04, 0.045, -0.24],
      [-0.07, 0.045, -0.354],
      [0.11, 0.027, -0.42],
      [0.037, 0.022, -0.24],
    ],
    0.011,
    brass,
  )
}
export function makeDesk(scene, works, wake) {
  const assets = workshop((path) => path, wake)
  const fixed = group(scene)
  const board = flat(fixed, 0, 0, 0, 14, 10, timber())
  board.material.roughness = 0.62
  const panel = flat(
    fixed,
    0,
    3.7,
    -3.48,
    20,
    7.5,
    paint(2048, 768, (c, w, h) => {
      c.fillStyle = '#3a524a'
      c.fillRect(0, 0, w, h)
      for (let i = 6; i < w; i += 13)
        for (let j = 6; j < h; j += 13) {
          c.fillStyle = '#81917c'
          c.beginPath()
          c.arc(i, j + 1, 1.2, 0, 6.3)
          c.fill()
          c.fillStyle = '#243733'
          c.beginPath()
          c.arc(i, j, 1.32, 0, 6.3)
          c.fill()
        }
    }),
  )
  panel.rotation.x = 0
  box(fixed, 0, 0.092, -3.38, 14, 0.184, 0.19, 0x81462a)
  for (const [x, y, a, source] of [
    [-1.94, 1.46, 0.104, 'Cafe.jpg'],
    [1.93, 1.58, -0.096, 'Stairs.jpg'],
  ]) {
    const mount = group(fixed, x, y, -3.44)
    mount.rotation.z = a
    box(mount, 0, 0, 0, 0.99, 1.224, 0.018, wax)
    const photo = new T.TextureLoader().load('art/' + source, (t) => {
      const ratio = t.image.width / t.image.height
      t.repeat.set(Math.min(1, 0.9 / ratio), Math.min(1, ratio / 0.9))
      t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2)
      wake()
    })
    photo.colorSpace = T.SRGBColorSpace
    flat(mount, 0, 0.045, 0.019, 0.89, 0.99, photo).rotation.x = 0
    box(mount, 0.01, 0.587, 0.026, 0.37, 0.112, 0.006, 0xdeaf6d).rotation.z = 0.06
  }
  const matGroup = group(fixed, 0, 0, 0, 0.034)
  box(matGroup, 0, 0.009, 0, 3.45, 0.018, 2.594, 0x244640)
  flat(matGroup, 0, 0.024, 0, 3.44, 2.58, grid())
  const props = group(scene)
  studioProps(props)
  const mobile = group(scene)
  plant(mobile, -0.04, -2.51, 1.1)
  const pastels = group(mobile, 0.18, 0.035, 2.33, -0.14)
  pastels.rotation.order = 'YXZ'
  pastels.rotation.x = -Math.PI / 2
  for (let j = 0; j < 3; j++)
    pencil(pastels, 0, -0.086 * j, 0, 1.09, [0xfaaf27, 0xfc5c2b, 0x395467][j], 1.53 + j * 0.043)
  box(mobile, 1.23, 0.05, 2.43, 0.29, 0.086, 0.153, 0xffdfb2).rotation.y = 0.38
  box(mobile, 1.23, 0.05, 2.43, 0.167, 0.09, 0.156, coral).rotation.y = 0.38
  batch(mobile, { tint: true })
  const light = group(scene, 2.21, 0, -1.34)
  const glow = deskLamp(light)
  shade(fixed, 2.21, -1.34, 1, 0.85)
  const credentials = group(scene, 1.54, 0.055, -0.45, -0.22)
  pass(credentials)
  shade(credentials, 0, 0.04, 1.19, 0.65, 0.58, -0.032)
  const turn = group(scene, 0, 0.022, 0.175)
  shade(turn, 0.025, 0.06, 2.1, 1.93, 0.87, 0.004)
  cyl(turn, 0, 0.074, 0, 0.745, 0.138, coal, 0.752, 96)
  cyl(turn, 0, 0.095, 0, 0.751, 0.017, brass, 0.751, 96)
  cyl(turn, 0, 0.164, 0, 0.708, 0.066, wax, 0.742, 96)
  const plate = mesh(
    turn,
    new T.CircleGeometry(0.707, 96),
    mat(0xffffff, { map: turntable() }),
    0,
    0.198,
    0,
  )
  plate.rotation.x = -Math.PI / 2
  plate.castShadow = false
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2
    box(turn, 0.75 * Math.cos(a), 0.052, 0.75 * Math.sin(a), 0.013, 0.045, 0.011, 0x564c44, 0)
  }
  box(turn, 0, 0.07, 0.756, 0.09, 0.021, 0.008, coral)
  batch(turn, { tint: true })
  const figure = group(turn, 0, 0.203, 0)
  const contact = shade(figure, 0, 0.045, 0.68, 0.44, 0.94, 0.002)
  const studies = new Map()
  let model, selected
  async function choose(mo, onMesh) {
    selected = mo
    if (!studies.has(mo)) studies.set(mo, character(mo, wake, onMesh))
    const next = await studies.get(mo)
    if (selected !== mo) return
    if (model) model.body.removeFromParent()
    model = next
    model.body.scale.setScalar(1.74)
    figure.add(model.body)
    wake()
    return true
  }
  const software = group(scene)
  const pc = assets.laptop({
    projects: works.software,
    materials: { jade: coal, ivory: mat(0xe1cca9) },
  })
  software.add(pc)
  pc.display(works.software[0].id)
  const wallpaper = desktop(works.software)
  pc.screen.material.map = wallpaper
  const games = group(scene)
  const pad = assets.handheld({
    materials: { ivory: mat(0xe4562b), red: mat(0xffd186), jade: mat(0xfdf0c8) },
  })
  games.add(pad)
  pad.rotation.x = -1.36
  pad.display(works.games[0].shots[0], works.games[0].title)
  const art = group(scene)
  const album = createSketchbook({
    THREE: T,
    pages: works.art.map((p) => ({ ...p, pixel: p.medium === 'Pixel art' })),
    invalidate: wake,
    style: { titleFont: 'Book, serif', textFont: 'Sans,sans-serif' },
  })
  art.add(album.group)
  album.group.rotation.x = -Math.PI / 2
  const cover = group(art)
  box(cover, 0, -0.013, 0, 0.784, 0.013, 0.475, 0x843623)
  box(cover, 0, -0.003, 0, 0.768, 0.013, 0.461, 0xd5b887)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      box(
        cover,
        s * 0.193,
        -0.0045 + i * 0.003,
        0,
        0.383,
        0.001,
        0.465 - i * 0.002,
        0xffe5be,
        0.0002,
      )
  }
  for (let i = 0; i < 3; i++)
    box(
      cover,
      0.385,
      -0.004 + i * 0.001,
      -0.14 + i * 0.052,
      0.042,
      0.002,
      0.045,
      [0xe67540, 0xe8ad36, 0x54877a][i],
    )

  box(cover, 0, 0.004, 0, 0.767, 0.005, 0.457, 0xfff1dc)
  const print = flat(cover, 0, 0.01, 0, 0.754, 0.446, null)
  const page = studySheetPlaceholder()
  print.material.map = page
  for (let j = 0; j < 13; j++) {
    const ring = mesh(
      cover,
      new T.TorusGeometry(0.019, 0.0036, 6, 16),
      coal,
      0,
      0.018,
      -0.201 + j * 0.033,
    )
    ring.scale.y = 0.72
  }
  const contacts = [software, games, art].map(() => shade(fixed, 0, 0, 1, 1, 0.82, 0.024))
  function layout(tall) {
    const arrangements = tall
      ? [
          [software, -0.95, 0.364, -1.28, 0.21, 2.22, 1.65, 1.16],
          [games, 0.95, 0.175, 1.54, -0.22, 1.7, 1.53, 0.93],
          [art, -0.86, 0.079, 1.52, 0.16, 1.83, 1.86, 1.13],
        ]
      : [
          [software, -1.74, 0.469, -0.87, 0.23, 2.95, 2.45, 1.49],
          [games, 1.67, 0.219, 0.79, -0.29, 2.16, 1.98, 1.1],
          [art, -1.63, 0.103, 0.94, 0.22, 2.16, 2.43, 1.47],
        ]
    arrangements.forEach(([o, x, y, z, a, s, w, d], i) => {
      o.position.set(x, y, z)
      o.rotation.y = a
      o.scale.setScalar(s)
      const m = contacts[i]
      m.position.set(x, 0.026, z + 0.065)
      m.scale.set(w, d, 1)
      m.rotation.order = 'YXZ'
      m.rotation.y = a
    })
    credentials.position.set(tall ? 1.1 : 1.54, 0.058, tall ? -0.88 : -0.45)
    light.position.x = tall ? 1.66 : 2.21
    props.visible = !tall
    mobile.visible = tall
  }
  function move({ mode, time, yaw, tilt, progress, kind, phase, clip, blend }) {
    figure.rotation.y = yaw
    plate.rotation.z = yaw
    if (model) {
      model.update(mode, time, tilt, clip, phase, blend)
      contact.material.opacity = 0.83 - Math.max(0, model.body.position.y) * 0.68
      if (print.material.map !== model.sheet) {
        print.material.map = model.sheet
        print.material.needsUpdate = true
      }
    }
    cover.visible = kind !== 'art' && !!model
    album.group.visible = !cover.visible
    pad.update({ now: performance.now() })
    album.update(progress, {
      reduced: window.matchMedia('(prefers-reduced-motion:reduce)').matches,
    })
  }
  return {
    layout,
    move,
    choose,
    pc,
    pad,
    album,
    turn,
    software,
    games,
    art,
    light,
    credentials,
    props,
    glow,
  }
}
function studySheetPlaceholder() {
  return paint(256, 128, (c) => {
    c.fillStyle = '#fff2d7'
    c.fillRect(0, 0, 256, 128)
  })
}
