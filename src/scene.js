import { casting, dissolve } from './cast.js'
import { lens } from './lens.js'
import { travel } from './onboard.js'
import { chosen, memory } from './memory.js'
import { framing, duration, shots } from './film.js'
import { createWoodenBoat } from './boat.js'
import { lake } from './lake.js'
import { workshop } from './objects.js'
const T = window.THREE,
  V = T?.Vector3
export function studio({ asset, choose, rest, highlight, score }) {
  const canvas = document.querySelector('#lake'),
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 2, -2, 0.05, 50),
    clock = new T.Clock()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.14
  const sun = new T.DirectionalLight(0xffdeb2, 3.1)
  sun.position.set(3, 4, 1.8)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -2.6,
    right: 2.6,
    bottom: -2.6,
    top: 2.6,
    near: 0.01,
    far: 12,
  })
  sun.shadow.normalBias = 0.005
  sun.shadow.bias = -0.0003
  const sky = new T.HemisphereLight(0xfff4e2, 0x93bfc9, 1.55)
  scene.add(sun, sky)
  const sea = lake(scene),
    boat = createWoodenBoat(scene),
    deck = boat.group
  const tools = workshop(
      asset,
      () => {
        dirty = true
      },
      (done, total) => {
        if (total > 0) window.__aq?.set(0.62 + 0.3 * (done / total))
      },
    ),
    { pending: loading } = tools,
    set = tools.props(deck),
    all = set.anchors
  for (const kind of ['art', 'games', 'models', 'software']) {
    const w = chosen(kind)
    set.replace(w, memory.shots[w.id], memory.poses[w.id]?.yaw, false)
  }
  const trip = travel(deck, rest, () => {
    dirty = true
  })
  const focusLens = lens(renderer, scene, deck)
  let focused = null,
    renderCam = camera
  const softbox = new T.DirectionalLight(0xffefe0, 0)
  scene.add(softbox)
  function focus(w, dir = 0) {
    if (focused?.section === 'models' && w?.section !== 'models')
      set.setPose(memory.poses[focused.id].yaw, false)
    if (w) {
      if (w.section === 'models') names.ayu = w.title + ' · 3D'
      const pose = memory.poses[w.id]
      const k =
        focused?.section === w.section && focused.id !== w.id && !rest()
          ? dir || 1
          : 0
      set.replace(w, memory.shots[w.id], pose?.yaw, pose?.mesh, k)
      pointer.set(0, 0)
      over = hot = ''
      hint.textContent = ''
    }
    focused = w
    trip.goto(w)
    dirty = true
    next = t + 13
    beatStart = -14
  }
  function pick(x, y) {
    if (!focused) return
    ray.setFromCamera(
      { x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight },
      renderCam,
    )
    const hit = ray.intersectObject(set.object(focused.section), true)[0]
    if (!hit) return
    return hit.object.userData.command || 'view'
  }
  const refs = Object.entries({
    ...all,
    light: boat.lanternPivot,
  }).map(([key, obj]) => {
    obj.userData.action = key === 'brush' ? 'art' : key
    obj.userData.origin = obj.position.clone()
    return [obj, key]
  })
  const glowMap = new T.CanvasTexture(
    (() => {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const ctx = c.getContext('2d'),
        gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
      for (const [r, a] of [
        [0, 1],
        [0.21, 0.52],
        [0.5, 0.16],
        [1, 0],
      ])
        gr.addColorStop(r, 'rgba(255,149,45,' + a + ')')
      ctx.fillStyle = gr
      ctx.fillRect(0, 0, 128, 128)
      return c
    })(),
  )
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: glowMap,
      depthWrite: false,
      blending: T.AdditiveBlending,
      transparent: true,
    }),
  )
  glow.scale.setScalar(1.22)
  glow.position.set(0, -0.26, 0)
  glow.raycast = () => {}
  boat.lanternPivot.add(glow)
  let night = 0
  const warm = new T.Color(0xffdeac),
    cold = new T.Color(0x90afff),
    blue = new T.Color(0x87bcfb),
    cream = new T.Color(0xfff4df)
  function light(dt) {
    const n = document.body.classList.contains('night') ? 1 : 0
    night = rest() ? n : night + (n - night) * (1 - Math.exp(-dt * 3.5))
    sun.color.copy(warm).lerp(cold, night)
    sun.intensity = 2.88 - night * 1.66
    sky.color.copy(cream).lerp(blue, night)
    sky.intensity = 1.54 - night * 0.66
    sea.u.night.value = night
    glow.material.opacity = 0.48 + 0.49 * night
  }
  const pointer = new T.Vector2(),
    ray = new T.Raycaster(),
    target = new V(),
    dir = new V(-4, 4.3, -2.5).normalize(),
    side = new V().crossVectors(new V(0, 1, 0), dir).normalize(),
    up = new V().crossVectors(dir, side)
  let scale = 1,
    t = 0,
    press,
    dirty = true,
    last = -1,
    next = 12,
    zoom = 0,
    desired = 0,
    activity = 0,
    beatStart = -10
  let factor = 1
  function size() {
    trip.resize()
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight,
      ratio = w / h,
      mobile = ratio < 0.94
    scale = mobile ? Math.max(4.43 / ratio, 6.45) : Math.max(3.43, 6.03 / ratio)
    camera.left = (-scale * ratio) / 2
    camera.right = -camera.left
    camera.top = scale / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        Math.sqrt(2260000 / (w * h)),
        Math.max(
          Math.min(devicePixelRatio, 1.72) * factor,
          Math.min(1, Math.sqrt(950000 / (w * h))),
        ),
      ),
    )
    renderer.setSize(w, h, false)
    target
      .set(0, 0.35, 0)
      .addScaledVector(side, mobile ? 0 : -0.17 * scale * ratio)
      .addScaledVector(up, mobile ? -0.136 * scale : 0.037 * scale)
    dirty = true
  }
  size()
  addEventListener('resize', size)
  const hint = document.querySelector('#hint'),
    names = {
      contact: 'Contact',
      light: 'Change the light',
      art: 'Sketchbook',
      games: 'Games',
      software: 'Software',
      ayu: chosen('models').title + ' · 3D',
    }
  const tags = [...document.querySelectorAll('[data-pin]')]

  const offsets = {
    games: 0.02,
    art: 0.33,
    contact: 0.01,
    ayu: 0.45,
    light: -0.26,
    software: 0.085,
  }
  function pin(key) {
    const obj = refs.find((r) => r[1] === key)?.[0]
    if (!obj) return
    let pt = obj.getWorldPosition(new V())
    pt.y += offsets[key]
    pt.project(camera)
    return {
      x: (pt.x * 0.5 + 0.5) * canvas.clientWidth,
      y: (0.5 - pt.y * 0.5) * canvas.clientHeight,
    }
  }
  let over = '',
    hot = ''
  function hover(key) {
    over = key
    dirty = true
  }
  function hit(e) {
    pointer.set(
      ((e.clientX - canvas.getBoundingClientRect().left) / canvas.clientWidth) *
        2 -
        1,
      1 -
        ((e.clientY - canvas.getBoundingClientRect().top) /
          canvas.clientHeight) *
          2,
    )
    ray.setFromCamera(pointer, renderCam)
    let o = ray.intersectObjects(
      refs.map((r) => r[0]),
      true,
    )[0]?.object
    while (o && !o.userData.action) o = o.parent
    if (o) return o.userData.action
    // On phones extend small targets without stealing a direct mesh hit.
    if (e.pointerType === 'touch') {
      const b = canvas.getBoundingClientRect()
      let best = 28,
        choice
      for (const [key] of Object.entries(names)) {
        const pt = pin(key),
          d = Math.hypot(e.clientX - b.left - pt.x, e.clientY - b.top - pt.y)
        if (d < best) {
          best = d
          choice = key
        }
      }
      return choice
    }
  }
  canvas.onpointermove = (e) => {
    if (e.pointerType === 'touch') return
    const key = hit(e)
    if (hot !== key) {
      hot = key
      highlight(hot)
    }
    if (
      key &&
      key !== canvas.dataset.hot &&
      !rest() &&
      e.pointerType === 'mouse'
    ) {
      for (let j = 0; j < 9; j++) {
        const mote = document.createElement('b')
        mote.className = 'mote'
        mote.style.left = e.clientX + 'px'
        mote.style.top = e.clientY + 'px'
        document.body.append(mote)
        const dx = Math.random() * 48 - 24
        mote.animate(
          [
            { opacity: 0 },
            { opacity: 0.9, offset: 0.23 },
            {
              opacity: 0,
              transform:
                'translate(' +
                dx +
                'px,-' +
                (14 + Math.random() * 42) +
                'px) scale(.3)',
            },
          ],
          450 + Math.random() * 420,
        ).onfinish = () => mote.remove()
      }
    }
    canvas.dataset.hot = key || ''
    canvas.style.cursor = key ? 'pointer' : 'default'
    hint.textContent = names[key] || ''
    hint.style.left = Math.min(innerWidth - 120, e.clientX + 15) + 'px'
    hint.style.top = Math.min(innerHeight - 45, e.clientY + 18) + 'px'
  }
  canvas.onpointerleave = () => {
    hint.textContent = ''
    pointer.set(0, 0)
    hot = ''
    highlight('')
    canvas.dataset.hot = ''
  }
  canvas.onpointerdown = (e) => {
    press = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null
  }
  canvas.onpointercancel = () => {
    press = null
  }
  canvas.onpointerup = (e) => {
    const start = press
    press = null
    if (
      !start ||
      e.button !== 0 ||
      !e.isPrimary ||
      Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 9
    )
      return
    const k = hit(e)
    hint.textContent = ''
    if (k) choose(k)
    else {
      let point = ray.intersectObject(sea.sea)[0]?.point
      if (point) sea.u.hit.value.set(point.x, point.z, t)
    }
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (
        rest() ||
        document.body.classList.contains('labeled') ||
        e.ctrlKey ||
        e.metaKey
      )
        return
      desired = T.MathUtils.clamp(desired + e.deltaY * 0.00055, 0, 0.11)
    },
    { passive: true },
  )
  const cast = casting(set, chosen, memory),
    swap = dissolve(renderer)
  const frame = framing(),
    stopButton = document.querySelector('#skip'),
    startButton = document.querySelector('#play')
  let film = false,
    elapsed = 0,
    cut = -1,
    stamp = 0
  function stop(restore = true) {
    if (!film) return
    film = false
    cast.end()
    swap.dispose()
    document.body.classList.remove('landing')
    dirty = true
    document.body.classList.remove('film')
    next = t + 14
    beatStart = -12
    if (restore) startButton.focus({ preventScroll: true })
  }
  function play() {
    if (film) return
    film = true
    elapsed = 0
    cast.start()
    cut = -1
    stamp = 0
    desired = zoom = 0
    pointer.set(0, 0)
    over = ''
    hot = ''
    hint.textContent = ''
    document.body.classList.add('film')
    stopButton.focus({ preventScroll: true })
  }
  document.addEventListener('visibilitychange', () => {
    stamp = 0
  })
  let ready = false
  let previousFrame = 0,
    lag = 0
  function draw(now) {
    if (!dirty && !film && now - previousFrame < 1000 / 50) return
    const dt = Math.min(0.09, clock.getDelta())
    previousFrame = now
    if (
      document.hidden ||
      document.querySelector('#catalog[open], #zoom[open]') ||
      (rest() && !dirty && !film)
    )
      return
    // Step down the pixel budget only after sustained slow frames.
    if (!rest() && ready && factor > 0.63) {
      lag = dt > 0.047 ? lag + 1 : Math.max(0, lag - 2)
      if (lag > 36) {
        factor *= 0.8
        lag = 0
        size()
      }
    }
    if (film) {
      const now = performance.now()
      if (stamp) elapsed += (now - stamp) / 1000
      stamp = now
      const id = shots.findLastIndex((a) => a[0] <= elapsed)
      if (id !== cut) {
        cut = id
        score(id)
      }
      if (elapsed >= duration - 0.92 && !rest())
        document.body.classList.add('landing')
      if (elapsed >= duration) stop()
    }
    if (!rest() || film) t += dt
    if (!trip.active && !film && t > next) {
      beatStart = t
      next = t + 10 + 10 * Math.random()
      activity = 1 - activity
      sea.u.hit.value.set(-0.93, activity ? 1.06 : -0.6, t)
    }
    light(dt)
    sea.update(t)
    boat.update(
      t,
      dt,
      sea,
      {
        lanternIntensity: 0.39 + night * 2.35,
        lanternEmissive: 1.55 + night * 2.2,
      },
      rest() && !film,
    )
    for (const [object, name] of refs) {
      if (name === 'light') continue
      const dy =
        !trip.active && (over || hot) === object.userData.action && !rest()
          ? 0.056
          : 0
      object.position.y +=
        (object.userData.origin.y + dy - object.position.y) *
        (1 - Math.exp(-dt * 10))
    }
    sea.u.yaw.value = boat.state.yaw
    zoom += (desired - zoom) * (1 - Math.exp(-dt * 4))
    // A small, time-based push across the boat on idle beats. Wheel input takes priority.
    const beat =
      trip.active || film || rest() || desired > 0
        ? 0
        : Math.sin(Math.PI * Math.min(1, Math.max(0, (t - beatStart) / 4.6))) **
          2
    const c = target
      .clone()
      .multiplyScalar(1 - zoom * 0.05 - 0.08 * beat)
      .addScaledVector(side, -0.077 * beat)
    camera.zoom = 1 + zoom + 0.046 * beat
    camera.updateProjectionMatrix()
    camera.position
      .copy(c)
      .addScaledVector(dir, 8)
      .addScaledVector(side, rest() ? 0 : pointer.x * 0.14)
      .addScaledVector(up, rest() ? 0 : pointer.y * 0.12)
    camera.lookAt(c)
    if (dirty || t - last > 0.25) {
      renderer.shadowMap.needsUpdate = true
      last = t
    }
    renderCam = film
      ? frame(elapsed, deck, camera, target, scale)
      : trip.camera(now, camera, c, scale)
    const mix = film ? renderCam.userData.homeMix : 0
    const blending = film && cast.different && mix > 0 && mix < 1
    if (film) cast.showOriginal(mix < 1)
    set.tick(
      rest() ? 10 : dt,
      film ? 0 : trip.letter,
      film ? renderCam.userData : null,
    )
    softbox.position.set(-2, 3, -0.45)
    softbox.intensity = film
      ? renderCam.userData.fill * (0.65 + night * 0.7)
      : trip.weight * (0.57 + night * 0.84)
    if (blending) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, renderCam)
    if (blending) {
      swap.capture()
      cast.showOriginal(false)
      set.tick(0, 0, null)
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, renderCam)
      swap.composite(1 - mix)
    }
    if (film && factor > 0.69) {
      const { blur, band } = renderCam.userData
      focusLens(renderCam, blur, band)
    }
    if (!film && trip.active && factor > 0.69) {
      const band = {
        models: 0.237,
        contact: 0.264,
        software: 0.195,
        games: 0.107,
        art: 0.082,
      }
      focusLens(
        renderCam,
        0.74 * trip.weight ** 2,
        band[focused?.section] || 0.2,
      )
    }
    if (document.body.classList.contains('labeled'))
      for (const el of tags) {
        const { x, y } = pin(el.dataset.pin)
        el.style.setProperty('--x', x + 'px')
        el.style.setProperty('--y', y + 'px')
      }
    dirty = false
    if (
      ready &&
      !renderer.getContext().isContextLost() &&
      !document.body.classList.contains('ready')
    ) {
      document.body.classList.add('ready')
      window.__aq?.done()
    }
  }
  Promise.all(loading).then(() => {
    ready = true
    dirty = true
  })
  renderer.setAnimationLoop(draw)
  canvas.addEventListener('webglcontextrestored', () => {
    document.body.classList.remove('static')
    dirty = true
  })
  canvas.addEventListener('webglcontextlost', () => {
    stop()
    document.body.classList.remove('ready')
    document.body.classList.add('static')
  })
  return {
    play,
    stop,
    focus,
    pick,
    pose(yaw, mesh) {
      set.setPose(yaw, mesh)
      dirty = true
    },
    pin,
    hover,
    refresh() {
      dirty = true
      if (rest() || document.body.classList.contains('labeled'))
        desired = zoom = 0
    },
  }
}
