// Camera paths are in the moving skiff's frame. The prop never leaves its parent.
// Shift the lens to reserve screen space for the caption, without angling the
// camera away from the print or distorting its proportions.
const T = window.THREE
const mix = (a, b, f) => a + (b - a) * f
// A short acceleration, long even glide, then a soft coast. Avoid the
// high peak speed of the intro pullback and keep the screen path monotone.
const ease = (u) => u * u * (3 - 2 * u)
function glide(u) {
  const k = 0.27
  const edge = (x) => (k * (x ** 3 - 0.5 * x ** 4)) / (1 - k)
  if (u < k) return edge(u / k)
  if (u > 1 - k) return 1 - edge((1 - u) / k)
  return (u - k * 0.5) / (1 - k)
}
const profiles = {
  // anchor, yaw, elevation, width and height to reserve, viewing distance
  print: [[0.222, 0.834, 0.292], -2.096, 0.50, 0.795, 0.493, 1.47],
  figure: [[0.35, 0.671, -0.52], -2.06, 0.368, 0.415, 0.768, 1.62],
  games: [[-0.234, 0.506, -0.574], -1.97, 0.79, 0.566, 0.315, 1.09],
  software: [[-0.334, 0.51, 0.23], -1.602, 0.44, 0.482, 0.407, 1.31],
  contact: [[0.05, 0.624, -1.2], -2.21, 0.56, 0.42, 0.588, 1.41],
}
export function travel(deck, rest, redraw) {
  const cam = new T.PerspectiveCamera(32, 1, 0.02, 140)
  const slot = document.querySelector('#prop')
  const up = new T.Vector3(),
    aim = new T.Vector3(),
    offset = new T.Vector3()
  const rotation = new T.Quaternion(),
    inverse = new T.Quaternion()
  const wide = {
    at: new T.Vector3(),
    dir: new T.Vector3(),
    inv: 0.00025,
    x: 0,
    y: 0,
    letter: 0,
    lift: 0,
    book: 0,
    laptop: 0,
    weight: 0,
  }
  let projection = null,
    goal = null
  let rect = null,
    current = null,
    from = null,
    start = 0,
    lastReturnFrame = 0,
    duration = 0,
    work = null,
    resizing = true,
    change = false
  function measure() {
    goal = null
    rect = slot.getBoundingClientRect()
    resizing = false
  }
  const resize = () => {
    resizing = true
  }
  const observer = new ResizeObserver(() => {
    resize()
    redraw()
  })
  observer.observe(slot)
  function goto(w) {
    if (work?.id === w?.id && work?.mount === w?.mount) return
    const same = work && work.section === w?.section && work.mount === w.mount
    // Changing the contents of an open object keeps its camera in motion.
    if (same && (w.section === 'games' || w.section === 'software' || w.mount === 'print')) {
      work = w
      return
    }
    change = !!work && !!w && !same
    // Only snapshot this mutable home pose at the start of a move.
    from =
      current === wide
        ? { ...wide, at: wide.at.clone(), dir: wide.dir.clone() }
        : current
    start = performance.now()
    lastReturnFrame = start
    duration = same ? 460 : change ? 1080 : w ? 1480 : 1320
    if (!w && work?.section === 'games' && from)
      duration = Math.max(210, 1140 * Math.sqrt(from.weight))
    if (w?.section === 'games' && !work && from)
      duration = Math.max(220, 1260 * Math.sqrt(1 - from.lift))
    work = w
    if (w) measure()
  }
  function camera(now, home, look, baseHeight) {
    const aspect = home.right / home.top

    const quat = deck.getWorldQuaternion(rotation)
    let end
    if (work && goal && !resizing) {
      end = goal
    } else if (work) {
      if (resizing) measure()
      const [point, a, e, w, h, d] = profiles[work.mount || work.section]
      const width = rect.width || innerWidth * 0.55,
        height = rect.height || innerHeight * 0.56
      const at = new T.Vector3(...point)
      const frameW = w, frameH = h
      const required = Math.max(
        (frameW * innerWidth) / width / aspect,
        (frameH * innerHeight) / height,
      )
      // Retain nearby landmarks and keep the caption clear. On phones use
      // the prop width to preserve legibility instead of the full height.
      const portrait = aspect < 1 || innerWidth <= 680
      const laptop = work.section === 'software'
      const minimum = laptop ? 0.5 : work.mount === 'print' ? 0.59 : portrait
        ? 1.22
        : work.mount === 'figure'
          ? 1.19
          : work.section === 'games'
            ? 0.8
            : 1.01
      const visible = Math.max(minimum, required * (laptop ? 1.015 : work.mount === 'print' ? 1.035 : portrait ? 1.075 : 1.135))
      const shiftX = 1 - (2 * (rect.left + width * 0.5)) / innerWidth
      const shiftY = (2 * (rect.top + height * 0.5)) / innerHeight - 1
      const safety = (visible * (1 + shiftY)) / (2 * Math.tan(e - 0.091))
      end = {
        at,
        dir: new T.Vector3(
          Math.sin(a) * Math.cos(e),
          Math.sin(e),
          Math.cos(a) * Math.cos(e),
        ),
        fov: visible,
        inv: 1 / Math.max(d * 1.44, safety),
        x: shiftX,
        y: shiftY,
        letter: work.section === 'contact' ? 1 : 0,
        lift: work.section === 'games' ? 1 : 0,
        book: work.mount === 'print' ? 1 : 0,
        laptop: laptop ? 1 : 0,
        weight: 1,
      }
      goal = end
    } else {
      deck.worldToLocal(wide.at.copy(look))
      wide.dir
        .copy(home.position)
        .sub(look)
        .normalize()
        .applyQuaternion(inverse.copy(quat).invert())
      wide.fov = baseHeight / home.zoom
      end = wide
    }
    // Represent the same orthographic overview in the selected item's
    // coordinates. Interpolate that item's screen position directly. A simple
    // mix of two look-at points would swing past it halfway through the push.
    function reframe(wide, point) {
      const right = new T.Vector3(0, 1, 0)
        .applyQuaternion(quat.clone().invert())
        .cross(wide.dir)
        .normalize()
      const up = wide.dir.clone().cross(right)
      const delta = point.clone().sub(wide.at)
      // elements[8/9] multiply negative view-space Z. A positive shift
      // moves the visible anchor left/down, so subtract its projected offset.
      return {
        ...wide,
        at: point.clone(),
        x: wide.x - (2 * right.dot(delta)) / (wide.fov * aspect),
        y: wide.y - (2 * up.dot(delta)) / wide.fov,
      }
    }
    if (from?.weight === 0 && work) from = reframe(from, end.at)
    else if (from && !work) end = reframe(end, from.at)
    // A slow first frame, a background tab or a stall must not skip the
    // pullback. Count at most one 20 Hz frame per actual return render.
    if (!work && from && now > lastReturnFrame) {
      start += Math.max(0, now - lastReturnFrame - 50)
      lastReturnFrame = now
    }
    const u =
      rest() || !from || !duration
        ? 1
        : Math.max(0, Math.min(1, (now - start) / duration))
    if (u === 1) {
      current = end
      from = null
    } else {
      // Compose the move as a pan plus a separate, quiet change of scale.
      // Reversing the curve lets Back open the framing before it recentres.
      const k = glide(u)
      const pan = work
        ? ease(Math.min(1, u / 0.89))
        : 1 - ease(Math.min(1, (1 - u) / 0.89))
      const frame = change
        ? k
        : work
          ? k - 0.13 * k * (1 - k)
          : k + 0.13 * k * (1 - k)
      const dir = from.dir.clone().lerp(end.dir, pan).normalize()
      current = { at: from.at.clone().lerp(end.at, change ? k : pan), dir }
      for (const key of ['x', 'y', 'letter', 'weight', 'lift', 'book', 'laptop'])
        current[key] = mix(from[key], end[key], pan)
      // Interpolate lens coverage, keeping the projected object size between
      // its two endpoints. No height bounce while moving across the deck.
      current.fov = Math.exp(mix(Math.log(from.fov), Math.log(end.fov), frame))
      current.inv =
        mix(from.inv * from.fov, end.inv * end.fov, frame) / current.fov
    }
    if (!work && u === 1) {
      // Subsequent presses must start from the live home pose, not the
      // equivalent pose expressed around the previously selected object.
      current = wide
      return home
    }
    const pose = current
    deck.localToWorld(aim.copy(pose.at))
    offset.copy(pose.dir).applyQuaternion(quat)
    // At all intermediate heights keep the far edge of the lake outside the shot.
    const minD =
      (pose.fov * (1 + pose.y)) /
      (2 * Math.tan(Math.max(0.17, Math.asin(offset.y) - 0.075)))
    const dist = Math.max(1 / pose.inv, minD)
    cam.focus = dist
    cam.aspect = aspect
    cam.near = Math.max(0.009, dist - 6)
    cam.far = dist + 55
    cam.position.copy(aim).addScaledVector(offset, dist)
    // Gradually align up with the deck, so the final camera and its depth
    // image remain fixed in the same local space while the boat floats.
    cam.up
      .set(0, 1, 0)
      .lerp(up.set(0, 1, 0).applyQuaternion(quat), pose.weight)
      .normalize()
    cam.lookAt(aim)
    cam.fov = (360 / Math.PI) * Math.atan(pose.fov / (2 * dist))
    if (
      !projection ||
      projection.aspect !== aspect ||
      projection.near !== cam.near ||
      projection.far !== cam.far ||
      projection.fov !== cam.fov ||
      projection.x !== pose.x ||
      projection.y !== pose.y
    ) {
      projection = {
        aspect,
        near: cam.near,
        far: cam.far,
        fov: cam.fov,
        x: pose.x,
        y: pose.y,
      }
      cam.updateProjectionMatrix()
      cam.projectionMatrix.elements[8] = pose.x
      cam.projectionMatrix.elements[9] = pose.y
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    }
    cam.updateMatrixWorld()
    return cam
  }
  return {
    camera,
    goto,
    resize,
    get moving() {
      return !!from
    },
    get active() {
      return !!work || !!from
    },
    get targetHeight() {
      return goal?.fov
    },
    get laptop() {
      return current?.laptop || 0
    },
    get book() {
      return current?.book || 0
    },
    get lift() {
      return current?.lift || 0
    },
    get letter() {
      return current?.letter || 0
    },
    get weight() {
      return current?.weight || 0
    },
  }
}
