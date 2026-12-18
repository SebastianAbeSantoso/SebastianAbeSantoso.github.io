// No polling, timing queries or DOM nodes until requested. Samples count
// completed scene draws, not browser callbacks or individual render passes.
export function gpuTimer(gl) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if (!ext || !gl.getQuery(ext.TIME_ELAPSED_EXT, ext.QUERY_COUNTER_BITS_EXT))
    return null
  const pending = []
  let active,
    next = 0
  return {
    begin(now) {
      if (now < next || pending.length >= 6) return
      next = now + 100
      active = gl.createQuery()
      if (active) gl.beginQuery(ext.TIME_ELAPSED_EXT, active)
    },
    end() {
      if (!active) return
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      pending.push(active)
      active = null
    },
    read() {
      if (!pending.length || gl.isContextLost()) return null
      // Never wait for a result. Discard the whole batch on a clock reset.
      const ready = gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE)
      if (gl.getParameter(ext.GPU_DISJOINT_EXT)) {
        this.dispose()
        return null
      }
      if (!ready) return null
      let sum = 0,
        n = 0
      while (
        pending.length &&
        gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE)
      ) {
        const q = pending.shift()
        const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6
        if (Number.isFinite(ms) && ms > 0) {
          sum += ms
          n++
        }
        gl.deleteQuery(q)
      }
      return n ? sum / n : null
    },
    dispose() {
      if (!gl.isContextLost()) for (const q of pending) gl.deleteQuery(q)
      pending.length = 0
    },
  }
}

export function performanceMeter(renderer, state, switchMode) {
  let panel,
    timer,
    poll,
    observer,
    stream,
    previousReset,
    uncap = false
  let start, calls, tris, mode, lastCost, startCPU
  const frames = [],
    history = []
  const canvas = renderer.domElement,
    gl = renderer.getContext()
  const field = (key) => panel.querySelector('[data-stat="' + key + '"]')
  const put = (key, value) => {
    const node = field(key)
    if (node.textContent !== String(value)) node.textContent = value
  }
  function gpu() {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    put(
      'driver',
      ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
    )
    timer = gpuTimer(gl)
    put('gpu', timer ? 'Sampling…' : 'Unavailable')
  }
  function mount() {
    // A native dialog sits above every z-index. Keep the readout inside it.
    const host =
      [...document.querySelectorAll('dialog[open]')].at(-1) || document.body
    if (host !== panel.parentElement) host.append(panel)
  }
  function sample() {
    const now = performance.now()
    const status = state()
    const spans = Math.min(1000, now - start)
    while (frames.length && frames[0].t <= now - 1000) frames.shift()
    const fps = spans >= 400 ? Math.round((1000 * frames.length) / spans) : null
    const active = frames.length > 0 && !status
    const ms = timer?.read()
    if (ms != null) lastCost = ms
    if (!active) lastCost = null
    put('mode', status || (uncap ? 'Uncapped' : active ? mode : 'Idle'))
    put('fps', status ? '0' : (fps ?? '–'))
    put(
      'cpu',
      active
        ? (frames.reduce((sum, f) => sum + f.cpu, 0) / frames.length).toFixed(
            1,
          ) + ' ms'
        : '–',
    )
    put(
      'gpu',
      !timer
        ? 'Unavailable'
        : active && lastCost != null
          ? lastCost.toFixed(2) + ' ms'
          : '–',
    )
    put('size', canvas.width + ' × ' + canvas.height)
    put('calls', active ? calls : '–')
    put('tris', active ? tris.toLocaleString('en-US') : '–')
    put('textures', renderer.info.memory.textures)
    if (fps !== null) {
      history.push(status ? 0 : fps)
      if (history.length > 49) history.shift()
      const scale = 25 / Math.max(60, ...history)
      field('line').setAttribute(
        'points',
        history
          .map((n, i) =>
            [(49 - history.length + i) * 3, 27 - n * scale].join(','),
          )
          .join(' '),
      )
    }
  }
  function open() {
    panel = document.createElement('aside')
    panel.id = 'lakeMeter'
    panel.setAttribute('aria-label', 'Lake performance')
    panel.innerHTML = `<div class="meterBar"><b>Lake</b><span data-stat="mode"></span></div>
     <div class="meterRate"><strong data-stat="fps">–</strong> FPS
     <svg viewBox="0 0 146 30" aria-hidden="true"><path d="M0 27h146M0 2h146"/><polyline data-stat="line"/></svg></div>
     <dl>${[
       ['GPU / frame', 'gpu'],
       ['CPU submit', 'cpu'],
       ['System GPU', 'system'],
       ['Buffer', 'size'],
       ['Draw calls', 'calls'],
       ['Triangles', 'tris'],
       ['Textures', 'textures'],
     ]
       .map(
         ([label, key]) =>
           '<dt>' + label + '</dt><dd data-stat="' + key + '">–</dd>',
       )
       .join('')}</dl>
     <div data-stat="driver"></div><div class="meterKeys">P &nbsp; Hide <span data-stat="shortcut">Shift P &nbsp; Uncap</span></div>`
    mount()
    observer = new MutationObserver(mount)
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    previousReset = renderer.info.autoReset
    renderer.info.autoReset = false
    start = performance.now()
    frames.length = history.length = 0
    mode = 'Sampling'
    lastCost = null
    if (!gl.isContextLost()) gpu()
    const local = document.querySelector('meta[name=lake-monitor]')?.content
    put('system', 'Win preview')
    if (
      location.hostname === '127.0.0.1' &&
      local?.startsWith('/gpu/') &&
      window.EventSource
    ) {
      put('system', 'Sampling…')
      const connection = new EventSource(local)
      stream = connection
      connection.onmessage = (e) => {
        if (connection !== stream) return
        const n = Number(e.data)
        put('system', Number.isFinite(n) ? n.toFixed(1) + '%' : 'Unavailable')
      }
      connection.onerror = () => {
        if (connection !== stream) return
        connection.close()
        if (panel) put('system', 'Unavailable')
      }
    }
    sample()
    poll = setInterval(sample, 450)
  }
  function change(value) {
    uncap = value
    history.length = frames.length = 0
    start = performance.now()
    lastCost = null
    timer?.dispose()
    put('shortcut', uncap ? 'Shift P   Restore' : 'Shift P   Uncap')
    switchMode()
    sample()
  }
  function close() {
    if (uncap) change(false)
    clearInterval(poll)
    observer.disconnect()
    observer = null
    stream?.close()
    stream = null
    timer?.dispose()
    timer = null
    renderer.info.autoReset = previousReset
    panel.remove()
    panel = null
    history.length = frames.length = 0
  }
  document.addEventListener('keydown', (e) => {
    if (
      e.repeat ||
      e.isComposing ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.key?.toLowerCase() !== 'p' ||
      e.target?.closest?.(
        'input,textarea,select,[contenteditable]:not([contenteditable=false])',
      )
    )
      return
    e.preventDefault()
    if (e.shiftKey) {
      if (!panel) open()
      change(!uncap)
    } else if (panel) close()
    else open()
  })
  canvas.addEventListener('webglcontextlost', () => {
    timer = null
    lastCost = null
  })
  canvas.addEventListener('webglcontextrestored', () => {
    if (panel) {
      renderer.info.autoReset = false
      gpu()
    }
  })
  return {
    get uncapped() {
      return uncap
    },
    begin(target) {
      if (!panel) return
      mode = 'Cap ' + target + ' FPS'
      renderer.info.reset()
      startCPU = performance.now()
      timer?.begin(startCPU)
    },
    end() {
      if (!panel) return
      timer?.end()
      const t = performance.now()
      frames.push({ t, cpu: t - startCPU })
      calls = renderer.info.render.calls
      tris = renderer.info.render.triangles
    },
  }
}
