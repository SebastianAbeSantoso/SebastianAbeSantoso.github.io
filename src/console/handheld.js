// A device in its own local coordinates. The theme provides materials,
// geometry helpers and asset caching, and places the resulting group.
export function createHandheld({
  T, mount, box, button, card, label, paint, texture, screenCache, batch,
  materials: { red, ivory, rubber, bronze, black, jade },
  badge = 'A B E  /  0 1', ink = '#ffe6b3', background = '#173035',
}) {
  const g = mount()
  box(g, 0, 0, 0, 0.628, 0.334, 0.085, red, 0.032)
  box(g, 0, 0, 0.018, 0.628, 0.33, 0.065, ivory, 0.026)
  box(g, 0, 0.009, 0.051, 0.425, 0.261, 0.012, rubber)
  const titleCard = (placeholder, status) => paint(800, 450, (c, w, h) => {
    c.fillStyle = background
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.fillStyle = ink
    c.font = 'bold 70px monospace'
    c.fillText(placeholder, 400, 266, 750)
    c.font = '24px monospace'
    c.fillText(status, 400, 333)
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
  const still = screenCache(3, file => texture(file, true, false))
  const cards = screenCache(2, titleCard)
  const screen = card(g, 0, 0.009, 0.059, 0.392, 0.2205, null)
  screen.userData.command = 'view'
  const buttons = {}
  let pending, caption
  // Only the latest selection can replace the title card on a slow connection.
  function refreshScreen() {
    if (pending?.image) {
      screen.material.map = pending
      pending = null
    } else if (pending?.userData.failed) {
      screen.material.map = cards('error:' + caption, caption, 'IMAGE UNAVAILABLE')
      pending = null
    }
  }
  g.display = (file, title) => {
    caption = title
    pending = file ? still(file, file) : null
    if (!pending?.image) {
      const status = file ? 'LOADING' : 'P R O T O T Y P E'
      screen.material.map = cards(status + title, title, status)
    }
    refreshScreen()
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
  const pad = mount(g, -0.26, 0.035, 0.06)
  for (let j = 0; j < 4; j++) {
    const x = -0.26 + Math.cos(j * Math.PI * 0.5) * 0.029,
      y = 0.035 + Math.sin(j * Math.PI * 0.5) * 0.029
    box(pad, x + 0.26, y - 0.035, 0.0105, 0.009, 0.002, 0.001, ivory).rotation.z =
      j * Math.PI * 0.5
  }
  for (let i = 0; i < 2; i++)
    box(pad, 0, 0, 0, 0.082, 0.026, 0.018, black).rotation.z =
      (i * Math.PI) / 2
  batch(pad, { tint: true })
  for (const part of pad.children) part.userData.command = 'pad'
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
    buttons[b.userData.command] = (depth) => {
      b.position.z = 0.061 - depth * 0.009
      tag.position.z = 0.072 - depth * 0.009
    }
  }
  const led = button(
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
    label(badge, '#f8dfb7', '#63352a'),
  )
  // On narrow screens a finger is wider than a button. Split the right
  // grip along the diagonal between A and B, preserving exact mesh hits.
  const local = new T.Vector3()
  g.commandAt = hit => {
    const cmd = hit.object.userData.command
    if (cmd && cmd !== 'pad') return cmd
    const { x, y } = g.worldToLocal(local.copy(hit.point))
    if (x > 0.2 && y > -0.05) return x - 0.265 + (y - 0.035) * 0.7 > 0 ? 'next' : 'prev'
    if (x < -0.2 && y > -0.05) {
      const dx = x + 0.26, dy = y - 0.035
      return (Math.abs(dx) > Math.abs(dy) ? dx : -dy) > 0 ? 'forward' : 'backward'
    }
  }
  let pressed, start = -Infinity
  g.press = (action, now = performance.now()) => {
    pressed = action
    start = now
  }
  g.update = ({ now = performance.now(), wake = 1, reduced = false } = {}, introPress = 0) => {
    if (pending) refreshScreen()
    const age = Math.max(0, now - start)
    const depth = reduced ? 0 : Math.max(0, 1 - Math.max(0, age - 62) / 155) ** 2
    buttons.next(Math.max(introPress, pressed === 'next' ? depth : 0))
    buttons.prev(pressed === 'prev' ? depth : 0)
    pad.rotation.y = depth * (pressed === 'forward' ? 0.22 : pressed === 'backward' ? -0.22 : 0)
    led.material.color.setRGB(0.18, 1, 0.62).multiplyScalar(0.42 + 0.58 * wake)
    screen.material.color.setScalar(0.55 + 0.45 * wake + 0.16 * depth)
  }
  return batch(g, { tint: true })
}
