import { batch } from './batch.js'
// The deck owns each prop. Selection updates the holder or screen in place.
import { createChamferBox } from './materials.js'
import { loadFigure } from './model.mjs'

const T = window.THREE
export function workshop(asset, changed, onProgress) {
  const cache = new Map(),
    loader = new T.TextureLoader()
  let pending = [],
    total = 0,
    settled = 0
  function track() {
    if (!pending) return () => {}
    total++
    let done = false
    return () => {
      if (done) return
      done = true
      settled++
      onProgress?.(settled, total)
    }
  }
  function texture(path, pixel = false, shared = true) {
    if (shared && cache.has(path)) return cache.get(path)
    let finish
    const mark = track()
    pending?.push(new Promise((r) => (finish = r)))
    const loaded = () => {
      mark()
      finish?.()
      changed()
    }
    const map = loader.load(asset(path), loaded, undefined, loaded)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = pixel ? 1 : 4
    if (pixel) map.magFilter = T.NearestFilter
    if (shared) cache.set(path, map)
    return map
  }
  // Each device owns its screen maps. A full set of three game stills fits
  // without churn, and switching projects can release the old GPU textures.
  function screenCache(limit, create) {
    const maps = new Map()
    return (key, ...args) => {
      const map = maps.get(key) ?? create(...args)
      maps.delete(key)
      maps.set(key, map)
      if (maps.size > limit) {
        const oldest = maps.keys().next().value
        maps.get(oldest).dispose()
        maps.delete(oldest)
      }
      return map
    }
  }
  const material = (color, more = {}) =>
    new T.MeshStandardMaterial({ color, roughness: 0.74, ...more })
  const gold = material(0xe9ad57, { metalness: 0.42, roughness: 0.35 }),
    paper = material(0xffeed3),
    black = material(0x17212d),
    rubber = material(0x30272e),
    red = material(0xb23324),
    jade = material(0x0a625d),
    ivory = material(0xf6dfbb),
    bronze = material(0x6c3f26)
  function mount(p, x = 0, y = 0, z = 0, yaw = 0) {
    const g = new T.Group()
    if (p) p.add(g)
    g.position.set(x, y, z)
    g.rotation.y = yaw
    return g
  }
  function put(p, geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat)
    m.castShadow = m.receiveShadow = true
    m.position.set(x, y, z)
    p.add(m)
    return m
  }
  const box = (p, x, y, z, w, h, d, m, b = 0.004) =>
    put(
      p,
      createChamferBox(w, h, d, b, Math.max(w, h, d) < 0.09 ? 1 : 2),
      m,
      x,
      y,
      z,
    )
  const disk = (p, x, y, z, r, h, m) =>
    put(
      p,
      new T.CylinderGeometry(r, r, h, r >= 0.03 ? 36 : r >= 0.016 ? 24 : 14),
      m,
      x,
      y,
      z,
    )
  const button = (p, x, y, z, r, h, m) => {
    const o = disk(p, x, y, z, r, h, m)
    o.rotation.x = Math.PI / 2
    return o
  }
  const card = (p, x, y, z, w, h, map) =>
    put(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }),
      x,
      y,
      z,
    )
  function wire(g, pts, r, m) {
    return put(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((pt) => new T.Vector3(...pt))),
        24,
        r,
        6,
      ),
      m,
      0,
      0,
      0,
    )
  }
  function paint(w, h, fn) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    fn(canvas.getContext('2d'), w, h)
    const t = new T.CanvasTexture(canvas)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    t.userData.painted = true
    return t
  }
  function label(s, bg, color) {
    return paint(640, 86, (c, w, h) => {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      c.fillStyle = color
      c.textAlign = 'center'
      c.font = 'bold 60px monospace'
      c.fillText(s, w / 2, 64)
    })
  }
  function print(path, aspect = 0.8, pixel = false) {
    const p = mount(),
      w = Math.min(0.57, 0.435 * aspect),
      h = w / aspect
    box(p, 0, -0.008, -0.005, w + 0.036, h + 0.05, 0.009, paper)
    card(p, 0, 0, 0.001, w, h, texture(path, pixel))
    const clip = mount(p, -w * 0.28, h * 0.5 + 0.005, 0.002)
    clip.rotation.z = -0.09
    wire(
      clip,
      [
        [0.006, -0.024, 0],
        [0.006, 0.009, 0],
        [0, 0.014, 0],
        [-0.006, 0.009, 0.001],
        [-0.006, -0.019, 0.002],
        [-0.001, -0.022, 0.002],
        [0.002, -0.017, 0.002],
        [0.002, 0.003, 0.002],
      ],
      0.0015,
      gold,
    )
    return p
  }
  function figurine(isMo = false) {
    const g = mount()
    disk(g, 0, 0.017, 0, 0.169, 0.034, black)
    disk(g, 0, 0.034, 0, 0.166, 0.007, gold)
    disk(g, 0, 0.039, 0, 0.153, 0.006, jade)
    const file = isMo ? 'art/mochi.bin' : 'art/figurine.bin'
    const map = texture(isMo ? 'art/weave.png' : 'art/eyes.webp', true)
    const colors = [
      0x392e40, 0xffdcc6, 0xcdddf3, 0x923c35, 0x6e5367, 0xffffff, 0xbd915e,
      0xfad671,
    ]
    const markModel = track()
    const model = loadFigure(file, asset)
      .then((groups) => {
        for (const { slot: i, position, uv } of groups) {
          const geo = new T.BufferGeometry()
          geo.setAttribute('position', new T.BufferAttribute(position, 3))
          geo.setAttribute('uv', new T.BufferAttribute(uv, 2))
          geo.computeVertexNormals()
          put(
            g,
            geo,
            material(isMo ? 0xffffff : colors[i], {
              map: i === 5 || isMo ? map : null,
              side: T.DoubleSide,
              roughness: 0.89,
              wireframe: !!g.userData.wire,
            }),
            0,
            0.042,
            0,
          ).scale.setScalar(0.64)
        }
        batch(g, { tint: true })
      })
      .catch((err) => {
        console.warn('Using the portfolio still for ' + file, err)
        card(
          g,
          0,
          0.39,
          0,
          0.45,
          0.64,
          texture(isMo ? 'art/MoChi.webp' : 'art/Ayu.webp'),
        )
      })
      .finally(() => {
        markModel()
        changed()
      })
    pending?.push(model)
    return g
  }
  function handheld(path, placeholder) {
    const g = mount()
    box(g, 0, 0, 0, 0.628, 0.334, 0.085, red, 0.032)
    box(g, 0, 0, 0.018, 0.628, 0.33, 0.065, ivory, 0.026)
    box(g, 0, 0.009, 0.051, 0.425, 0.261, 0.012, rubber)
    const gameMap = (path, placeholder) =>
      path
        ? texture(path, true, false)
        : paint(800, 450, (c, w, h) => {
            c.fillStyle = '#173035'
            c.fillRect(0, 0, w, h)
            c.textAlign = 'center'
            c.fillStyle = '#ffe6b3'
            c.font = 'bold 70px monospace'
            c.fillText(placeholder, 400, 266)
            c.font = '24px monospace'
            c.fillText('P R O T O T Y P E', 400, 333)
            const emblem =
              placeholder === 'Daily Grind'
                ? ['  oooo  ', ' oo ooo ', 'oooooooo', 'oooooooo', ' oooooo ']
                : ['   oo   ', '  o  o  ', ' o oo o ', '  o  o  ', '   oo   ']
            emblem.forEach((line, j) =>
              Array.from(line).forEach((ch, i) => {
                if (ch === 'o') c.fillRect(344 + 14 * i, 86 + j * 14, 14, 14)
              }),
            )
          })
    const still = screenCache(3, gameMap)
    const map = still(path || placeholder, path, placeholder)
    const screen = card(g, 0, 0.009, 0.059, 0.392, 0.2205, map)
    screen.userData.command = 'view'
    g.display = (file, title) => {
      screen.material.map = still(file || title, file, title)
    }
    for (const s of [-1, 1]) {
      box(g, s * 0.233, 0.166, 0, 0.106, 0.019, 0.05, red)
      button(g, s * 0.259, -0.091, 0.055, 0.012, 0.016, rubber)
      for (let i = -2; i <= 2; i++)
        box(
          g,
          s * 0.255 + i * 0.012,
          -0.13,
          0.051,
          0.004,
          0.016,
          0.003,
          bronze,
        ).rotation.z = -0.35
    }
    button(g, -0.26, 0.035, 0.051, 0.045, 0.004, bronze)
    for (let j = 0; j < 4; j++) {
      const x = -0.26 + Math.cos(j * Math.PI * 0.5) * 0.029,
        y = 0.035 + Math.sin(j * Math.PI * 0.5) * 0.029
      box(g, x, y, 0.0705, 0.009, 0.002, 0.001, ivory).rotation.z =
        j * Math.PI * 0.5
    }
    for (let i = 0; i < 2; i++)
      box(g, -0.26, 0.035, 0.06, 0.082, 0.026, 0.018, black).rotation.z =
        (i * Math.PI) / 2
    for (const s of [-1, 1]) {
      const b = button(
        g,
        0.265 + s * 0.02,
        0.035 + s * 0.014,
        0.061,
        0.018,
        0.021,
        s === 1 ? red : jade,
      )
      b.userData.command = s === 1 ? 'next' : 'prev'
      const tag = card(
        g,
        0.265 + s * 0.02,
        0.035 + s * 0.014,
        0.072,
        0.017,
        0.017,
        paint(96, 96, (c) => {
          c.font = 'bold 84px monospace'
          c.fillStyle = '#fff6cf'
          c.fillText(s > 0 ? 'A' : 'B', 23, 79)
        }),
      )
      tag.userData.command = b.userData.command
      if (s === 1)
        g.press = (v) => {
          b.position.z = 0.061 - v * 0.006
          tag.position.z = 0.072 - v * 0.006
        }
    }
    button(
      g,
      -0.262,
      0.111,
      0.052,
      0.005,
      0.004,
      new T.MeshBasicMaterial({ color: 0x69ffba }),
    )
    card(
      g,
      0,
      -0.141,
      0.053,
      0.12,
      0.016,
      label('A B E  /  0 1', '#f8dfb7', '#63352a'),
    )
    return batch(g, { tint: true })
  }
  function terminal(lines) {
    const g = mount()
    box(g, 0, -0.132, 0.053, 0.56, 0.032, 0.333, jade)
    box(g, 0, -0.114, 0.053, 0.545, 0.01, 0.325, ivory)
    const hinge = disk(g, 0, -0.116, -0.092, 0.019, 0.5, gold)
    hinge.rotation.z = Math.PI / 2
    const lid = mount(g, 0, -0.113, -0.096)
    lid.rotation.x = -0.28
    box(lid, 0, 0.172, 0, 0.558, 0.34, 0.035, jade)
    box(lid, 0, 0.172, 0.019, 0.517, 0.297, 0.01, black)
    const drawPage = (lines) =>
      paint(900, 500, (c, w, h) => {
        c.fillStyle = '#09262c'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#195053'
        c.fillRect(0, 0, w, 87)
        for (let j = 0; j < 3; j++) {
          c.fillStyle = ['#ff906c', '#ffe08e', '#88e6b2'][j]
          c.beginPath()
          c.arc(52 + j * 36, 44, 10, 0, Math.PI * 2)
          c.fill()
        }
        c.font = 'bold 35px monospace'
        c.fillStyle = '#bff5da'
        c.fillText(lines[0], 164, 56)
        c.font = '37px monospace'
        lines.slice(1).forEach((line, i) => {
          c.fillStyle = ['#ffcb7e', '#f9f1dc', '#b3d4cb', '#8ff3bf', '#ffcb7e'][
            i
          ]
          c.fillText(line, 48, 162 + i * 69)
        })
      })
    const page = screenCache(2, drawPage)
    const monitor = card(
      lid,
      0,
      0.172,
      0.026,
      0.493,
      0.274,
      page(lines.join(), lines),
    )
    g.display = (lines) => {
      monitor.material.map = page(lines.join(), lines)
    }
    const clay = material(0x503634)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 12; i++) {
        if (j === 3 && i >= 3 && i < 8) continue
        const space = j === 3 && i === 8
        box(
          g,
          -0.228 + i * 0.0415 - (space ? 0.10375 : 0),
          -0.104,
          -0.039 + j * 0.042,
          space ? 0.245 : 0.037,
          0.014,
          0.035,
          j === 0 && i === 0 ? red : j === 3 && i === 11 ? jade : clay,
          0.003,
        )
      }
    const caps = paint(1200, 400, (c) => {
      c.fillStyle = '#fff4dd'
      c.textAlign = 'center'
      c.font = 'bold 51px monospace'
      const rows = [
        '~1234567890-',
        ' QWERTYUIOP+',
        ' ASDFGHJKL:/',
        'Fn     .    ',
      ]
      rows.forEach((row, j) =>
        Array.from(row).forEach((ch, i) =>
          c.fillText(ch, 50 + i * 100, 67 + j * 100),
        ),
      )
    })
    const cap = card(g, 0, -0.092, 0.024, 0.498, 0.168, caps)
    cap.rotation.x = -Math.PI * 0.5
    cap.castShadow = false
    box(g, 0, -0.108, 0.158, 0.17, 0.005, 0.076, bronze)
    box(g, 0, -0.104, 0.158, 0.163, 0.003, 0.069, paper)
    for (let i = 0; i < 4; i++)
      box(
        g,
        0.218 + i * 0.012,
        -0.108,
        0.194,
        0.006,
        0.005,
        0.008,
        i === 3 ? jade : bronze,
      )
    return batch(g, { tint: true })
  }
  function letter() {
    const g = mount()
    box(g, 0, 0, 0, 0.35, 0.22, 0.017, paper)
    const flap = new T.BufferGeometry()
    flap.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [-0.17, 0.11, 0.01, 0, -0.029, 0.014, 0.17, 0.11, 0.01],
        3,
      ),
    )
    flap.computeVertexNormals()
    put(g, flap, material(0xe3b987), 0, 0, 0)
    button(g, 0, -0.021, 0.019, 0.035, 0.013, red)
    button(g, 0, -0.021, 0.027, 0.024, 0.004, gold)
    return batch(g, { tint: true })
  }
  function props(deck) {
    const book = mount(deck, 0.135, 0.364, 0.271, -2.13)
    box(book, 0, 0.009, 0, 0.451, 0.02, 0.531, red)
    box(book, 0, 0.043, 0, 0.433, 0.052, 0.518, paper)
    box(book, 0, 0.074, 0, 0.451, 0.014, 0.531, red)
    batch(book, { tint: true })
    const photo = print('art/Desk.png', 1, true)
    photo.scale.setScalar(0.655)
    book.add(photo)
    photo.rotation.order = 'YXZ'
    photo.rotation.set(-1.57, 0.12, 0)
    photo.position.set(0.02, 0.096, 0.031)
    const prints = print('art/Scarf.jpg')
    book.add(prints)
    prints.position.set(-0.028, 0.329, -0.16)
    prints.rotation.x = -0.31
    const art = mount(deck, 0.35, 0.33, -0.52, -2.01),
      a = figurine()
    art.add(a)
    const games = mount(deck, -0.2, 0.369, -0.56, -1.93),
      hand = handheld('art/match3.webp')
    games.add(hand)
    hand.rotation.x = -0.72
    hand.scale.setScalar(0.82)
    const pc = mount(deck, -0.352, 0.487, 0.23, -1.55),
      computer = terminal([
        'nyatet.py',
        '> Pesan resoles 50 biji',
        '  item      resoles',
        '  quantity  50',
        '  unit      biji',
        '? Which variant?',
      ])
    pc.add(computer)
    computer.scale.setScalar(0.784)
    const mail = mount(deck, -0.009, 0.42, -1.246, -2.24),
      envelope = letter()
    envelope.rotation.x = -1.52
    mail.add(envelope)
    const brush = mount(deck, 0.436, 0.369, 0.48)
    disk(brush, 0, 0.1, 0, 0.069, 0.201, jade)
    disk(brush, 0, 0.195, 0, 0.072, 0.016, gold)
    disk(brush, 0, 0.204, 0, 0.062, 0.004, black)
    for (let i = 0; i < 5; i++) {
      let pen = mount(brush, 0, 0.143, 0, i * 2.4)
      pen.rotation.order = 'YXZ'
      pen.rotation.x = (i + 1) * 0.095
      let len = 0.169 + 0.046 * Math.sin(i * 4)
      disk(pen, 0, len / 2, 0, 0.011, len, i % 2 ? red : paper)
      disk(pen, 0, len + 0.018, 0, 0.014, 0.041, gold)
      put(pen, new T.ConeGeometry(0.015, 0.06, 10), bronze, 0, len + 0.066, 0)
    }
    batch(brush, { tint: true })
    const cardHolder = mount(mail, 0, 0.029, -0.089)
    const portrait = print('art/Stairs.jpg')
    portrait.position.y = 0.266
    cardHolder.add(portrait)
    cardHolder.visible = false
    const artCache = new Map([['piece0', prints]])
    const models = new Map([['piece2', a]])
    const flat = print('art/Scarf.jpg')
    flat.rotation.copy(photo.rotation)
    flat.position.copy(photo.position)
    flat.scale.setScalar(0.59)
    flat.visible = false
    book.add(flat)
    let upright = prints,
      figure = a,
      modelId = 'piece2',
      shift = 0,
      spin = 0,
      wire = false,
      flash = 0
    const setPose = (yaw, mesh) => {
      spin = yaw
      figure.rotation.y = (modelId === 'piece4' ? Math.PI / 2 : 0) + spin
      if (wire !== mesh) {
        wire = mesh
        figure.userData.wire = mesh
        figure.traverse((o) => {
          if (o.material?.side === T.DoubleSide) o.material.wireframe = mesh
        })
      }
    }
    function replace(w, shot = 0, yaw = 0, mesh = false, dir = 0) {
      if (w.mount === 'print') {
        if (!artCache.has(w.id)) {
          const p = print(w.image, w.ratio, w.medium === 'Pixel art')
          const h = Math.min(0.57 / w.ratio, 0.435)
          p.position.set(-0.028, 0.121 + h * 0.478, -0.16)
          p.rotation.x = -0.31
          artCache.set(w.id, p)
        }
        if (upright !== artCache.get(w.id)) {
          upright.removeFromParent()
          upright = artCache.get(w.id)
          book.add(upright)
          photo.visible = w.id !== 'piece1'
          flat.visible = !photo.visible
          shift = dir
        }
      } else if (w.mount === 'figure') {
        if (!models.has(w.id)) models.set(w.id, figurine(true))
        if (modelId !== w.id) {
          setPose(0, false)
          figure.removeFromParent()
          figure = models.get(w.id)
          art.add(figure)
          modelId = w.id
          flash = dir
        }
        setPose(yaw, mesh)
      } else if (w.section === 'games') hand.display(w.shots[shot], w.title)
      else if (w.section === 'software') computer.display(w.screen)
    }
    function tick(dt, letterProgress, shot) {
      hand.press(shot?.press || 0)
      shift *= Math.exp(-dt * 10)
      flash *= Math.exp(-dt * 8)
      upright.rotation.y = shift * 0.44
      upright.position.x = -0.028 + shift * 0.105
      figure.rotation.y =
        (modelId === 'piece4' ? Math.PI / 2 : 0) +
        spin +
        (shot?.turn || 0) +
        flash * 0.85
      cardHolder.visible = letterProgress > 0.002
      cardHolder.rotation.x = -1.48 + letterProgress * 1.11
      cardHolder.scale.setScalar(0.46 + letterProgress * 0.37)
    }
    return {
      anchors: {
        art: book,
        ayu: art,
        games,
        software: pc,
        contact: mail,
        brush,
      },
      replace,
      tick,
      setPose,
      object(kind) {
        return {
          print: upright,
          figure,
          games: hand,
          software: computer,
          contact: portrait,
        }[kind]
      },
    }
  }
  return {
    props,
    initialLoad() {
      const loading = Promise.all(pending)
      pending = null
      return loading
    },
  }
}
