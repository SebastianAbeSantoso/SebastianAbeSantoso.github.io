import { flight, follow, stages } from './journey.mjs'
import { T, paint, random } from './kit.js'
import { seconds } from './motion.mjs'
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
      const surface = m.userData.surface
      if (surface) m.customProgramCacheKey = () => 'painted-character'
      m.onBeforeCompile = (shader) => {
        if (surface) {
          shader.uniforms.ink = surface.paint
          shader.uniforms.overlay = surface.overlay
          shader.vertexShader =
            'varying float atY;\n' +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\n atY=position.y;',
            )
          shader.fragmentShader =
            'uniform float ink, overlay; varying float atY;\n' +
            shader.fragmentShader.replace(
              '#include <map_fragment>',
              `
            #include <map_fragment>
            float d=ink*1.16-atY;
            float edge=smoothstep(.005,.042,d)*(1.-smoothstep(.042,.082,d));
            diffuseColor.rgb=mix(vec3(.008,.046,.054),diffuseColor.rgb,smoothstep(.0,.12,d));
            diffuseColor.rgb+=vec3(.13,.25,.25)*edge;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.043,.098,.124)+diffuseColor.rgb*.235,overlay);
          `,
            )
        }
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
    prepared = false,
    last = 0,
    active = true
  function wake(ms = 130) {
    until = Math.max(until, performance.now() + ms)
    if (!scheduled && active) {
      if (ms && performance.now() - last > 130) last = performance.now() - 8
      scheduled = requestAnimationFrame(draw)
    }
  }
  const desk = makeDesk(scene, items, () => wake())
  const align = projectPanel(T, desk.pc.screen, screen)
  const state = {
    kind: '',
    mode: 'texture',
    tilt: 0,
    time: 0,
    night: false,
    yaw: 0.22,
    tour: false,
    position: 0,
    velocity: 0,
    target: 0,
    clip: 'walk',
    blend: 1,
    paused: events.rest(),
  }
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
    phase: 2,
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
    sample,
    changed = true
  const targets = ['art', 'games', 'software', 'credentials', 'light', 'turn']
  const anchors = {
    turn: [0, 0.17, 0.5],
    art: [-0.115, 0.014, -0.14],
    games: [0.015, 0.16, -0.095],
    software: [-0.08, 0.202, -0.12],
    credentials: [0.04, 0.07, -0.17],
  }
  const objects = targets.map((k) => desk[k])
  function focus(kind, tour, immediate = false) {
    if (kind || tour) pins[0].parentElement.classList.remove('settled')
    state.kind = kind
    state.tour = tour
    if (!tour) state.mode = 'texture'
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
      next.y = obj.userData.base + (pc ? s * 0.046 : 0) + 0.64
      next.z = obj.position.z
    } else if (tour) {
      if (!frame || immediate) {
        state.position = state.target
        state.velocity = 0
      }
      Object.assign(next, sample(state.position), { phase: state.position })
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
    sample = flight(w / h, tall, desk.art)
    focus(state.kind, state.tour, true)
  }
  function draw(now) {
    scheduled = 0
    if (!active || !prepared || document.hidden) return
    const dt = Math.min(95, Math.max(1, now - last))
    last = now
    const f = 1 - Math.exp(-dt / 93)
    const t = duration ? Math.min(1, (now - start) / duration) : 1
    const traveling = state.tour && follow(state, dt, events.rest())
    if (state.tour) {
      const p = state.position
      state.mode = stages[Math.round(p)]
      Object.assign(goal, sample(p), { phase: p })
      events.progress(p, state.mode)
    }
    const k = smooth(t)
    frame = {}
    for (const j in goal) frame[j] = lerp(from[j], goal[j], k)
    // A spin needs a full revolution to wrap cleanly. Ease it back to
    // standing before rewinding the workflow into the rig view.
    const dancing = state.clip === 'break'
    const moving = state.tour && frame.phase > (dancing ? 3.49 : 3.39) && !state.paused
    state.blend = events.rest() ? 1 : Math.min(1, state.blend + dt / (dancing ? 370 : 230))
    const parallax = !events.rest() && !state.kind && !state.tour
    hoverX = lerp(hoverX, parallax ? pointer.x * 0.055 : 0, f * 0.52)
    hoverY = lerp(hoverY, parallax ? pointer.y * 0.032 : 0, f * 0.52)
    spin = events.rest() ? state.yaw : lerp(spin, state.yaw, f)
    if (moving) state.time += dt * 0.001
    if (dancing && frame.phase <= 3.48) {
      state.clip = 'walk'
      state.blend = 0
      state.time = 0
      events.playback()
    }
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
      phase: frame.phase,
      blend: smooth(state.blend),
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
      state.blend < 1 ||
      (frame.phase > 2.38 && traveling) ||
      events.rest()
    )
      shadows.needsUpdate = true
    renderer.render(scene, cam)
    if (!state.kind && !state.tour) {
      // Don't flash labels at the edges while pulling away from a close-up.
      pins[0].parentElement.classList.toggle('settled', t >= 0.72)
      for (const pin of pins) {
        const key = pin.dataset.pin
        const p = desk[key].localToWorld(v(...anchors[key])).project(cam)
        const px = ((p.x + 1) * w) / 2,
          py = ((1 - p.y) * h) / 2
        const margin = pin.offsetWidth / 2 + 8
        pin.style.left = Math.max(margin, Math.min(w - margin, px)) + 'px'
        // The workflow action sits on the front of the turntable itself.
        // Make room for the center action between the two front objects on narrow phones.
        const front = key === 'games' || key === 'art'
        const offset = key === 'turn' || (front && w < 400) ? 0 : tall ? 22 : 31
        pin.style.top = Math.max(83, py - offset) + 'px'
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
      traveling ||
      state.blend < 1 ||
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
    if (!events.rest() && !state.kind && !state.tour) wake(620)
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
        .choose(mo, () => events.loaded(3))
        .then((selected) => {
          if (!selected) return
          prepared = true
          events.loaded(4)
          changed = true
          wake()
        })
        .catch(events.fail)
    },
    seek(value, immediate = false) {
      state.target = value
      if (immediate) {
        state.position = value
        state.velocity = 0
      }
      wake()
    },
    play(clip) {
      if (state.clip !== clip) {
        // Match the leading foot across the two captured stride cycles.
        const gait = ['run', 'walk']
        if (gait.includes(state.clip) && gait.includes(clip)) {
          const offset = clip === 'run' ? 0.18 : -0.18
          state.time = ((state.time / seconds[state.clip] + 1 + offset) % 1) * seconds[clip]
        } else state.time = 0
        state.blend = 0
        state.clip = clip
      }
      state.paused = false
      wake()
    },
    pause(on) {
      active = !on
      if (active) wake()
    },
  }
}
