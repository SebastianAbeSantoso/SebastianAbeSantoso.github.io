import { T, paint, random } from './kit.js'
import { makeDesk } from './props.js'
import { projectPanel } from '../laptop/projection.mjs'

// A softly projected pattern of window frames and foliage. Work in world
// space so the sun stays on the table through every close-up.
function daylight(scene, night) {
  const pattern = paint(1024, 1024, (c, w, h) => {
    c.fillStyle = 'white'
    c.fillRect(0, 0, w, h)
    const rnd = random(85)
    c.filter = 'blur(12px)'
    c.translate(512, 512)
    c.rotate(-0.49)
    c.fillStyle = '#333'
    for (let i = -2; i < 3; i++) c.fillRect(-322 + i * 489, -990, 37, 1980)
    c.fillRect(-980, -372, 1960, 42)
    for (const [x, y] of [
      [-470, -200],
      [366, 243],
      [450, -404],
      [-250, 512],
    ]) {
      for (let i = 0; i < 75; i++) {
        c.beginPath()
        c.fillStyle = 'rgba(0,0,0,' + (0.17 + rnd() * 0.63) + ')'
        c.ellipse(
          x + (rnd() - 0.5) * 370,
          y + (rnd() - 0.5) * 380,
          rnd() * 20 + 4,
          rnd() * 52 + 11,
          rnd() * 5,
          0,
          6.29,
        )
        c.fill()
      }
    }
  })
  const known = new Set()
  return () => {
    scene.traverse((o) => {
      const m = o.material
      if (!m?.isMeshStandardMaterial || known.has(m)) return
      known.add(m)
      m.onBeforeCompile = (shader) => {
        shader.uniforms.windowLight = { value: pattern }
        shader.uniforms.dusk = night
        shader.vertexShader =
          'varying vec2 sunlight;\n' +
          shader.vertexShader.replace(
            '#include <project_vertex>',
            `
          #include <project_vertex>
          vec3 spot=(modelMatrix*vec4(transformed,1.)).xyz;
          sunlight=vec2(.5)+(spot.xz+vec2(.7,-.36)*spot.y)*vec2(.122,-.122);
        `,
          )
        shader.fragmentShader =
          'uniform sampler2D windowLight; uniform float dusk; varying vec2 sunlight;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          float sun=texture2D(windowLight,sunlight).r;
          outgoingLight*=mix(mix(vec3(.44,.50,.63),vec3(1.06,1.025,.985),sun),vec3(1.),dusk);
          #include <opaque_fragment>
        `,
          )
      }
      m.needsUpdate = true
    })
  }
}
const v = (...a) => new T.Vector3(...a)
const lerp = T.MathUtils.lerp
const smooth = (t) => t * t * t * (t * (6 * t - 15) + 10)
export function createStudio(canvas, screen, pins, items, events) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 1, 0.025, 70)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x704734)
  const weak = /swiftshader|llvmpipe/i.test(
    renderer
      .getContext()
      .getParameter(
        renderer.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ||
          renderer.getContext().RENDERER,
      ),
  )
  const shadows = renderer.shadowMap
  shadows.enabled = true
  shadows.type = T.PCFShadowMap
  shadows.autoUpdate = false
  const sky = new T.HemisphereLight(0xfff3df, 0xffcab2, 1.68)
  const sun = new T.DirectionalLight(0xffe0ae, 2.17)
  sun.position.set(-3.8, 6, 2.6)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -4,
    right: 4,
    top: 3.8,
    bottom: -3.8,
    near: 0.5,
    far: 16,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(weak ? 1024 : 2048, weak ? 1024 : 2048)
  sun.shadow.normalBias = 0.004
  sun.shadow.bias = -0.00022
  const rim = new T.DirectionalLight(0xfff8fc, 1.04)
  rim.position.set(2, 2, -3)
  scene.add(sky, sun, rim)
  const night = { value: 0 },
    prepare = daylight(scene, night)
  let scheduled = 0,
    until = 0,
    first = true,
    last = 0,
    active = true
  function wake(ms = 130) {
    until = Math.max(until, performance.now() + ms)
    if (!scheduled && active) scheduled = requestAnimationFrame(draw)
  }
  const desk = makeDesk(scene, items, () => wake())
  const align = projectPanel(T, desk.pc.screen, screen)
  const state = { kind: '', mode: 'texture', tilt: 0, time: 0, night: false, yaw: 0.32 }
  const pointer = { x: 0, y: 0 },
    ray = new T.Raycaster()
  const home = {
    x: 0,
    y: 0.44,
    z: 0.08,
    az: 0,
    el: 0.645,
    height: 3.48,
    sx: 0,
    sy: 0,
    zoom: 0,
    art: 0,
    games: 0,
    software: 0,
  }
  let w,
    h,
    tall,
    goal,
    from,
    start,
    duration,
    frame,
    spin = state.yaw,
    hoverX = 0,
    hoverY = 0,
    turning = false,
    changed = true
  const targets = ['art', 'games', 'software', 'credentials', 'light', 'turn', 'paper']
  const anchors = {
    art: [-0.115, 0.014, -0.14],
    games: [0.015, 0.16, -0.095],
    software: [-0.08, 0.202, -0.12],
    credentials: [0.04, 0.07, -0.17],
  }
  const objects = targets.map((k) => desk[k])
  function focus(kind, mode, immediate = false) {
    state.kind = kind
    state.mode = mode
    const a = w / h
    const height = tall ? Math.max(5.18, 3.66 / a) : Math.max(3.53, 5.67 / a)
    const next = {
      ...home,
      height,
      y: tall ? 0.31 : 0.46,
      el: tall ? 0.78 : 0.625,
      sy: tall ? -0.056 : 0,
    }
    if (kind) {
      const obj = desk[kind],
        s = obj.scale.x
      const art = kind === 'art',
        pc = kind === 'software'
      next[kind] = 1
      next.az = obj.rotation.y
      next.el = art ? 1.535 : pc ? 0.505 : 0.98
      next.sx = tall ? 0 : 0.341
      next.sy = tall ? -0.324 : -0.024
      const sizeX = s * (art ? 0.84 : pc ? 0.664 : 0.74),
        sizeY = s * (art ? 0.54 : pc ? 0.54 : 0.409)
      next.height = Math.max(sizeX / (a * (tall ? 0.965 : 0.621)), sizeY / (tall ? 0.426 : 0.693))
      next.x = obj.position.x
      next.y = obj.position.y + (pc ? s * 0.046 : 0) + 0.64
      next.z = obj.position.z
    } else if (mode === 'concept') {
      Object.assign(next, {
        x: 0,
        y: 0.51,
        z: 0,
        el: 1.535,
        az: 0,
        zoom: 1,
        height: Math.max(2.07, 2.06 / a),
        sy: -0.03,
      })
    } else if (mode !== 'texture' || turning) {
      Object.assign(next, {
        x: 0,
        y: 1.016,
        z: 0.175,
        el: 0.235,
        zoom: 1,
        height: Math.max(2.76, 1.95 / a),
        sy: -0.038,
      })
    }
    from = frame || next
    goal = next
    start = performance.now()
    duration = immediate || events.rest() || !frame ? 0 : 850
    changed = true
    wake()
  }
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    const portrait = w <= h || (w <= 675 && h >= 540)
    tall = portrait
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, Math.sqrt((weak ? 1120000 : 2650000) / (w * h))),
    )
    renderer.setSize(w, h, false)
    desk.layout(tall)
    for (const k of ['art', 'software', 'games']) desk[k].userData.base = desk[k].position.y
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    focus(state.kind, state.mode, true)
  }
  function draw(now) {
    scheduled = 0
    if (!active || document.hidden) return
    const dt = Math.min(60, Math.max(1, now - last))
    last = now
    const f = 1 - Math.exp(-dt / 93)
    const t = duration ? Math.min(1, (now - start) / duration) : 1
    const k = smooth(t)
    frame = {}
    for (const j in goal) frame[j] = lerp(from[j], goal[j], k)
    const moving = state.mode === 'animate' && !state.kind && !state.paused
    const parallax = !events.rest() && !state.kind && state.mode === 'texture' && !turning
    hoverX = lerp(hoverX, parallax ? pointer.x * 0.055 : 0, f * 0.52)
    hoverY = lerp(hoverY, parallax ? pointer.y * 0.032 : 0, f * 0.52)
    spin = events.rest() ? state.yaw : lerp(spin, state.yaw, f)
    if (moving) state.time += dt * 0.001
    const dusk = (night.value = events.rest()
      ? Number(state.night)
      : lerp(night.value, Number(state.night), f * 0.6))
    sky.intensity = lerp(1.35, 0.76, dusk)
    sun.intensity = lerp(2.13, 0.74, dusk)
    rim.intensity = lerp(0.95, 0.58, dusk)
    sun.color.set(0xffe1b4).lerp(new T.Color(0x749aea), dusk)
    sky.color.set(0xfff3ed).lerp(new T.Color(0xaabaff), dusk)
    for (const name of ['art', 'games', 'software']) {
      const obj = desk[name]
      obj.position.y = obj.userData.base + frame[name] * 0.64
    }
    const a = frame.az + hoverX,
      e = frame.el + hoverY
    const center = v(frame.x, frame.y, frame.z)
    const distance = frame.height / (2 * Math.tan((cam.fov * Math.PI) / 360))
    cam.position
      .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
      .multiplyScalar(distance)
      .add(center)
    cam.lookAt(center)
    cam.projectionMatrix.elements[8] = -frame.sx
    cam.projectionMatrix.elements[9] = frame.sy
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    desk.turn.position.y = 0.022 - 2.1 * frame.software
    desk.move({
      ...state,
      yaw: spin,
      progress: dt,
      night: state.night,
      kind: frame.art > 0.08 ? 'art' : state.kind,
    })
    desk.glow.intensity = lerp(0.31, 3.45, dusk)
    if (changed || first) {
      prepare()
      shadows.needsUpdate = true
      changed = false
    }
    if (
      t < 1 ||
      moving ||
      Math.abs(spin - state.yaw) > 0.001 ||
      desk.album.moving ||
      frame.zoom ||
      events.rest()
    )
      shadows.needsUpdate = true
    renderer.render(scene, cam)
    if (!state.kind && state.mode === 'texture' && !turning) {
      for (const pin of pins) {
        const key = pin.dataset.pin
        const p = desk[key].localToWorld(v(...anchors[key])).project(cam)
        const px = ((p.x + 1) * w) / 2,
          py = ((1 - p.y) * h) / 2
        const margin = pin.offsetWidth / 2 + 8
        pin.style.left = Math.max(margin, Math.min(w - margin, px)) + 'px'
        pin.style.top = Math.max(83, py - (tall ? 22 : 31)) + 'px'
      }
    }
    if (!events.expanded())
      align(cam, w, h, state.kind === 'software' ? frame.software : 0, goal.height)
    if (first) {
      first = false
      events.ready()
    }
    if (
      t < 1 ||
      now < until ||
      desk.album.moving ||
      moving ||
      Math.abs(spin - state.yaw) > 0.0008 ||
      Math.abs(dusk - Number(state.night)) > 0.003
    )
      wake(0)
  }
  function pick(x, y) {
    ray.setFromCamera({ x: (2 * x) / w - 1, y: 1 - (2 * y) / h }, cam)
    const list = state.kind ? [desk[state.kind]] : objects
    for (const hit of ray.intersectObjects(list, true)) {
      let o = hit.object,
        visible = true
      while (o && o.parent !== scene) {
        if (!o.visible) visible = false
        o = o.parent
      }
      if (!visible || !o?.visible || hit.object.material.opacity < 0.95) continue
      if (state.kind === 'games') return desk.pad.commandAt(hit)
      if (state.kind === 'art') return desk.album.commandAt(hit) || 'view'
      if (state.kind === 'software') return desk.pc.commandAt(hit)
      return targets[objects.indexOf(o)]
    }
  }
  function hover(x, y) {
    pointer.x = (x / w) * 2 - 1
    pointer.y = (y / h) * 2 - 1
    if (!events.rest()) wake(620)
  }
  document.addEventListener('visibilitychange', () => wake())
  window.addEventListener('resize', resize)
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    active = false
    events.fail()
  })
  canvas.addEventListener('webglcontextrestored', () => location.reload())
  resize()
  return {
    desk,
    state,
    pick,
    hover,
    wake,
    focus,
    choose(mo) {
      desk
        .choose(mo)
        .then(() => {
          changed = true
          wake()
        })
        .catch(events.fail)
    },
    inspect(on) {
      turning = on
      focus('', state.mode)
    },
    get inspecting() {
      return turning
    },
    pause(on) {
      active = !on
      if (active) wake()
    },
  }
}
