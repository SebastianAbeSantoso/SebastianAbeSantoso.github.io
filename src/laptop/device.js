// The screen's plane and keys stay available after batching the chassis.
export function createLaptop({
  T, mount, box, disk, card, paint, batch, material, screenCache, projects, materials,
}) {
  const { jade, ivory, gold, black, red, bronze, paper } = materials
  const lines = projects[0].screen || [projects[0].title]
  const g = mount()
  box(g, 0, -0.132, 0.053, 0.56, 0.032, 0.333, jade)
  box(g, 0, -0.114, 0.053, 0.545, 0.01, 0.325, ivory)
  const hinge = disk(g, 0, -0.116, -0.092, 0.019, 0.5, gold)
  hinge.rotation.z = Math.PI / 2
  const lid = mount(g, 0, -0.113, -0.096)
  lid.rotation.x = -0.28
  box(lid, 0, 0.172, 0, 0.558, 0.34, 0.035, jade)
  box(lid, 0, 0.172, 0.019, 0.517, 0.297, 0.01, black)
  const drawPage = (lines) =>
    paint(900, 500, (c, w, h) => {
      c.fillStyle = '#09262c'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#195053'
      c.fillRect(0, 0, w, 87)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = ['#ff906c', '#ffe08e', '#88e6b2'][j]
        c.beginPath()
        c.arc(52 + j * 36, 44, 10, 0, Math.PI * 2)
        c.fill()
      }
      c.font = 'bold 35px monospace'
      c.fillStyle = '#bff5da'
      c.fillText(lines[0], 164, 56)
      c.font = '37px monospace'
      lines.slice(1).forEach((line, i) => {
        c.fillStyle = ['#ffcb7e', '#f9f1dc', '#b3d4cb', '#8ff3bf', '#ffcb7e'][
          i
        ]
        c.fillText(line, 48, 162 + i * 69)
      })
    })
  const page = screenCache(2, drawPage)
  const monitor = card(
    lid,
    0,
    0.172,
    0.026,
    0.493,
    0.274,
    page(lines.join(), lines),
  )
  g.screen = monitor
  monitor.castShadow = false
  let active = -1
  g.display = id => {
    const index = projects.findIndex(p => p.id === id)
    if (index < 0 || active === index) return
    active = index
    const text = projects[index].screen || [projects[index].title]
    monitor.material.map = page(text.join(), text)
    cap.material.map = keycaps(index, index)
  }
  const clay = material(0x503634)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++) {
      if (j === 3 && i >= 3 && i < 8) continue
      const space = j === 3 && i === 8
      box(
        g,
        -0.228 + i * 0.0415 - (space ? 0.10375 : 0),
        -0.104,
        -0.039 + j * 0.042,
        space ? 0.245 : 0.037,
        0.014,
        0.035,
        j === 0 && i === 0 ? red : j === 3 && i === 11 ? jade : clay,
        0.003,
      )
    }
  const keycaps = screenCache(2, index => paint(1200, 400, (c) => {
    if (index >= 0 && index < 9) {
      c.fillStyle = '#ffc773'
      c.fillRect(107 + index * 100, 10, 86, 80)
    }
    c.fillStyle = '#fff4dd'
    c.textAlign = 'center'
    c.font = 'bold 51px monospace'
    const rows = [
      '~1234567890-',
      ' QWERTYUIOP+',
      ' ASDFGHJKL:/',
      'Fn     .    ',
    ]
    rows.forEach((row, j) => {
      Array.from(row).forEach((ch, i) => {
        c.fillStyle = !j && i === index + 1 ? '#342118' : '#fff4dd'
        c.fillText(ch, 50 + i * 100, 67 + j * 100)
      })
    })
  }))
  const cap = card(g, 0, -0.092, 0.024, 0.498, 0.168, keycaps(0, 0))
  cap.rotation.x = -Math.PI * 0.5
  cap.castShadow = false
  box(g, 0, -0.108, 0.158, 0.17, 0.005, 0.076, bronze)
  box(g, 0, -0.104, 0.158, 0.163, 0.003, 0.069, paper)
  for (let i = 0; i < 4; i++)
    box(
      g,
      0.218 + i * 0.012,
      -0.108,
      0.194,
      0.006,
      0.005,
      0.008,
      i === 3 ? jade : bronze,
    )
  const arrows = card(g, 0, -0.101, 0.158, 0.16, 0.066, paint(320, 132, c => {
    c.strokeStyle = '#714e36'
    c.lineWidth = 6
    c.lineJoin = c.lineCap = 'round'
    for (const dir of [-1, 1]) {
      const x = 160 + dir * 80
      c.beginPath()
      c.moveTo(x - dir * 28, 66)
      c.lineTo(x + dir * 28, 66)
      c.moveTo(x + dir * 6, 44)
      c.lineTo(x + dir * 28, 66)
      c.lineTo(x + dir * 6, 88)
      c.stroke()
    }
    c.fillStyle = '#714e3644'
    c.fillRect(159, 17, 3, 98)
  }))
  arrows.rotation.x = -Math.PI / 2
  arrows.castShadow = false
  const local = new T.Vector3()
  g.commandAt = hit => {
    const { x, y, z } = g.worldToLocal(local.copy(hit.point))
    if (y < -0.15 || y > -0.07) return
    if (Math.abs(x) < 0.095 && z > 0.106 && z < 0.207) return x < 0 ? 'prev' : 'next'
    const index = Math.round((x + 0.228) / 0.0415) - 1
    if (Math.abs(z + 0.039) < 0.026 && index >= 0 && index < Math.min(9, projects.length))
      return 'key:' + index
  }
  return batch(g, { tint: true })
}
