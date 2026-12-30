import { projectPanel } from './laptop/projection.mjs'
import { performanceMeter } from './meter.mjs'
import { breeze as createBreeze, gust } from './breeze.js'
import { canopy } from './canopy.js'
import { cadence, scaleFor, softwareGL } from './performance.mjs'
import { casting, dissolve } from './cast.js'
import { lens } from './lens.js'
import { travel } from './onboard.js'
import { mounted, memory } from './memory.js'
import { framing, duration, shots } from './film.js'
import { createWoodenBoat } from './boat.js'
import { lake } from './lake.js'
import { workshop } from './objects.js'
const T = window.THREE,
  V = T?.Vector3
export function studio({ asset, choose, rest, highlight, score, laptop }) {
  const canvas = document.querySelector('#lake'),
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: devicePixelRatio < 1.35 || innerWidth * innerHeight > 1100000,
      alpha: false,
      powerPreference: 'high-performance',
    })
  const soft = softwareGL(renderer.getContext())
  const pace = cadence(soft),
    catalog = document.getElementById('catalog'),
    zoomDialog = document.getElementById('zoom'),
    study = document.getElementById('game-study')
  const covered = () => document.hidden || catalog.open || zoomDialog.open || study.open || laptop.panel.open
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 2, -2, 0.05, 50),
    clock = new T.Clock()
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.14
  const sun = new T.DirectionalLight(0xffdeb2, 3.1)
  sun.position.set(3, 4, 1.8)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(soft ? 512 : 1024)
  Object.assign(sun.shadow.camera, {
    left: -2.6,
    right: 2.6,
    bottom: -2.6,
    top: 2.6,
    near: 0.01,
    far: 12,
  })
  sun.shadow.radius = soft ? 1.35 : 2.25
  sun.shadow.normalBias = 0.005
  sun.shadow.bias = -0.0003
  const sky = new T.HemisphereLight(0xfff4e2, 0x93bfc9, 1.55)
  scene.add(sun, sky)
  const sea = lake(scene, renderer),
    boat = createWoodenBoat(scene, sea.u),
    deck = boat.group
  const frameLeaves = canopy(scene, sea.u)
  const petals = createBreeze(scene, sea.u)
  let topology = true,
    shapeChanged = true
  const tools = workshop(
      asset,
      (rebuild = true) => {
        // Turning an existing sheet only needs a redraw.
        dirty = true
        if (rebuild) topology = shapeChanged = true
        requestFrame()
      },
      (done, total) => {
        if (total > 0) window.__aq?.set(0.62 + 0.3 * (done / total))
      },
    ),
    set = tools.props(deck),
    all = set.anchors
  for (const kind of ['print', 'games', 'figure', 'software']) {
    const w = mounted(kind)
    set.replace(w, memory.shots[w.id], memory.poses[w.id]?.yaw, false)
  }
  const trip = travel(deck, rest, () => {
    dirty = true
    requestFrame()
  })
  const alignLaptop = projectPanel(T, set.object('software').screen, laptop.face)
  const focusLens = lens(renderer, scene, deck)
  const bands = {
    figure: 0.237,
    contact: 0.264,
    software: 0.195,
    games: 0.107,
    print: 0.38,
  }
  let focused = null,
    focalBand = 0.2,
    renderCam = camera
  const softbox = new T.DirectionalLight(0xffefe0, 0)
  scene.add(softbox)
  function focus(w, dir = 0) {
    cancelPress()
    if (focused?.mount === 'figure' && w?.mount !== 'figure')
      set.setPose(memory.poses[focused.id].yaw, false)
    pendingPointer = null
    if (w?.mount !== 'print' && set.album.turning) set.album.cancel()
    if (w) {
      // Keep this object's depth of field until the return fades it away.
      focalBand = bands[w.mount || w.section] || 0.2
      canvas.dataset.hot = ''
      canvas.style.cursor = 'default'
      if (w.mount === 'figure') names.ayu = w.title + ' · Art'
      const pose = memory.poses[w.id]
      const k =
        focused?.section === w.section &&
        focused.mount === w.mount &&
        focused.id !== w.id &&
        !rest()
          ? dir || 1
          : 0
      set.replace(w, memory.shots[w.id], pose?.yaw, pose?.mesh, k)
      pointer.set(0, 0)
      over = hot = ''
      hint.textContent = ''
    }
    focused = w
    trip.goto(w)
    wake(1560)
    dirty = topology = shapeChanged = true
    next = t + 13
    beatStart = -14
  }
  function pick(x, y) {
    if (!focused) return
    ray.setFromCamera(
      { x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight },
      renderCam,
    )
    const hit = ray.intersectObject(
      set.object(focused.mount || focused.section),
      true,
    ).find(hit => hit.object.visible)
    if (!hit) return
    if (focused.mount === 'print') return set.album.commandAt(hit)
    if (focused.section === 'games' || focused.section === 'software')
      return set.object(focused.section).commandAt(hit)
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
  const targets = refs.map((r) => r[0])
  const intersections = []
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
  const warm = new T.Color(0xffdfa9),
    cold = new T.Color(0x8ec5ff),
    blue = new T.Color(0x7aafff),
    cream = new T.Color(0xc0e3f5)
  function light(dt) {
    const n = document.body.classList.contains('night') ? 1 : 0
    night = rest() ? n : night + (n - night) * (1 - Math.exp(-dt * 3.5))
    sun.color.copy(warm).lerp(cold, night)
    sun.intensity = 3.26 - night * 1.84
    sky.color.copy(cream).lerp(blue, night)
    sky.intensity = 1.58 - night * 0.72
    sea.u.night.value = night
    glow.material.opacity = 0.48 + 0.49 * night
  }
  // Keep the exact picking ray independent of damped camera motion.
  const gaze = new T.Vector2(),
    aim = new T.Vector2()
  let touchUntil = 0
  const pointer = new T.Vector2(),
    ray = new T.Raycaster(),
    target = new V(),
    dir = new V(-4, 4.3, -2.5).normalize(),
    side = new V().crossVectors(new V(0, 1, 0), dir).normalize(),
    up = new V().crossVectors(dir, side)
  let viewportWidth, viewportHeight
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
  let fastUntil = 0,
    animationUntil = 0,
    shadowUntil = 0,
    pendingPointer,
    lost = false
  const center = new V(),
    projected = new V()
  const deckToShadow = new T.Matrix4(),
    inverseDeck = new T.Matrix4()
  let shadowValid = false
  // Keep at most one outstanding frame. A paused lake, a sleeping software
  // renderer or a modal covering the lake needs no recurring browser callback.
  let scheduled = false
  function requestFrame() {
    if (scheduled || lost || covered())
      return
    scheduled = true
    requestAnimationFrame(draw)
  }
  function wake(ms = 380) {
    fastUntil = Math.max(fastUntil, performance.now() + ms)
    requestFrame()
  }
  function animate(ms = 900) {
    animationUntil = Math.max(animationUntil, performance.now() + ms)
    requestFrame()
  }
  function movingProp() {
    shadowUntil = t + 0.7
    wake(590)
  }
  function pixels(w, h) {
    const ratio = scaleFor(w, h, devicePixelRatio, soft, pace.quality)
    renderer.setDrawingBufferSize(w, h, ratio)
  }
  function size() {
    trip.resize()
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight,
      ratio = w / h,
      mobile = ratio < 0.94
    viewportWidth = w
    viewportHeight = h
    scale = mobile ? Math.max(4.43 / ratio, 6.45) : Math.max(3.43, 6.03 / ratio)
    camera.left = (-scale * ratio) / 2
    camera.right = -camera.left
    camera.top = scale / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    pixels(w, h)
    pace.reset()
    focusLens.release()
    target
      .set(0, 0.35, 0)
      .addScaledVector(side, mobile ? 0 : -0.17 * scale * ratio)
      .addScaledVector(up, mobile ? -0.136 * scale : 0.037 * scale)
    dirty = true
    requestFrame()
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
      ayu: mounted('figure').title + ' · Art',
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
    const pt = obj.getWorldPosition(projected)
    pt.y += offsets[key]
    pt.project(camera)
    return {
      x: (pt.x * 0.5 + 0.5) * canvas.clientWidth,
      y: (0.5 - pt.y * 0.5) * canvas.clientHeight,
    }
  }
  let awake = 0
  let over = '',
    hot = ''
  function hover(key) {
    if (over === key) return
    over = key
    movingProp()
    dirty = true
  }
  function hit(e) {
    const b = canvas.getBoundingClientRect()
    if (!b.width || !b.height) return
    pointer.set(
      ((e.clientX - b.left) * 2) / b.width - 1,
      1 - ((e.clientY - b.top) * 2) / b.height,
    )
    ray.setFromCamera(pointer, renderCam)
    intersections.length = 0
    let o = ray.intersectObjects(targets, true, intersections)[0]?.object
    while (o && !o.userData.action) o = o.parent
    if (o) return o.userData.action
    // On phones extend small targets without stealing a direct mesh hit.
    if (e.pointerType === 'touch') {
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
  window.addEventListener(
    'pointermove',
    (e) => {
      if (
        e.pointerType === 'touch' ||
        film ||
        focused ||
        rest() ||
        catalog.open ||
        zoomDialog.open ||
        study.open
      )
        return
      touchUntil = 0
      aim.set(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      )
      wake(210)
      animate(950)
    },
    { passive: true },
  )
  function centerGaze() {
    cancelPress()
    aim.set(0, 0)
    animate(950)
  }
  window.addEventListener('blur', centerGaze)
  // Touch fires pointerleave on lift, immediately after placing the ripple.
  document.documentElement.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') centerGaze()
  })
  canvas.onpointermove = (e) => {
    if (press?.pointerId === e.pointerId && !press.action) {
      if (!(e.buttons & 1)) cancelPress()
      else press.latest = e
      return
    }
    if (e.pointerType === 'touch' || film || focused) return
    pendingPointer = e
    wake(230)
  }
  function move(e) {
    const key = hit(e)
    if (hot !== key) {
      hot = key
      movingProp()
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
    if (canvas.dataset.hot !== (key || '')) {
      canvas.dataset.hot = key || ''
      canvas.style.cursor = key ? 'pointer' : 'default'
      hint.textContent = names[key] || ''
    }
    if (key) {
      hint.style.left = Math.min(innerWidth - 120, e.clientX + 15) + 'px'
      hint.style.top = Math.min(innerHeight - 45, e.clientY + 18) + 'px'
    }
  }
  canvas.onpointerleave = () => {
    pendingPointer = null
    if (hot) movingProp()
    else wake(220)
    canvas.style.cursor = 'default'
    hint.textContent = ''
    pointer.set(0, 0)
    hot = ''
    highlight('')
    canvas.dataset.hot = ''
  }
  function cancelPress() {
    if (!press) return
    const { pointerId } = press
    press = null
    sea.ripples.release()
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId)
  }
  function heldPoint() {
    const e = press.latest
    // Capture keeps release reliable over another control. Only the lake
    // should receive drops, even if the pointer crossed a prop or the menu.
    if (document.elementFromPoint(e.clientX, e.clientY) !== canvas || hit(e)) return
    return ray.intersectObject(sea.sea)[0]?.point
  }
  canvas.onpointerdown = (e) => {
    cancelPress()
    if (!e.isPrimary || e.button !== 0 || film || focused) return
    pendingPointer = null
    const action = hit(e)
    if (action) {
      press = { pointerId: e.pointerId, action, x: e.clientX, y: e.clientY }
      return
    }
    if (rest()) return
    const point = ray.intersectObject(sea.sea)[0]?.point
    if (!point) return
    press = { pointerId: e.pointerId, latest: e }
    canvas.setPointerCapture(e.pointerId)
    sea.ripples.hold(point.x, point.z, heldPoint)
    requestFrame()
    if (e.pointerType === 'touch') {
      aim.copy(pointer).multiplyScalar(0.68)
      touchUntil = performance.now() + 490
    }
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (press?.pointerId === e.pointerId) cancelPress()
  }
  canvas.onpointerup = (e) => {
    if (press?.pointerId !== e.pointerId) return
    const start = press
    cancelPress()
    if (!start.action || e.button !== 0 ||
        Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) return
    pendingPointer = null
    hint.textContent = ''
    if (hit(e) === start.action) choose(start.action)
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
      wake(1050)
      desired = T.MathUtils.clamp(desired + e.deltaY * 0.00055, 0, 0.11)
    },
    { passive: true },
  )
  const cast = casting(set, mounted, memory),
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
    topology = shapeChanged = true
    focusLens.release()
    swap.dispose()
    document.body.classList.remove('landing')
    dirty = true
    requestFrame()
    document.body.classList.remove('film')
    next = t + 14
    beatStart = -12
    if (restore) startButton.focus({ preventScroll: true })
  }
  function play() {
    if (film) return
    cancelPress()
    film = true
    elapsed = 0
    pendingPointer = null
    cast.start()
    dirty = topology = shapeChanged = true
    requestFrame()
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
  let ready = false,
    parked = false
  function resume() {
    cancelPress()
    stamp = 0
    parked = true
    pace.reset()
    requestFrame()
  }
  document.addEventListener('visibilitychange', resume)
  catalog.addEventListener('close', resume)
  zoomDialog.addEventListener('close', resume)
  study.addEventListener('close', resume)
  laptop.panel.addEventListener('close', resume)
  const meter = performanceMeter(
    renderer,
    () => {
      if (lost) return 'Context lost'
      if (covered()) return 'Covered'
      if (rest() && !film) return 'Paused'
      return ''
    },
    () => {
      pace.reset()
      requestFrame()
    },
  )
  function draw(now) {
    scheduled = false
    if (lost || covered()) {
      cancelPress()
      parked = true
      return
    }
    if (parked) {
      parked = false
      clock.getDelta()
      stamp = 0
      dirty = true
      pace.reset()
    }
    const stopped = rest() && !film
    if (stopped && !dirty && !pendingPointer) return
    const fast = film || trip.moving || set.album.moving || now < fastUntil
    const animating = now < animationUntil || sea.ripples.busy
    if (
      !meter.uncapped &&
      pace.asleep(now, !ready || dirty || pendingPointer || fast || animating)
    )
      return
    if (!stopped) requestFrame()
    if (
      !meter.uncapped &&
      !pace.accept(
        now,
        dirty || stopped || sea.ripples.due(now),
        fast,
        !!focused,
        animating,
      )
    )
      return
    if (pendingPointer) {
      const e = pendingPointer
      pendingPointer = null
      if (!focused && !film) move(e)
      if (stopped && !dirty) return
    }
    const dt = Math.min(0.15, clock.getDelta())
    if (ready && !stopped && !meter.uncapped && pace.adjust(now)) {
      focusLens.release()
      pixels(
        canvas.clientWidth || innerWidth,
        canvas.clientHeight || innerHeight,
      )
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
    if (rest() || film || focused || (touchUntil && now >= touchUntil)) {
      aim.set(0, 0)
      touchUntil = 0
    }
    gaze.lerp(aim, rest() || film ? 1 : 1 - Math.exp(-dt * 5.1))
    if (!soft && !trip.active && !film && t > next) {
      animate(4600)
      beatStart = t
      next = t + 10 + 10 * Math.random()
      activity = 1 - activity
      if (!sea.ripples.busy) sea.ripples.enqueue(-0.93, activity ? 1.06 : -0.6)
    }
    light(dt)
    sea.update(t, now, stopped)
    boat.update(
      t,
      dt,
      sea,
      {
        lanternIntensity: 0.68 + night * 1.94,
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
    sea.u.lantern.value.copy(boat.lanternWorldPos)
    zoom += (desired - zoom) * (1 - Math.exp(-dt * 4))
    // A small, time-based push across the boat on idle beats. Wheel input takes priority.
    const beat =
      trip.active || film || rest() || desired > 0
        ? 0
        : Math.sin(Math.PI * Math.min(1, Math.max(0, (t - beatStart) / 4.6))) **
          2
    const c = center
      .copy(target)
      .multiplyScalar(1 - zoom * 0.05 - 0.08 * beat)
      .addScaledVector(side, -0.077 * beat)
    const mag = 1 + zoom + 0.046 * beat
    if (camera.zoom !== mag) {
      camera.zoom = mag
      camera.updateProjectionMatrix()
    }
    camera.position
      .copy(c)
      .addScaledVector(dir, 8)
      .addScaledVector(side, gaze.x * 0.28)
      .addScaledVector(up, gaze.y * 0.22)
    camera.lookAt(c)
    renderCam = film
      ? frame(elapsed, deck, camera, target, scale)
      : trip.camera(now, camera, c, scale)
    // Keep camera and object on the same reversible curve. At rest the
    // console is flush with the deck, even after a mid-flight dismissal.
    const consoleObject = set.object('games')
    const lift = film ? 0 : trip.lift
    const hovering = !trip.active && !film && (over || hot) === 'games'
    const lit = film || hovering || focused?.section === 'games' ? 1 : lift
    awake += (lit - awake) * (rest() ? 1 : 1 - Math.exp(-dt * 18))
    consoleObject.position.y = 0.098 * lift
    consoleObject.rotation.x = -0.72 - 0.07 * lift
    consoleObject.rotation.z = 0.045 * Math.sin(lift * Math.PI)
    const mix = film ? renderCam.userData.homeMix : 0
    const breeze = gust(t)
    const opening = film
      ? T.MathUtils.smoothstep(elapsed, 11.86, duration - 0.04)
      : 1 - T.MathUtils.smoothstep(trip.weight, 0, 0.32)
    frameLeaves(camera, gaze, opening, breeze, zoom + beat * 0.046)
    petals(t, opening)
    const blending = film && cast.different && mix > 0 && mix < 1
    if (film) cast.showOriginal(mix < 1)
    set.tick(
      rest() ? 10 : dt,
      film ? 0 : trip.letter,
      film ? renderCam.userData : null,
      { now, wake: awake, reduced: rest(), book: film ? 0 : trip.book },
    )
    softbox.position.set(-2, 3, -0.45)
    softbox.intensity = film
      ? renderCam.userData.fill * (0.65 + night * 0.7)
      : trip.weight * (0.57 + night * 0.84)
    if (topology) {
      focusLens.sync()
      topology = false
    }
    // Carry the directional map with the skiff between shadow updates.
    // Its coordinates stay on the planks instead of sliding as the hull drifts.
    const shifting = film || trip.moving || set.album.turning || t < shadowUntil
    const refreshShadow =
      !shadowValid ||
      shapeChanged ||
      blending ||
      t - last >= (shifting ? 0.16 : 1)
    if (refreshShadow) {
      renderer.shadowMap.needsUpdate = true
      last = t
    } else {
      sun.shadow.matrix.multiplyMatrices(
        deckToShadow,
        inverseDeck.copy(deck.matrixWorld).invert(),
      )
    }
    meter.begin(pace.target)
    renderer.render(scene, renderCam)
    if (!film && (trip.laptop || focused?.section === 'software'))
      alignLaptop(renderCam, viewportWidth, viewportHeight, trip.laptop, trip.targetHeight)
    if (blending) {
      swap.capture()
      cast.showOriginal(false)
      set.tick(0, 0, null)
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, renderCam)
      swap.composite(1 - mix)
    }
    if (refreshShadow) {
      deckToShadow.multiplyMatrices(sun.shadow.matrix, deck.matrixWorld)
      shadowValid = true
    }
    if (film && pace.lens) {
      const { blur, band } = renderCam.userData
      focusLens.apply(renderCam, blur, band)
    }
    if (!film && trip.active && pace.lens) {
      focusLens.apply(
        renderCam,
        0.74 * trip.weight ** 2,
        focalBand,
        !trip.moving && !set.album.turning && !dirty && !shapeChanged && now >= fastUntil,
      )
    } else if (!film) focusLens.release()
    meter.end()
    shapeChanged = false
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
  tools.initialLoad().then(() => {
    ready = true
    dirty = true
    requestFrame()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    shadowValid = false
    sea.restore()
    focusLens.release()
    pace.reset()
    document.body.classList.remove('static')
    dirty = topology = shapeChanged = true
    requestFrame()
  })
  canvas.addEventListener('webglcontextlost', () => {
    cancelPress()
    lost = true
    stop()
    document.body.classList.remove('ready')
    document.body.classList.add('static')
    window.__aq?.done(true)
  })
  return {
    play,
    stop,
    focus,
    pick,
    dragPage(delta) {
      if (rest() || focused?.mount !== 'print') return
      set.album.drag(delta)
      wake(320)
    },
    cancelPage() {
      set.album.cancel()
      wake(650)
    },
    pressGame(action) {
      if (rest()) return
      set.object('games').press(action, performance.now())
      dirty = true
      wake(280)
    },
    pose(yaw, mesh) {
      set.setPose(yaw, mesh)
      wake(290)
      dirty = shapeChanged = true
    },
    pin,
    hover,
    refresh() {
      if (rest()) cancelPress()
      animate(1350)
      dirty = shapeChanged = true
      if (rest() || document.body.classList.contains('labeled'))
        desired = zoom = 0
    },
  }
}
