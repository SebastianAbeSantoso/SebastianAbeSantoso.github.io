// Map a flat HTML surface to a Three.js PlaneGeometry in viewport space.
// Using the plane's own transform keeps native focus, hit testing and text.
export function projectPanel(T, plane, face) {
  const { width, height } = plane.geometry.parameters
  const m = new T.Matrix4(), planeFromPixels = new T.Matrix4()
  const viewport = new T.Matrix4()
  let last = '', size = 0, opacity = -1
  return (camera, w, h, amount, targetHeight) => {
    // The screen only becomes interactive as its camera settles.
    const alpha = Math.round(T.MathUtils.smoothstep(amount, .62, .95) * 100) / 100
    if (opacity !== alpha) {
      opacity = alpha
      face.style.opacity = String(alpha)
      face.inert = alpha < 0.9
    }
    if (!alpha) return
    viewport.set(w/2, 0, 0, w/2,  0, -h/2, 0, h/2,  0, 0, 1, 0,  0, 0, 0, 1)
    m.copy(viewport).multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse).multiply(plane.matrixWorld)
    const a = m.elements
    // Size for the final framing during a camera move. Otherwise a two-column
    // screen can turn into a launcher and back as the camera approaches.
    const world = plane.matrixWorld.elements
    const pixels = targetHeight
      ? width * Math.hypot(world[0], world[1], world[2]) * h / targetHeight
      : width * Math.hypot(a[0] - a[12]*a[3]/a[15], a[1] - a[13]*a[3]/a[15]) / a[15]
    const next = pixels < 410 ? 332 : 560
    if (size !== next) {
      size = next
      face.style.width = size + 'px'
      face.style.height = size * height / width + 'px'
      planeFromPixels.set(width/size, 0, 0, -width/2, 0, -width/size, 0, height/2,
        0, 0, 1, 0, 0, 0, 0, 1)
    }
    m.multiply(planeFromPixels)
    // Use CSS's homogeneous divide for perspective, with the plane at CSS z=0.
    const scale = a[15]
    for (let i = 0; i < 16; i++) a[i] = Math.round(a[i] / scale * 1e8) / 1e8
    a[2] = a[6] = a[14] = 0
    a[10] = 1
    const transform = 'matrix3d(' + a.join(',') + ')'
    if (transform !== last) face.style.transform = last = transform
  }
}
