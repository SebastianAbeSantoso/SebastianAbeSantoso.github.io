import { rowAt } from './case.mjs'
import { lcd, receipt } from './display.js'

export function printer(canvas, display, activate, selectRow) {
  const T = window.THREE,
    host = canvas.parentElement
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100)
  camera.position.z = 13
  const rig = new T.Group()
  scene.add(rig)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const at = (mesh, x, y, z, parent = rig) => {
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const mesh = (geometry, material, x = 0, y = 0, z = 0, parent) =>
    at(new T.Mesh(geometry, material), x, y, z, parent)
  const surface = (color, roughness = 0.42, metalness = 0.04) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const plain = (color) => new T.MeshBasicMaterial({ color })
  const blue = surface('#234ae6'),
    edge = surface('#183299'),
    rubber = surface('#131b2d', 0.76),
    black = surface('#090e20')
  const cream = surface('#f9f4de'),
    orange = surface('#ff632a'),
    silver = surface('#b9c6d4', 0.28, 0.5)
  const dark = plain('#0a122e')
  const create = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
  const ink = (source) => {
    const map = new T.CanvasTexture(source)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    return new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide })
  }
  function round(w, h, r) {
    const s = new T.Shape(),
      x = w / 2,
      y = h / 2
    s.moveTo(-x + r, -y)
    s.lineTo(x - r, -y)
    s.quadraticCurveTo(x, -y, x, -y + r)
    s.lineTo(x, y - r)
    s.quadraticCurveTo(x, y, x - r, y)
    s.lineTo(-x + r, y)
    s.quadraticCurveTo(-x, y, -x, y - r)
    s.lineTo(-x, -y + r)
    s.quadraticCurveTo(-x, -y, -x + r, -y)
    return s
  }
  function body(w, h, d, r, b, m, x, y, z, parent = rig) {
    const geo = new T.ExtrudeGeometry(round(w - b * 2, h - b * 2, Math.max(0.002, r - b)), {
      bevelEnabled: b > 0,
      bevelSegments: 5,
      bevelSize: b,
      bevelThickness: b,
      depth: d - b * 2,
      curveSegments: 8,
    })
    return mesh(geo, m, x, y, z - d / 2 + b, parent)
  }
  const plane = (w, h, m, x, y, z, parent) => mesh(new T.PlaneGeometry(w, h), m, x, y, z, parent)
  function disc(r, d, m, x, y, z) {
    const o = mesh(new T.CylinderGeometry(r, r, d, 32), m, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  function print(text, w, h, x, y, z, color = '#ffffff', parent, weight = 800) {
    const art = create(Math.round(w * 260), Math.round(h * 260)),
      c = art.getContext('2d')
    c.fillStyle = color
    c.font = weight + ' ' + Math.floor(art.height * 0.87) + 'px DM, Arial'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, art.width / 2, art.height * 0.51, art.width)
    return plane(w, h, ink(art), x, y, z, parent)
  }
  const shellY = -0.65
  body(3.92, 3.78, 0.55, 0.37, 0.135, edge, 0, shellY, -0.56)
  body(3.915, 3.78, 0.27, 0.36, 0.07, blue, 0, shellY, -0.36)
  body(3.9, 3.76, 0.11, 0.33, 0.035, black, 0, shellY, -0.202)
  body(3.98, 3.84, 0.79, 0.39, 0.162, blue, 0, shellY, 0.206)
  // Rubber rim, anodized screen bezel, glass and LCD.
  body(3.5, 2.15, 0.105, 0.18, 0.044, edge, 0, -0.516, 0.625)
  body(3.43, 2.12, 0.105, 0.169, 0.045, rubber, 0, -0.51, 0.668)
  body(3.16, 1.966, 0.055, 0.118, 0.025, black, 0, -0.51, 0.714)
  const screen = ink(display)
  screen.map.magFilter = T.NearestFilter
  const glass = plane(3.02, 1.862, screen, 0, -0.506, 0.747)
  const sheen = create(480, 296),
    g = sheen.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 430, 280)
  grad.addColorStop(0, 'rgba(236,250,255,.2)')
  grad.addColorStop(0.45, 'rgba(246,246,255,.04)')
  grad.addColorStop(0.451, 'rgba(255,255,255,0)')
  grad.addColorStop(1, 'rgba(25,30,80,.04)')
  g.fillStyle = grad
  g.fillRect(0, 0, 480, 296)
  plane(3.04, 1.87, ink(sheen), 0, -0.506, 0.752)
  // The output slot has a raised front lip. The paper follows a curved path through it.
  body(3.48, 0.244, 0.115, 0.12, 0.045, edge, 0, 0.9, 0.633)
  body(3.33, 0.153, 0.101, 0.074, 0.038, black, 0, 0.9, 0.68)
  body(3.04, 0.067, 0.062, 0.033, 0.015, dark, 0, 0.9, 0.731)
  const roll = create(720, 600)
  const paper = ink(roll),
    sheet = new T.PlaneGeometry(2.72, 2.25, 72, 30)
  const slip = mesh(sheet, paper, 0, 0.9, 0.751)
  const pos = sheet.attributes.position
  function feed(amount) {
    for (let i = 0; i < pos.count; i++) {
      const u = sheet.attributes.uv.getY(i),
        v = Math.max(0, u + amount - 1)
      const notch = u === 1 && i % 2 ? 0.028 : 0
      pos.setY(i, v * 2.05 - notch)
      pos.setZ(i, 0.014 + 0.32 * Math.sin(v * Math.PI * 1.12) - 0.26 * v * v)
    }
    pos.needsUpdate = true
  }
  feed(1)
  // Molded controls. Depress the same mesh for a touch or a keyboard action.
  const keys = []
  function key(x, width, action, material) {
    body(width + 0.095, 0.542, 0.056, 0.12, 0.025, edge, x, -2.025, 0.614)
    body(width + 0.045, 0.493, 0.054, 0.093, 0.02, black, x, -2.025, 0.638)
    const holder = at(new T.Group(), x, -2.02, 0.716)
    body(width, 0.453, 0.219, 0.1, 0.058, material, 0, 0, 0, holder)
    if (action === 0) print('PRINT', 0.58, 0.17, 0, 0, 0.112, '#34150c', holder, 900)
    else {
      const symbol = create(128, 128),
        c = symbol.getContext('2d')
      c.lineWidth = 14
      c.strokeStyle = '#101b3e'
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.beginPath()
      c.moveTo(64 - action * 42, 64)
      c.lineTo(64 + action * 42, 64)
      c.moveTo(64 + action * 10, 29)
      c.lineTo(64 + action * 45, 64)
      c.lineTo(64 + action * 10, 99)
      c.stroke()
      plane(0.256, 0.256, ink(symbol), 0, 0, 0.113, holder)
    }
    holder.userData = { action, press: 0 }
    keys.push(holder)
  }
  key(-1.313, 0.627, -1, cream)
  key(-0.542, 0.627, 1, cream)
  key(1.135, 1.02, 0, orange)
  for (let i = 0; i < 4; i++)
    body(0.05, 0.297, 0.023, 0.023, 0.009, edge, 0.011 + i * 0.115, -2.02, 0.609)
  for (let i = 0; i < 7; i++) {
    const vent = body(0.26, 0.058, 0.038, 0.026, 0.011, edge, 1.992, -1.56 + i * 0.143, 0.158)
    vent.rotation.y = Math.PI / 2
  }
  for (const x of [-1.764, 1.764]) {
    disc(0.066, 0.024, edge, x, 0.669, 0.6)
    disc(0.043, 0.025, silver, x, 0.669, 0.613)
    plane(0.053, 0.012, dark, x, 0.669, 0.628).rotation.z = 0.72
  }
  const lamp = plain('#8cffa9')
  disc(0.04, 0.018, rubber, -1.43, 0.684, 0.606)
  disc(0.031, 0.024, lamp, -1.43, 0.684, 0.619)
  print('READY', 0.444, 0.101, -1.118, 0.684, 0.608)
  print('ABE  /  03', 0.6, 0.11, 1.173, 0.684, 0.608)
  // A soft footprint projected behind the housing. It follows the camera angle.
  const blur = create(700, 700),
    b = blur.getContext('2d')
  b.fillStyle = '#0f1843'
  b.filter = 'blur(48px)'
  b.beginPath()
  b.roundRect(140, 148, 420, 416, 55)
  b.fill()
  const sm = ink(blur)
  sm.opacity = 0.29
  sm.depthWrite = false
  const shadow = plane(6.5, 6.5, sm, 0.28, -0.45, -2.8, scene)
  scene.add(new T.HemisphereLight(0xf5faff, 0xa1adc9, 1.62))
  at(new T.DirectionalLight(0xfffbef, 2.28), -4, 7, 5, scene)
  at(new T.DirectionalLight(0xcadfff, 1.27), 4, 1, -3, scene)
  const pointer = new T.Vector2(),
    ray = new T.Raycaster()
  let hover = null,
    project = null,
    stage = 0,
    variant = 0,
    x = 0,
    y = 0,
    frame = 0,
    timeout = 0,
    visible = false,
    last = 0,
    printed = -2000,
    lastTick = -1,
    dirty = true,
    failed = false
  let scroll = 0,
    tilt = 0,
    over = false,
    down = null
  function hit(e) {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    ray.setFromCamera(pointer, camera)
    const match = ray.intersectObjects([...keys, glass, slip], true)[0]
    const picked = match?.object
    if (picked === glass) {
      if (stage === 3) return rowAt((1 - match.uv.y) * display.height) || keys[2]
      return keys[1]
    }
    if (picked === slip) return keys[2]
    return picked?.parent
  }
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    over = true
    hover = hit(e)
    canvas.style.cursor = hover ? 'pointer' : 'default'
    wake()
  })
  canvas.addEventListener('pointerleave', () => {
    over = false
    hover = null
    wake()
  })
  canvas.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && e.button === 0) down = [e.clientX, e.clientY, hit(e)]
  })
  canvas.addEventListener('pointercancel', () => (down = null))
  canvas.addEventListener('pointerup', (e) => {
    if (!down) return
    const [px, py, key] = down
    down = null
    if (key && key === hit(e) && Math.hypot(px - e.clientX, py - e.clientY) < 9) {
      if (typeof key === 'number') return selectRow(key)
      const action = key.userData.action
      press(action)
      activate(action)
    }
  })
  function press(action) {
    const key = keys.find((k) => k.userData.action === action)
    if (key) key.userData.press = performance.now() + 145
    if (!action) printed = performance.now()
    wake()
  }
  function wake() {
    if (frame || !visible || document.hidden || failed) return
    clearTimeout(timeout)
    frame = requestAnimationFrame(draw)
  }
  function draw(now) {
    frame = 0
    if (!visible || document.hidden || failed) return
    const rest = reduced.matches
    const tick = rest || stage ? 0 : Math.floor(now / 320) % 200
    if (dirty || tick !== lastTick) {
      lcd(display, stage, variant, tick, project)
      screen.map.needsUpdate = true
      lastTick = tick
    }
    if (dirty) {
      receipt(roll, stage, variant, project)
      paper.map.needsUpdate = true
      dirty = false
    }
    const dt = Math.min(80, Math.max(1, now - last))
    last = now
    const ease = rest ? 1 : 1 - Math.exp(-dt / 135)
    const tx = rest || !over ? 0 : pointer.x * 0.1,
      ty = rest || !over ? 0 : pointer.y * 0.085
    x += (tx - x) * ease
    y += (ty - y) * ease
    tilt += (scroll - tilt) * ease
    const angle = rest ? 0 : 1 - tilt
    rig.rotation.set(
      -0.12 - 0.19 * angle - y,
      -0.09 - 0.34 * angle + x,
      -0.025 - 0.118 * angle,
      'YXZ',
    )
    rig.position.set(0.07 * angle, -0.2 - 0.025 * angle, 0)
    shadow.rotation.z = rig.rotation.z
    shadow.position.x = 0.24 + 0.13 * angle
    shadow.position.y = -1.03
    const elapsed = Math.max(0, now - printed)
    feed(rest || elapsed >= 620 ? 1 : 1 - 0.87 * Math.sin(Math.PI * Math.pow(elapsed / 620, 0.63)))
    let live = elapsed < 630
    for (const key of keys) {
      const on = now < key.userData.press
      key.position.z = on ? 0.649 : key === hover ? 0.748 : 0.716
      if (on) live = true
    }
    lamp.color.set(live ? '#ffc14b' : '#8cffa9')
    renderer.render(scene, camera)
    if (live || Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(scroll - tilt) > 0.001) wake()
    else if (!rest && stage === 0) timeout = setTimeout(wake, 320)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2350000 / (w * h))))
    renderer.setSize(w, h, false)
    const a = w / h,
      half = Math.max(3.42, 2.78 / a)
    camera.top = half
    camera.bottom = -half
    camera.left = -half * a
    camera.right = half * a
    camera.updateProjectionMatrix()
    wake()
  }
  new ResizeObserver(resize).observe(host)
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    wake()
  }).observe(canvas)
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    failed = true
    host.parentNode.classList.add('flat')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    failed = false
    dirty = true
    host.parentNode.classList.remove('flat')
    wake()
  })
  document.addEventListener('visibilitychange', wake)
  reduced.addEventListener('change', wake)
  resize()
  return {
    press,
    show(n, v, p, nextProject) {
      if (n !== stage || v !== variant || project !== nextProject) {
        project = nextProject
        printed = performance.now()
        stage = n
        variant = v
        dirty = true
        lcd(display, n, v, 0, project)
      }
      if (scroll !== p || dirty) {
        scroll = p
        wake()
      }
    },
  }
}
