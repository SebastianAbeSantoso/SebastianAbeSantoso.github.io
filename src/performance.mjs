// Local only. Some browsers deliberately omit the driver description.
export function softwareGL(gl) {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return (
      !!ext &&
      /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      )
    )
  } catch {
    return false
  }
}

export function scaleFor(w, h, dpr, soft, quality) {
  const pixels = soft ? 560000 : 1480000
  const native = Math.min(soft ? 1 : 1.6, dpr)
  return Math.min(native, Math.sqrt(pixels / Math.max(1, w * h))) * quality
}

// Use deadlines with a small carry so a nominal 60 Hz display can deliver
// 20 and 30 Hz without drifting down to 15 and 20. A deliberate wait is not lag.
export function cadence(soft) {
  let due = 0,
    previous = 0,
    interval = 0,
    lag = 0,
    lastChange = -Infinity
  let level = 0,
    sleepAt = 0
  const steps = soft ? [1, 0.84, 0.72] : [1, 0.86, 0.74, 0.64]
  return {
    get target() {
      return interval ? Math.round(1000 / interval) : 0
    },
    get quality() {
      return steps[level]
    },
    get lens() {
      return !soft && level < steps.length - 1
    },
    reset() {
      due = previous = interval = lag = sleepAt = 0
    },
    // Even a few frames per second can saturate a CPU rasterizer. Leave
    // its final frame on the canvas until a pointer or state change wakes it.
    asleep(now, busy) {
      if (!soft) return false
      if (!sleepAt || busy) sleepAt = now + 2600
      return now >= sleepAt
    },
    accept(now, force, fast, viewer, animating) {
      const fps = fast
        ? soft
          ? 20
          : 60
        : animating
          ? soft
            ? 15
            : 30
          : viewer
            ? soft
              ? 10
              : 15
            : soft
              ? 12
              : 20
      const step = 1000 / fps
      if (!force && step === interval && now + 0.8 < due) return false
      const delta = now - previous
      if (previous && step === interval && delta > 0 && delta < 600) {
        // On active frames allow 30 Hz before reducing quality.
        const limit = Math.max(39, step * 1.48)
        lag = delta > limit ? lag + 1 : Math.max(0, lag - 1)
      } else lag = 0
      due =
        step !== interval || Math.abs(now - due) > step * 0.83
          ? now + step
          : due + step
      interval = step
      previous = now
      return true
    },
    adjust(now) {
      if (lag < 10 || now - lastChange < 2400 || level === steps.length - 1)
        return false
      ++level
      lag = 0
      lastChange = now
      return true
    },
  }
}
